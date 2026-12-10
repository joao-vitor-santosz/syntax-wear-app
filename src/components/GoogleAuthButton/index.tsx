import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext/AuthContext";
import { useNavigate } from "@tanstack/react-router";

export const GoogleAuthButton = () => {
  const [googleError, setGoogleError] = useState<string | null>(null);
  const [, setIsLoadingGoogle] = useState<boolean>(false);
  const { signInWithGoogle } = useAuth();
  const navigate = useNavigate();

  const handleGoogleSuccess = async (
    credentialResponse: CredentialResponse,
  ): Promise<void> => {
    const credential = credentialResponse.credential;

    if (!credential) {
      setGoogleError(
        "Erro ao fazer login com o Google. Por favor, tente novamente.",
      );
      setIsLoadingGoogle(false);
      return;
    }

    setIsLoadingGoogle(true);
    setGoogleError(null);

    try {
      await signInWithGoogle(credential);
      navigate({ to: "/" });
    } catch (error) {
      let errorMessage =
        "Erro ao fazer login com o Google. Por favor, tente novamente.";

      if (error instanceof Error) {
        errorMessage = error.message;
      }

      setGoogleError(errorMessage);
    } finally {
      setIsLoadingGoogle(false);
    }
  };

  const handleGoogleError = (): void => {
    setGoogleError(
      "Erro ao fazer login com o Google. Por favor, tente novamente.",
    );
  };

  return (
    <>
      <GoogleLogin
        onSuccess={handleGoogleSuccess}
        onError={handleGoogleError}
      />

      {googleError && <p className="text-red-500 mt-3.5">{googleError}</p>}
    </>
  );
};
