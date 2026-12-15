import { useEffect, useState, type ReactNode } from "react";
import { AuthContext } from "./AuthContext";
import type { Credentials, RegisterInput, User } from "./AuthContext";
import { API_BASE_URL } from "../../services/api";

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  useEffect(() => {
     const fetchUserProfile = async () => {
        try {
          const response = await fetch(`${API_BASE_URL}/auth/profile`, {
            method: "GET",
            credentials: "include", // Faz com que os cookies sejam enviados junto com a requisição
          });

          if (!response.ok) {
            throw new Error("Erro ao buscar perfil do usuário");
          }

          const data: User = await response.json();
          setUser(data);
          setIsAuthenticated(true);
        }
        catch (error) {
          console.error("Erro ao buscar perfil do usuário:", error);
        }
      };

    fetchUserProfile();
  }, []);

  async function signIn (credentials: Credentials): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(credentials),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Erro ao fazer login");
    }

    setUser(data.user)
    setIsAuthenticated(true);
  };

  async function singUp(data: RegisterInput): Promise<void> {

    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Erro ao registrar usuário");
    }

    setUser(result.user);
    setIsAuthenticated(true);
  };

  async function signOut(): Promise<void> {
    try {
      await fetch(`${API_BASE_URL}/auth/signout`, {
        method: "POST",
        credentials: "include",
      });

      setUser(null);
      setIsAuthenticated(false);
    } catch (error) {
      console.error("Erro ao fazer logout:", error);
    }
  };

  async function signInWithGoogle(credential: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/auth/google`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ credential }),
    });

    const result = await response.json();

    if (!response.ok || !result.user) {
      throw new Error(result.message || "Erro ao fazer login com o Google");
    }

    setUser(result.user);
    setIsAuthenticated(true);
  }

  const value = {
      user,
      isAuthenticated,
      signIn,
      singUp,
      signOut,
      signInWithGoogle,
    }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
