import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { getMe } from "@/api/auth.api";
import { clearAuthSession } from "@/api/axios";

export type UserRole = "admin" | null;
export type AuthStatus = "checking" | "authenticated" | "unauthenticated";

interface AppContextType {
  userRole: UserRole;
  status: AuthStatus;
  setUserRole: (role: UserRole) => void;
}

const AppContext = createContext<AppContextType>({
  userRole: null,
  status: "unauthenticated",
  setUserRole: () => {},
});

const getStoredUserRole = (): UserRole => {
  try {
    const storedUser = localStorage.getItem("user");

    if (!storedUser) {
      return null;
    }

    const parsedUser = JSON.parse(storedUser);

    return parsedUser?.role === "admin"
      ? "admin"
      : null;
  } catch {
    return null;
  }
};

export function AppProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [userRole, setUserRoleState] = useState<UserRole>(
    () => getStoredUserRole()
  );
  const [status, setStatus] = useState<AuthStatus>(() =>
    getStoredUserRole() ? "checking" : "unauthenticated"
  );

  const setUserRole = useCallback((role: UserRole) => {
    setUserRoleState(role);
    setStatus(role === "admin" ? "authenticated" : "unauthenticated");
  }, []);

  /**
   * Verify the stored session against the API.
   * A role written in localStorage alone is never trusted.
   */
  useEffect(() => {
    let active = true;
    const hasToken = Boolean(localStorage.getItem("accessToken") || localStorage.getItem("refreshToken"));

    if (!hasToken) {
      setUserRoleState(null);
      setStatus("unauthenticated");
      return;
    }

    setStatus("checking");
    getMe()
      .then((user) => {
        if (!active) return;
        if (user.role === "admin") {
          setUserRoleState("admin");
          setStatus("authenticated");
        } else {
          clearAuthSession();
          setUserRoleState(null);
          setStatus("unauthenticated");
        }
      })
      .catch(() => {
        if (!active) return;
        clearAuthSession();
        setUserRoleState(null);
        setStatus("unauthenticated");
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleAuthLogout = () => {
      setUserRoleState(null);
      setStatus("unauthenticated");
    };

    window.addEventListener("auth:logout", handleAuthLogout);
    return () => {
      window.removeEventListener("auth:logout", handleAuthLogout);
    };
  }, []);

  return (
    <AppContext.Provider
      value={{
        userRole,
        status,
        setUserRole,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
