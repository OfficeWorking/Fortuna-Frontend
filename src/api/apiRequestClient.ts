import {
  httpHeaders,
  httpMethods,
} from "@/constants/apiRequest";
import { msalInstance } from "@/lib/initMSAL";
import { loginRequest } from "@/config/auth/auth-config";
import { toast } from "sonner";

// Define a specific type for the body that fetch accepts
type ValidBody =
  | string
  | Blob
  | FormData
  | URLSearchParams
  | ReadableStream
  | null
  | unknown;

interface RequestApiArgs {
  headers?: Record<string, string>;
  url?: string;
  body?: ValidBody;
  method?: string;
  tokenRequired?: boolean;
  // For the ...rest properties, use 'unknown' to be safe
  [key: string]: unknown;
}

function parseJwt(token: string) {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      window
        .atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

function isTokenCloseToExpiry(token: string, bufferSeconds = 300): boolean {
  const decoded = parseJwt(token);
  if (!decoded || !decoded.exp) return true;
  const currentTime = Math.floor(Date.now() / 1000);
  return decoded.exp - currentTime < bufferSeconds;
}

let activeRefreshPromise: Promise<string> | null = null;

const handleAuthError = () => {
  localStorage.removeItem("AccessToken");
  localStorage.removeItem("fortuna-auth");
  window.location.href = "/login";
};

async function refreshBackendToken(): Promise<string> {
  const accounts = msalInstance.getAllAccounts();
  if (accounts.length === 0) {
    throw new Error("No active MS accounts found");
  }

  // Extract prompt to ensure acquireTokenSilent is not called with prompt: "login"
  const { prompt, ...silentRequest } = loginRequest;

  // Get fresh Microsoft token silently
  const tokenResponse = await msalInstance.acquireTokenSilent({
    ...silentRequest,
    account: accounts[0],
  });

  if (!tokenResponse.idToken) {
    throw new Error("Failed to retrieve ID token silently");
  }

  // Call backend refresh endpoint
  const backendBaseUrl = import.meta.env.VITE_BASE_API_URL || "";
  const cleanBaseUrl = backendBaseUrl.endsWith("/") ? backendBaseUrl.slice(0, -1) : backendBaseUrl;
  const refreshUrl = `${cleanBaseUrl}/api/user/refresh-token`;

  const response = await fetch(refreshUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ token: tokenResponse.idToken }),
  });

  if (!response.ok) {
    throw new Error(`Backend refresh failed: ${response.statusText}`);
  }

  const result = await response.json();
  const newJwt = result?.data?.token;
  if (!newJwt) {
    throw new Error("No token returned by refresh endpoint");
  }

  localStorage.setItem("AccessToken", newJwt);
  return newJwt;
}

const getOrStartRefresh = async (): Promise<string> => {
  if (activeRefreshPromise) {
    return activeRefreshPromise;
  }

  activeRefreshPromise = refreshBackendToken();

  try {
    const token = await activeRefreshPromise;
    activeRefreshPromise = null;
    return token;
  } catch (error) {
    activeRefreshPromise = null;
    console.error("Token silent refresh failed:", error);
    handleAuthError();
    throw error;
  }
};

export const requestApi = async ({
  headers = {},
  url = "",
  body = null,
  method = "",
  tokenRequired = false,
  ...rest
}: RequestApiArgs) => {
  let reqHeaders: Record<string, string | boolean> = {
    ...httpHeaders,
    ...headers,
  };

  let storedToken = localStorage.getItem("AccessToken");
  const isAuthOrRefreshUrl = url.includes("/api/user/auth") || url.includes("/api/user/refresh-token") || url.includes("/api/user/validate");

  // 1. Proactive Token Refresh Check
  if (storedToken && !isAuthOrRefreshUrl && isTokenCloseToExpiry(storedToken)) {
    try {
      storedToken = await getOrStartRefresh();
    } catch (e) {
      console.error("Proactive session refresh failed, proceeding with original request.", e);
    }
  }

  if (storedToken) {
    reqHeaders["Authorization"] = `Bearer ${storedToken}`;
  }

  const reqObject: RequestInit = {
    method,
    headers: reqHeaders as HeadersInit,
    credentials: "include",
    ...rest,
  };

  if (method !== httpMethods.GET && body) {
    reqObject.body = typeof body === "string" ? body : JSON.stringify(body);
  }

  let res = await fetch(url, reqObject);

  // 2. Reactive Token Refresh Check (Retry on 401 Unauthorized)
  if (res.status === 401 && !isAuthOrRefreshUrl && storedToken) {
    console.log("API returned 401 Unauthorized. Attempting reactive session refresh...");
    try {
      const freshToken = await getOrStartRefresh();
      const retryObject = {
        ...reqObject,
        headers: {
          ...reqObject.headers as Record<string, string>,
          "Authorization": `Bearer ${freshToken}`,
        } as HeadersInit,
      };
      res = await fetch(url, retryObject);
    } catch (e) {
      console.error("Reactive session refresh retry failed.", e);
    }
  }

  // 3. Global Error Interceptor Response Validation
  if (!res.ok) {
    let errorMsg = `Request failed with status ${res.status}`;
    try {
      const clonedRes = res.clone();
      const errJson = await clonedRes.json();
      const rawMsg = errJson?.data?.msg || errJson?.message;
      if (rawMsg) {
        if (typeof rawMsg === "object") {
          errorMsg = rawMsg.message || JSON.stringify(rawMsg);
        } else {
          errorMsg = String(rawMsg);
        }
      }

      try {
        if (typeof errorMsg === "string") {
          const parsed = JSON.parse(errorMsg);
          if (parsed && typeof parsed === "object" && parsed.message) {
            errorMsg = parsed.message;
          }
        }
      } catch (jsonErr) {}

      if (res.status === 400 && errJson?.errors && Array.isArray(errJson.errors)) {
        const validationMsgs = errJson.errors.map((e: any) => `${e.field}: ${e.message}`).join(", ");
        toast.error(`Validation failed: ${validationMsgs}`);
        throw new Error(`Validation failed: ${validationMsgs}`);
      } else {
        toast.error(errorMsg);
        throw new Error(errorMsg);
      }
    } catch (e: any) {
      if (e.message && (e.message.startsWith("Validation failed") || e.message === errorMsg)) {
        throw e;
      }
      toast.error(errorMsg);
      throw new Error(errorMsg);
    }
  }

  return res;
};
