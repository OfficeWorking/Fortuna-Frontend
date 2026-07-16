import { useNavigate } from "react-router-dom";
import { useEffect, useRef } from "react";
import { useAuthStore, setCurrentUser, setViewMode } from "@/stores/auth";
import MainLayout from "@/components/features/Layout/MainLayout";
import { getStaffById } from "@/api/userAPI";

const AuthenticatedTemplate = ({ children }: { children: React.ReactNode }) => {
  const { currentUser, viewMode } = useAuthStore();
  const navigate = useNavigate();
  const fetchedRef = useRef(false);

  useEffect(() => {
    if (!currentUser) {
      navigate("/");
      return;
    }

    if (!fetchedRef.current && currentUser.userId) {
      fetchedRef.current = true;
      getStaffById(currentUser.userId)
        .then((response) => {
          const staffData = response?.data?.staff;
          const freshUser = Array.isArray(staffData) ? staffData[0] : staffData;
          
          if (freshUser && freshUser.email) {
            if (freshUser.isDepartmentHead !== currentUser.isDepartmentHead || freshUser.userStatus !== currentUser.userStatus) {
              const updatedUser = { ...currentUser, isDepartmentHead: freshUser.isDepartmentHead, userStatus: freshUser.userStatus };
              setCurrentUser(updatedUser);

              // Auto-adjust perspective correctly if they are suddenly promoted/demoted natively
              if (updatedUser.userRole === "STAFF") {
                if (updatedUser.isDepartmentHead && viewMode === "STAFF") {
                  setViewMode("DEPARTMENT_HEAD");
                } else if (!updatedUser.isDepartmentHead && viewMode === "DEPARTMENT_HEAD") {
                  setViewMode("STAFF");
                }
              }
            }
          }
        })
        .catch((e) => console.error("Silently bypassing claim check failure", e));
    }
  }, [currentUser, navigate, viewMode]);

  if (!currentUser) return null;

  return (
    <>
      {children}
    </>
  );
}

const AuthenticatedRoutes = () => {
  return (
    <AuthenticatedTemplate>
      <MainLayout />
    </AuthenticatedTemplate>
  );
};

export default AuthenticatedRoutes;
