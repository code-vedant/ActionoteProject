import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useForm } from "react-hook-form";
import { Helmet } from "react-helmet";
import { login as authLogin } from "@/Store/auth.store";
import AuthService from "@/Services/auth.service";
import GoogleAuth from "@/Components/Auth/GoogleLoginButton";
import AuthShell from "@/Components/Auth/AuthShell";

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ mode: "onTouched" });

  const onSubmit = async ({ email, password }) => {
    setLoading(true);
    setError("");
    try {
      const response = await AuthService.login({ email: email.trim(), password });
      const user = response?.data?.user;
      if (!user) throw new Error("We couldn't retrieve your account details. Please try again.");
      dispatch(authLogin({ user }));
      navigate("/dashboard", { replace: true });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        requestError.message ||
        "Unable to sign in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const fieldClass = "mt-2 h-12 w-full rounded-xl border border-slate-200 bg-[#f7f9fc] px-4 text-sm text-[#101c32] outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-[#0f1520] dark:text-white dark:placeholder:text-slate-500";

  return (
    <>
      <Helmet>
        <title>Sign in | Actionote</title>
        <meta name="description" content="Sign in to your Actionote workspace." />
      </Helmet>
      <AuthShell mode="login">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          <div>
            <label htmlFor="email" className="text-xs font-semibold text-[#101c32] dark:text-slate-200">Email address</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className={fieldClass}
              aria-invalid={Boolean(errors.email)}
              {...register("email", {
                required: "Email address is required.",
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email address." },
              })}
            />
            {errors.email && <p className="mt-1.5 text-xs text-red-500">{errors.email.message}</p>}
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="password" className="text-xs font-semibold text-[#101c32] dark:text-slate-200">Password</label>
            </div>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                className={`${fieldClass} pr-16`}
                aria-invalid={Boolean(errors.password)}
                {...register("password", { required: "Password is required." })}
              />
              <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-blue-600 hover:text-blue-700">
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            {errors.password && <p className="mt-1.5 text-xs text-red-500">{errors.password.message}</p>}
          </div>

          {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-5 text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">{error}</div>}

          <button
            type="submit"
            disabled={loading}
            className="group flex h-12 w-full items-center justify-between rounded-full bg-[#101c32] p-1.5 pl-5 text-sm font-semibold text-white shadow-lg shadow-blue-950/10 transition hover:-translate-y-0.5 hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            <span>{loading ? "Signing you in..." : "Sign in to your workspace"}</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#101c32] transition group-hover:translate-x-0.5">↗</span>
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <span className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
          <span className="text-[10px] font-medium uppercase tracking-[.16em] text-slate-400">or continue with</span>
          <span className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
        </div>
        <div className="flex justify-center [&>div]:w-full [&_div[role=button]]:!w-full [&_div[role=button]]:!justify-center">
          <GoogleAuth />
        </div>
        <p className="mt-7 text-center text-xs text-slate-500 dark:text-slate-400">
          New to Actionote?{" "}
          <Link to="/register" className="font-semibold text-blue-600 transition hover:text-blue-700">Create an account</Link>
        </p>
      </AuthShell>
    </>
  );
}
