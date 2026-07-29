import { useNavigate, Outlet } from "react-router-dom";
import { useEffect } from "react";
import { useAuthStore } from "@/stores/auth";
import { roles, RoleAccessLevel } from "@/constants/authConstants";

const AdminProtectedRoutes = () => {
    const { userRole, viewMode, currentUser } = useAuthStore();
    const navigate = useNavigate();

    // SEC-17 (BUG-19): gate on the ACTIVE view (viewMode) — the same source the sidebar uses —
    // so an admin who toggled to "Staff" view can't still deep-link /admin/*. Falls back to
    // userRole. We only block when the effective view is confidently below ADMIN, so a brief
    // null during store hydration never redirects a real admin away.
    const effective = viewMode || userRole;
    const isNonAdminView =
        !!effective &&
        RoleAccessLevel[effective as keyof typeof RoleAccessLevel] < RoleAccessLevel[roles.ADMIN];

    useEffect(() => {
        // If user is not logged in, AuthenticatedRoutes should handle it,
        // but as a fallback/safety measure we check here too.
        if (!currentUser) {
            return;
        }

        if (isNonAdminView) {
            navigate("/dashboard");
        }
    }, [isNonAdminView, currentUser, navigate]);

    // Show nothing while redirecting a non-admin view.
    if (isNonAdminView) return null;

    return <Outlet />;
};

export default AdminProtectedRoutes;
