import {
  useCallback,
  useState,
  type ReactNode
} from "react";

import { jwtDecode }
from "jwt-decode";

import {
  AuthContext
} from "./auth";

import type {
  JwtPayload
} from "../types/jwt";

type Props = {
  children: ReactNode;
};

const decodeToken = (
  token: string
) => {
  try {
    return jwtDecode<JwtPayload>(
      token
    );
  } catch (caughtError) {
    console.error(caughtError);
    return null;
  }
};

const isTokenExpired = (
  token: string
) => {
  const payload =
    decodeToken(
      token
    );

  if (!payload?.exp) {
    return true;
  }

  return payload.exp * 1000 <= Date.now();
};

const clearStoredTokens = () => {
  localStorage.removeItem(
    "accessToken"
  );

  localStorage.removeItem(
    "refreshToken"
  );
};

export function AuthProvider({
  children
}: Props) {

  const storedToken =
    localStorage.getItem(
      "accessToken"
    );

  const token =
    storedToken && !isTokenExpired(
      storedToken
    )
      ? storedToken
      : null;

  if (storedToken && !token) {
    clearStoredTokens();
  }

  const initialRoles =
    token
      ? decodeToken(
          token
        )?.roles ?? []
      : [];

  const [
    accessToken,
    setAccessToken
  ] =
    useState<string | null>(
      token
    );

  const [
    roles,
    setRoles
  ] =
    useState<string[]>(
      initialRoles
    );

  const login = useCallback((
    token: string
  ) => {

    localStorage.setItem(
      "accessToken",
      token
    );

    const payload =
      decodeToken(
        token
      );

    setRoles(
      payload?.roles ?? []
    );

    setAccessToken(
      token
    );
  }, []);

  const logout = useCallback(() => {

    clearStoredTokens();

    setAccessToken(
      null
    );

    setRoles([]);
  }, []);

  const isAccessTokenExpired = useCallback(() => {
    if (!accessToken) {
      return false;
    }

    return isTokenExpired(
      accessToken
    );
  }, [accessToken]);

  return (
    <AuthContext.Provider
      value={{
        accessToken,
        roles,
        isAccessTokenExpired,
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
