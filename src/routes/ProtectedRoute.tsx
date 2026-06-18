import { useEffect } from "react";
import {
  Navigate,
  Outlet,
  useLocation
} from "react-router-dom";

import { useAuth }
from "../hooks/useAuth";

function ProtectedRoute() {

    const auth =
        useAuth();

    const location =
        useLocation();

    const isExpired =
        auth.isAccessTokenExpired();

    useEffect(() => {
        if (auth.accessToken && isExpired) {
            auth.logout();
        }
    }, [auth, isExpired]);

    if (!auth.accessToken || isExpired) {

        return (
            <Navigate
                to="/login"
                replace
                state={{
                    returnUrl:
                        location.pathname
                }}
            />
        );
    }

    return <Outlet />;
}

export default ProtectedRoute;
