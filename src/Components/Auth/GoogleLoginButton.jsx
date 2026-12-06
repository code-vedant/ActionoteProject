import React, { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { useDispatch } from "react-redux";
import AuthService from "@/Services/auth.service";
import { login } from "@/Store/auth.store";
import { useNavigate } from "react-router-dom";

const GoogleAuth = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  const handleSuccess = async (credentialResponse) => {
    try {
      setError("");
      const credential = credentialResponse?.credential;
      if (!credential) throw new Error("Google did not return a credential.");

      const response = await AuthService.googleLogin({ token: credential });
      const user = response?.data?.user;
      if (!user) throw new Error("The server did not return a user profile.");

      dispatch(login({ user }));
      navigate("/dashboard");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        requestError.message ||
        "Google login failed."
      );
    }
  };

  return (
    <div className="rounded-full">
      <GoogleLogin onSuccess={handleSuccess} onError={() => setError("Google login failed.")} />
      {error && <p className="mt-2 text-center text-sm text-red-500">{error}</p>}
    </div>
  );
};

export default GoogleAuth;
