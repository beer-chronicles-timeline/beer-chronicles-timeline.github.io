"use client";

import { useSyncExternalStore } from "react";
import { getTheme, subscribeToTheme, type Theme } from "@/lib/theme";

const getServerTheme = (): Theme => "light";

export function useTheme() {
  return useSyncExternalStore(subscribeToTheme, getTheme, getServerTheme);
}
