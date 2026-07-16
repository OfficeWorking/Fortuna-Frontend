import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMsal } from "@azure/msal-react";
import { loginRequest } from "@/config/auth/auth-config";
import Login from "@/components/features/Login/Login";
import { useAuthMutation, useValidateMutation } from "@/hooks/mutations/userMutations";
import { setCurrentUser, setRole, setViewMode } from "@/stores/auth";
import { getUserAPIUrl } from "@/utils/apiUtils";

type DevStaff = {
  fullName: string;
  email: string;
  role: string;
  isDepartmentHead?: boolean;
};

export default function FortunaLogin() {
  const navigate = useNavigate();
  const { instance } = useMsal();

  const onAuthMutSuccess = (data: any) => {
    console.log("data", data);
    if (data?.data?.user) {
      if (data?.data?.token) {
        localStorage.setItem("AccessToken", data.data.token);
      }
      const u = data.data.user;
      setCurrentUser(u);
      
      let initialView = u.role;
      if (u.role === "STAFF" && u.isDepartmentHead) {
          initialView = "DEPARTMENT_HEAD";
      } else if (u.role === "IT_ADMIN") {
          initialView = "SUPER_ADMIN";
      }
      setViewMode(initialView);
      setRole(u.role);
      navigate("/dashboard");
    }
  };

  const { authMutation } = useAuthMutation({
    onSuccess: onAuthMutSuccess,
  });

  useEffect(() => {
    if (authMutation.isError) {
      console.error("Auth Mutation Failed. Details:", authMutation.error);
    }
  }, [authMutation.isError, authMutation.error]);

  const onValidateMutSuccess = (data: any) => {
    console.log("data", data);
    if (data?.allowed) {
      if (data.bypassMSAuth) {
        authMutation.mutate({ token: "IT_ADMIN_BYPASS_TOKEN", email: data.email });
      } else {
        instance.loginPopup({ ...loginRequest, loginHint: data.email }).then((res) => {
          console.log("MSAL Login Success. ID Token acquired:", res.idToken ? "Yes" : "No");
          authMutation.mutate({ token: res.idToken });
        }).catch((e) => {
          console.error("Login failed during popup: ", e);
        });
      }
    }
  };

  const { validateMutation } = useValidateMutation({
    onSuccess: onValidateMutSuccess,
  });

  const handleLogin = (email: string) => {
    validateMutation.mutate({ email });
  };

  // LOCAL-ONLY dev login panel. Gated by VITE_DEV_LOGIN so it never renders in prod.
  const devLoginEnabled = import.meta.env.VITE_DEV_LOGIN === "true";
  const [devEmail, setDevEmail] = useState("alana.magee@fortunaadvisors.com.au");
  const [devStaff, setDevStaff] = useState<DevStaff[]>([]);

  // Load every registered (active) staff so you can pick any of them to sign in as.
  useEffect(() => {
    if (!devLoginEnabled) return;
    fetch(`${getUserAPIUrl()}/dev-staff`)
      .then((r) => r.json())
      .then((d) => setDevStaff(Array.isArray(d?.data?.staff) ? d.data.staff : []))
      .catch((e) => console.error("Failed to load dev staff list", e));
  }, [devLoginEnabled]);

  const handleDevLogin = () => {
    const email = devEmail.trim();
    if (!email) return;
    authMutation.mutate({ token: "DEV_LOGIN_BYPASS_TOKEN", email });
  };

  return (
    <>
      <Login
        handleLogin={handleLogin}
        isLoading={validateMutation.isPending}
        error={validateMutation.data?.data?.msg || (validateMutation.error as any)?.message}
      />
      {devLoginEnabled && (
        <div
          style={{
            position: "fixed", bottom: 16, left: 16, zIndex: 9999, width: 320,
            background: "#111827", color: "#fff", padding: "12px 14px",
            borderRadius: 10, boxShadow: "0 4px 16px rgba(0,0,0,.3)", fontSize: 13,
          }}
        >
          <div style={{ fontWeight: 600, marginBottom: 2 }}>Dev login (local only)</div>
          <div style={{ color: "#9CA3AF", marginBottom: 8, fontSize: 11 }}>
            Sign in as any registered staff — no SSO / password.
          </div>
          {devStaff.length > 0 && (
            <select
              value={devStaff.some((s) => s.email === devEmail) ? devEmail : ""}
              onChange={(e) => setDevEmail(e.target.value)}
              style={{
                width: "100%", padding: "6px 8px", borderRadius: 6, boxSizing: "border-box",
                border: "1px solid #374151", background: "#1f2937", color: "#fff", marginBottom: 8,
              }}
            >
              <option value="">— pick a registered staff ({devStaff.length}) —</option>
              {devStaff.map((s) => (
                <option key={s.email} value={s.email}>
                  {s.fullName} · {s.isDepartmentHead ? "DEPT HEAD" : s.role} · {s.email}
                </option>
              ))}
            </select>
          )}
          <input
            value={devEmail}
            onChange={(e) => setDevEmail(e.target.value)}
            placeholder="or type any user email"
            onKeyDown={(e) => { if (e.key === "Enter") handleDevLogin(); }}
            style={{
              width: "100%", padding: "6px 8px", borderRadius: 6, boxSizing: "border-box",
              border: "1px solid #374151", background: "#1f2937", color: "#fff", marginBottom: 8,
            }}
          />
          <button
            onClick={handleDevLogin}
            disabled={authMutation.isPending}
            style={{
              width: "100%", padding: "7px 10px", borderRadius: 6, border: "none",
              background: "#2B87C2", color: "#fff", cursor: "pointer", fontWeight: 600,
            }}
          >
            {authMutation.isPending ? "Signing in…" : "Dev Login"}
          </button>
          {authMutation.isError && (
            <div style={{ color: "#fca5a5", marginTop: 6 }}>Login failed — check the email exists & is active.</div>
          )}
        </div>
      )}
    </>
  );
}
