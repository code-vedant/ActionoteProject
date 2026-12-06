import React, { useState, useRef, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import AuthService from "@/Services/auth.service";
import { updateUser } from "@/Store/auth.store";

const ProfilePage = () => {
  const accessToken = useSelector((state) => state.auth.accessToken);
  const user = useSelector((state) => state.auth.user) || {};
  const dispatch = useDispatch();

  const avatarRef = useRef(null);
  const [avatarPreview, setAvatarPreview] = useState(user.avatar || "");
  const [avatarLoading, setAvatarLoading] = useState(false);
  const [avatarNotice, setAvatarNotice] = useState(null);

  // Profile details state
  const [fullName, setFullName] = useState(user.fullName || "");
  const [email, setEmail] = useState(user.email || "");
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileNotice, setProfileNotice] = useState(null);

  // Password change state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordNotice, setPasswordNotice] = useState(null);

  useEffect(() => {
    document.title = "Account & Profile | Actionote";
  }, []);

  useEffect(() => {
    if (user.avatar) setAvatarPreview(user.avatar);
    if (user.fullName) setFullName(user.fullName);
    if (user.email) setEmail(user.email);
  }, [user.avatar, user.fullName, user.email]);

  const initials = (fullName || user.email || "U")
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const handleAvatarUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setAvatarNotice({
        type: "error",
        text: "Please select a valid image file.",
      });
      return;
    }

    const localUrl = URL.createObjectURL(file);
    setAvatarPreview(localUrl);
    setAvatarLoading(true);
    setAvatarNotice(null);

    try {
      const formData = new FormData();
      formData.append("avatar", file);
      const response = await AuthService.updateAvatar(formData, accessToken);
      const nextAvatar = response?.data?.avatar || localUrl;
      setAvatarPreview(nextAvatar);
      dispatch(updateUser({ ...user, avatar: nextAvatar }));
      setAvatarNotice({ type: "success", text: "Avatar updated." });
    } catch (error) {
      console.error("Error updating avatar:", error);
      setAvatarPreview(user.avatar || "");
      setAvatarNotice({
        type: "error",
        text: "Failed to upload avatar. Please try again.",
      });
    } finally {
      setAvatarLoading(false);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setProfileNotice({ type: "error", text: "Full name is required." });
      return;
    }
    if (!email.trim()) {
      setProfileNotice({ type: "error", text: "Email address is required." });
      return;
    }

    setProfileLoading(true);
    setProfileNotice(null);
    try {
      const payload = { fullName: fullName.trim(), email: email.trim() };
      const response = await AuthService.updateProfile(payload, accessToken);
      dispatch(updateUser(response?.data || { ...user, ...payload }));
      setProfileNotice({
        type: "success",
        text: "Profile details updated successfully.",
      });
    } catch (error) {
      console.error("Error updating profile:", error);
      setProfileNotice({
        type: "error",
        text:
          error?.response?.data?.message ||
          "Failed to update profile. Please try again.",
      });
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordNotice(null);

    if (!currentPassword) {
      setPasswordNotice({
        type: "error",
        text: "Current password is required.",
      });
      return;
    }
    if (newPassword.length < 8) {
      setPasswordNotice({
        type: "error",
        text: "New password must be at least 8 characters long.",
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordNotice({
        type: "error",
        text: "New passwords do not match.",
      });
      return;
    }

    setPasswordLoading(true);
    try {
      await AuthService.changePassword(
        {
          oldPassword: currentPassword,
          newPassword,
        },
        accessToken
      );
      setPasswordNotice({
        type: "success",
        text: "Password updated. Signing out...",
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => {
        dispatch({ type: "auth/logout" });
      }, 900);
    } catch (error) {
      console.error("Error changing password:", error);
      setPasswordNotice({
        type: "error",
        text:
          error?.response?.data?.message ||
          "Failed to change password. Check your current password.",
      });
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <section className="min-h-[calc(100vh-4rem)] w-full bg-[#fbfcfe] px-4 py-6 text-slate-900 dark:bg-[#0b1018] dark:text-slate-100 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Top Studio Header */}
        <div>
          <p className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="h-0.5 w-3 bg-blue-600" /> Workspace Settings
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
            Account{" "}
            <span className="font-medium italic text-blue-600">profile</span>
          </h1>
        </div>

        {/* Main Grid: Avatar Card + Details & Security Cards */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column: Avatar & Identity Summary */}
          <aside className="flex flex-col items-center justify-between rounded-3xl border border-slate-200/90 bg-white p-6 text-center shadow-sm dark:border-white/10 dark:bg-[#151a24] lg:col-span-4">
            <div className="flex flex-col items-center">
              <div className="relative group">
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt={fullName || "User avatar"}
                    onClick={() => avatarRef.current?.click()}
                    className="h-28 w-28 cursor-pointer rounded-full border-4 border-slate-100 object-cover shadow-md transition group-hover:opacity-90 dark:border-white/10"
                  />
                ) : (
                  <div
                    onClick={() => avatarRef.current?.click()}
                    className="flex h-28 w-28 cursor-pointer items-center justify-center rounded-full border-4 border-slate-100 bg-[#101c32] text-2xl font-bold text-white shadow-md transition group-hover:bg-blue-600 dark:border-white/10 dark:bg-blue-600"
                  >
                    {initials}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => avatarRef.current?.click()}
                  disabled={avatarLoading}
                  title="Upload photo"
                  className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-blue-600 text-white shadow-sm transition hover:bg-blue-500 dark:border-[#151a24]"
                >
                  <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none">
                    <path
                      d="M13.5 3.5a2.12 2.12 0 0 1 3 3L6.5 16.5 3 17l.5-3.5 10-10Z"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>

              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                ref={avatarRef}
                className="hidden"
              />

              <h2 className="mt-4 text-lg font-semibold text-slate-950 dark:text-white">
                {fullName || "Actionote Member"}
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                {email || "No email set"}
              </p>

              <button
                type="button"
                onClick={() => avatarRef.current?.click()}
                disabled={avatarLoading}
                className="mt-5 rounded-full border border-slate-200 bg-[#f7f9fc] px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-600 hover:text-blue-600 disabled:opacity-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
              >
                {avatarLoading ? "Uploading..." : "Change photo"}
              </button>

              {avatarNotice && (
                <p
                  className={`mt-3 text-xs font-semibold ${
                    avatarNotice.type === "error"
                      ? "text-rose-600 dark:text-rose-400"
                      : "text-emerald-600 dark:text-emerald-400"
                  }`}
                >
                  {avatarNotice.text}
                </p>
              )}
            </div>

            <div className="mt-6 w-full rounded-2xl bg-[#f7f9fc] p-3.5 text-left text-[11px] text-slate-500 dark:bg-white/[0.03] dark:text-slate-400">
              Square JPG, PNG, or WebP images look sharpest across your notes and boards.
            </div>
          </aside>

          {/* Right Column: Personal Information + Security Forms */}
          <div className="space-y-6 lg:col-span-8">
            {/* Personal Information Card */}
            <form
              onSubmit={handleProfileSubmit}
              className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#151a24] sm:p-7"
            >
              <div className="mb-5 border-b border-slate-100 pb-4 dark:border-white/10">
                <h2 className="text-base font-semibold text-slate-950 dark:text-white">
                  Personal information
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Update your display name and primary account email
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="profile-fullname"
                    className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                  >
                    Full name
                  </label>
                  <input
                    id="profile-fullname"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full rounded-xl border border-slate-200 bg-[#f7f9fc] px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-email"
                    className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                  >
                    Email address
                  </label>
                  <input
                    id="profile-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-200 bg-[#f7f9fc] px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
                  />
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  {profileNotice && (
                    <p
                      className={`text-xs font-semibold ${
                        profileNotice.type === "error"
                          ? "text-rose-600 dark:text-rose-400"
                          : "text-emerald-600 dark:text-emerald-400"
                      }`}
                    >
                      {profileNotice.text}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={profileLoading}
                  className="rounded-full bg-[#101c32] px-6 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  {profileLoading ? "Saving changes..." : "Save profile"}
                </button>
              </div>
            </form>

            {/* Password & Security Card */}
            <form
              onSubmit={handlePasswordSubmit}
              className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#151a24] sm:p-7"
            >
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 dark:border-white/10">
                <div>
                  <h2 className="text-base font-semibold text-slate-950 dark:text-white">
                    Password &amp; security
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Use at least 8 characters. Updating your password signs you out on this device.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowPasswords((prev) => !prev)}
                  className="rounded-full border border-slate-200 px-3 py-1 text-[11px] font-semibold text-slate-600 transition hover:border-blue-600 hover:text-blue-600 dark:border-white/10 dark:text-slate-300"
                >
                  {showPasswords ? "Hide passwords" : "Show passwords"}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="current-password"
                    className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                  >
                    Current password
                  </label>
                  <input
                    id="current-password"
                    type={showPasswords ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-200 bg-[#f7f9fc] px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="new-password"
                    className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                  >
                    New password
                  </label>
                  <input
                    id="new-password"
                    type={showPasswords ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min. 8 characters"
                    className="w-full rounded-xl border border-slate-200 bg-[#f7f9fc] px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="confirm-password"
                    className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                  >
                    Confirm password
                  </label>
                  <input
                    id="confirm-password"
                    type={showPasswords ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    className="w-full rounded-xl border border-slate-200 bg-[#f7f9fc] px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
                  />
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  {passwordNotice && (
                    <p
                      className={`text-xs font-semibold ${
                        passwordNotice.type === "error"
                          ? "text-rose-600 dark:text-rose-400"
                          : "text-emerald-600 dark:text-emerald-400"
                      }`}
                    >
                      {passwordNotice.text}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={passwordLoading}
                  className="rounded-full bg-[#101c32] px-6 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  {passwordLoading ? "Updating..." : "Update password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProfilePage;