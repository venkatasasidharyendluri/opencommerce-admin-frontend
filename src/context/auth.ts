import { createContext } from "react";

export type AuthContextType = {
  accessToken: string | null;
  roles: string[];

  isAccessTokenExpired: () => boolean;
  login: (token: string) => void;
  logout: () => void;
};

export const AuthContext =
  createContext<AuthContextType | null>(null);
