import React, { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import LoadingScreen from "@/Components/LoadingScreen";
import AuthService from "@/Services/auth.service";
import { login, logout, setInitialized } from "@/Store/auth.store";

function AuthLayout({ children, authentication = true }) {
  const dispatch = useDispatch();
  const { status: authStatus, initialized } = useSelector((state) => state.auth);

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      if (initialized) return;

      try {
        const user = await AuthService.getCurrentUser();
        if (active && user) dispatch(login({ user }));
        else if (active) dispatch(logout());
      } catch {
        if (active) dispatch(logout());
      } finally {
        if (active) dispatch(setInitialized());
      }
    };

    restoreSession();
    return () => {
      active = false;
    };
  }, [dispatch, initialized]);

  if (!initialized) return <LoadingScreen />;

  if (authentication && !authStatus) {
    return <Navigate to="/login" replace />;
  }

  if (!authentication && authStatus) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default AuthLayout;
