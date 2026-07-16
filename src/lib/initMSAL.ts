import { PublicClientApplication } from "@azure/msal-browser";
import { msalConfig } from "@/config/auth/auth-config";

export const msalInstance = new PublicClientApplication(msalConfig);

// Initialize MSAL immediately
msalInstance.initialize().catch((err) => {
  console.error("MSAL initialization failed:", err);
});

const initMsal = () => {
  return msalInstance;
};

export default initMsal;
