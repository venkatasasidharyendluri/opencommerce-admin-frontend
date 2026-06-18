import {
  Navigate,
  Outlet
} from "react-router-dom";

import {
  useAuth
} from "../hooks/useAuth";

function AdminRoute() {

  const auth =
    useAuth();

  const isAdmin =
    auth.roles.includes(
      "ROLE_ADMIN"
    );

  if (!isAdmin) {

    return (
      <Navigate
        to="/login"
        replace
      />
    );
  }

  return <Outlet />;
}

export default AdminRoute;