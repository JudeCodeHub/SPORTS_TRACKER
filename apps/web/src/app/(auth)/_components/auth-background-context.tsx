"use client";

import { createContext, useContext } from "react";

export type AuthBackground = "auth" | "otp";

export const AuthBackgroundContext = createContext<(bg: AuthBackground) => void>(() => {});

export function useSetAuthBackground() {
  return useContext(AuthBackgroundContext);
}
