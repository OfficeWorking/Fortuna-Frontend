import { useNavigate, Outlet } from "react-router-dom";
import { useEffect } from "react";
import { useAuthStore } from "@/stores/auth";
import { roles } from "@/constants/authConstants";

const AdminProtectedRoutes = () => {
    const { userRole, currentUser } = useAuthStore();
    const navigate = useNavigate();

    useEffect(() => {
        // If user is not logged in, AuthenticatedRoutes should handle it, 
        // but as a fallback/safety measure we check here too.
        if (!currentUser) {
            return;
        }

        if (userRole === roles.STAFF) {
            navigate("/dashboard");
        }
    }, [userRole, currentUser, navigate]);

    // Optionally show nothing while redirecting or checking
    if (userRole === roles.STAFF) return null;

    return <Outlet />;
};

export default AdminProtectedRoutes;
