
import { Navigate, Outlet, useLocation } from "react-router-dom";

import {
  getCurrentUser,
  getDashboardPath,
  getLoginPath,
  getToken,
} from "../services/authService";

export default function ProtectedRoute({ allowedRoles = [] }) {
  const location = useLocation();

  const user = getCurrentUser();
  const token = getToken();

  // User is not logged in
  if (!token || !user) {
    const loginPath =
      location.pathname.startsWith("/admin")
        ? getLoginPath("MUNICIPAL_ADMIN")
        : location.pathname.startsWith("/officer")
          ? getLoginPath("FIELD_OFFICER")
          : getLoginPath("CITIZEN");

    return (
      <Navigate
        to={loginPath}
        state={{ from: location }}
        replace
      />
    );
  }

  // User logged in with a different role
  if (
    allowedRoles.length > 0 &&
    !allowedRoles.includes(user.role)
  ) {
    return (
      <Navigate
        to={getDashboardPath(user.role)}
        replace
      />
    );
  }

  return <Outlet />;
}
