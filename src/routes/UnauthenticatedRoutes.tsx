import { useNavigate, Outlet } from "react-router-dom";
import { useEffect } from "react";
import { useAuthStore } from "@/stores/auth";

const UnauthenticatedRoutes = () => {
  const { currentUser } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    console.log("currentUser", currentUser);
    if (currentUser) {
      navigate("/dashboard");
    }
  }, [currentUser, navigate]);

  return (
    <div className="w-full h-full">
      {/* <UnauthenticatedTemplate> */}
      {/* Login and other Unauthenticated routes go here */}
      <Outlet />
      {/* </UnauthenticatedTemplate> */}
    </div>
  );
};

export default UnauthenticatedRoutes;
