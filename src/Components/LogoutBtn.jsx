import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import AuthService from "@/Services/auth.service";
import { logout } from "@/Store/auth.store";

function LogoutBtn({ compact = false }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    if (loading) return;
    setLoading(true);
    try {
      await AuthService.logout();
    } catch (error) {
      console.error("Logout request failed:", error);
    } finally {
      dispatch(logout());
      setLoading(false);
      navigate("/login", { replace: true });
    }
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      title={compact ? "Log out" : undefined}
      aria-label="Log out"
      className={`flex w-full items-center rounded-full border border-rose-200/80 bg-rose-50/60 py-2.5 text-xs font-semibold text-rose-600 transition hover:border-rose-600 hover:bg-rose-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-400 dark:hover:border-rose-500 dark:hover:bg-rose-500 dark:hover:text-white ${
        compact ? "justify-center px-0" : "justify-between px-4"
      }`}
    >
      {!compact && <span>{loading ? "Logging out..." : "Log out"}</span>}
      <svg
        className="h-3.5 w-3.5 shrink-0"
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M12.5 5.5 17 10l-4.5 4.5M17 10H8M11 3.5H5.5A1.5 1.5 0 0 0 4 5v10a1.5 1.5 0 0 0 1.5 1.5H11"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

export default LogoutBtn;