import React, { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useForm } from "react-hook-form";
import { Helmet } from "react-helmet";
import { login as authLogin } from "@/Store/auth.store";
import AuthService from "@/Services/auth.service";
import GoogleAuth from "@/Components/Auth/GoogleLoginButton";
import AuthShell from "@/Components/Auth/AuthShell";

export default function Signup() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const avatarRef = useRef(null);
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({ mode: "onTouched" });

  const password = watch("password");

  const handleAvatar = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Choose a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Profile image must be smaller than 5 MB.");
      return;
    }
    setError("");
    setAvatar(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const onSubmit = async (data) => {
    if (!agreeTerms) {
      setError("Please confirm that you agree to continue.");
      return;
    }
    setLoading(true);
    setError("");
    const formData = new FormData();
    formData.append("fullName", data.fullName.trim());
    formData.append("email", data.email.trim());
    formData.append("password", data.password);
    if (avatar) formData.append("avatar", avatar);

    try {
      const response = await AuthService.signup(formData);
      const user = response?.data?.user;
      if (!user) throw new Error("We couldn't create your account. Please try again.");
      dispatch(authLogin({ user }));
      navigate("/dashboard", { replace: true });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        requestError.message ||
        "Unable to create your account. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const fieldClass = "mt-2 h-11 w-full rounded-xl border border-slate-200 bg-[#f7f9fc] px-4 text-sm text-[#101c32] outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-[#0f1520] dark:text-white dark:placeholder:text-slate-500";

  return (
    <>
      <Helmet>
        <title>Create account | Actionote</title>
        <meta name="description" content="Create your free Actionote workspace." />
      </Helmet>
      <AuthShell mode="register">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => avatarRef.current?.click()}
              className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-dashed border-blue-400 bg-blue-50 text-lg text-blue-600 transition hover:bg-blue-100 dark:border-blue-500/50 dark:bg-blue-500/10 dark:text-blue-300"
              aria-label="Upload profile picture"
            >
              {avatarPreview ? <img src={avatarPreview} alt="Profile preview" className="h-full w-full object-cover" /> : "＋"}
            </button>
            <div className="text-left">
              <p className="text-xs font-semibold text-[#101c32] dark:text-slate-200">Add a profile photo <span className="font-normal text-slate-400">(optional)</span></p>
              <p className="mt-1 text-[10px] text-slate-400">JPG, PNG or WebP · up to 5 MB</p>
              <input ref={avatarRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleAvatar} className="hidden" />
            </div>
          </div>

          <div>
            <label htmlFor="fullName" className="text-xs font-semibold text-[#101c32] dark:text-slate-200">Full name</label>
            <input id="fullName" type="text" autoComplete="name" placeholder="Your name" className={fieldClass}
              {...register("fullName", { required: "Your name is required.", minLength: { value: 2, message: "Enter at least 2 characters." } })} />
            {errors.fullName && <p className="mt-1 text-xs text-red-500">{errors.fullName.message}</p>}
          </div>

          <div>
            <label htmlFor="email" className="text-xs font-semibold text-[#101c32] dark:text-slate-200">Email address</label>
            <input id="email" type="email" autoComplete="email" placeholder="you@example.com" className={fieldClass}
              {...register("email", { required: "Email address is required.", pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email address." } })} />
            {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="password" className="text-xs font-semibold text-[#101c32] dark:text-slate-200">Password</label>
            <div className="relative">
              <input id="password" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="At least 8 characters" className={`${fieldClass} pr-16`}
                {...register("password", { required: "Password is required.", minLength: { value: 8, message: "Use at least 8 characters." } })} />
              <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-blue-600">{showPassword ? "Hide" : "Show"}</button>
            </div>
            {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>}
          </div>

          <div>
            <label htmlFor="confirmPassword" className="text-xs font-semibold text-[#101c32] dark:text-slate-200">Confirm password</label>
            <input id="confirmPassword" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="Re-enter your password" className={fieldClass}
              {...register("confirmPassword", { required: "Please confirm your password.", validate: (value) => value === password || "Passwords do not match." })} />
            {errors.confirmPassword && <p className="mt-1 text-xs text-red-500">{errors.confirmPassword.message}</p>}
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 pt-1 text-[11px] leading-5 text-slate-500 dark:text-slate-400">
            <input type="checkbox" checked={agreeTerms} onChange={(e) => setAgreeTerms(e.target.checked)} className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-blue-600" />
            <span>I agree to create an Actionote account and keep my sign-in details secure.</span>
          </label>

          {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-5 text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">{error}</div>}

          <button type="submit" disabled={loading} className="group flex h-12 w-full items-center justify-between rounded-full bg-[#101c32] p-1.5 pl-5 text-sm font-semibold text-white shadow-lg shadow-blue-950/10 transition hover:-translate-y-0.5 hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500">
            <span>{loading ? "Creating your account..." : "Create your free account"}</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#101c32] transition group-hover:translate-x-0.5">↗</span>
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <span className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
          <span className="text-[10px] font-medium uppercase tracking-[.16em] text-slate-400">or sign up with</span>
          <span className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
        </div>
        <div className="flex justify-center [&>div]:w-full [&_div[role=button]]:!w-full [&_div[role=button]]:!justify-center">
          <GoogleAuth />
        </div>
        <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-blue-600 transition hover:text-blue-700">Sign in</Link>
        </p>
      </AuthShell>
    </>
  );
}
