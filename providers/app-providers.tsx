"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { Toaster, toast } from "sonner";
import { registerAxiosAuthHandlers } from "@/lib/axios";
import { getQueryClient } from "@/lib/query-client";
import { queryKeys } from "@/lib/query-keys";
import { authService } from "@/services/auth.service";
import { store } from "@/store";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  markSessionExpired,
  setAccessToken,
  setAuthInitialized,
  setCredentials,
  setUser,
} from "@/store/slices/auth.slice";
import {
  setSidebarCollapsed,
  setTheme,
  type ThemePreference,
} from "@/store/slices/ui.slice";

const THEME_STORAGE_KEY = "taskflow_theme";
const SIDEBAR_STORAGE_KEY = "taskflow_sidebar_collapsed";

function AuthAndThemeBridge({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const theme = useAppSelector((state) => state.ui.theme);
  const sidebarCollapsed = useAppSelector(
    (state) => state.ui.sidebarCollapsed
  );
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const sessionToastShownRef = useRef(false);
  const prefsHydratedRef = useRef(false);

  // Hydrate non-secret UI preferences from localStorage once on mount
  useEffect(() => {
    try {
      const savedTheme = window.localStorage.getItem(
        THEME_STORAGE_KEY
      ) as ThemePreference | null;
      if (
        savedTheme === "light" ||
        savedTheme === "dark" ||
        savedTheme === "system"
      ) {
        dispatch(setTheme(savedTheme));
      }

      const savedCollapsed = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
      if (savedCollapsed === "true" || savedCollapsed === "false") {
        dispatch(setSidebarCollapsed(savedCollapsed === "true"));
      }
    } catch {
      // Ignore storage access failures in restricted environments
    } finally {
      prefsHydratedRef.current = true;
    }
  }, [dispatch]);

  // Apply theme class to <html> and persist non-secret preference
  useEffect(() => {
    const root = document.documentElement;
    const applyResolvedTheme = (resolved: "light" | "dark") => {
      root.classList.toggle("dark", resolved === "dark");
    };

    if (theme === "system") {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      applyResolvedTheme(mediaQuery.matches ? "dark" : "light");
      const listener = (event: MediaQueryListEvent) =>
        applyResolvedTheme(event.matches ? "dark" : "light");
      mediaQuery.addEventListener("change", listener);
      return () => mediaQuery.removeEventListener("change", listener);
    }

    applyResolvedTheme(theme);

    if (prefsHydratedRef.current) {
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, theme);
      } catch {
        // Ignore storage write errors
      }
    }
  }, [theme]);

  useEffect(() => {
    if (!prefsHydratedRef.current) return;
    try {
      window.localStorage.setItem(
        SIDEBAR_STORAGE_KEY,
        String(sidebarCollapsed)
      );
    } catch {
      // Ignore storage write errors
    }
  }, [sidebarCollapsed]);

  // Register centralized Axios session handlers
  useEffect(() => {
    registerAxiosAuthHandlers({
      getAccessToken: () => store.getState().auth.accessToken,
      tryRefreshToken: async () => {
        try {
          const refreshed = await authService.refreshToken();
          if (refreshed.user) {
            dispatch(
              setCredentials({
                user: refreshed.user,
                accessToken: refreshed.accessToken,
              })
            );
          } else {
            dispatch(setAccessToken(refreshed.accessToken));
          }
          return refreshed.accessToken;
        } catch {
          return null;
        }
      },
      onSessionExpired: () => {
        dispatch(markSessionExpired());
        if (!sessionToastShownRef.current) {
          sessionToastShownRef.current = true;
          toast.error("Your session has expired. Please sign in again.");
          window.setTimeout(() => {
            sessionToastShownRef.current = false;
          }, 3000);
        }
        const currentPath =
          typeof window !== "undefined" ? window.location.pathname : "";
        const isAuthRoute =
          currentPath === "/login" ||
          currentPath === "/register" ||
          currentPath === "/forgot-password";
        if (!isAuthRoute) {
          router.replace(`/login?reason=session_expired`);
        }
      },
      onForbidden: () => {
        router.push("/unauthorized");
      },
    });
  }, [dispatch, router]);

  // Bootstrap current authenticated session via HttpOnly access or refresh cookie
  useEffect(() => {
    let active = true;
    if (isAuthenticated) {
      dispatch(setAuthInitialized(true));
      return;
    }

    const queryClient = getQueryClient();
    authService
      .getCurrentUser()
      .then((user) => {
        if (!active) return;
        dispatch(setUser(user));
        queryClient.setQueryData(queryKeys.auth.me, user);
      })
      .catch(async () => {
        try {
          const refreshed = await authService.refreshToken();
          if (!active) return;
          if (refreshed.user) {
            dispatch(
              setCredentials({
                user: refreshed.user,
                accessToken: refreshed.accessToken,
              })
            );
            queryClient.setQueryData(queryKeys.auth.me, refreshed.user);
            return;
          }
          dispatch(setAccessToken(refreshed.accessToken));
          const user = await authService.getCurrentUser();
          if (!active) return;
          dispatch(setUser(user));
          queryClient.setQueryData(queryKeys.auth.me, user);
        } catch {
          if (!active) return;
          dispatch(setAuthInitialized(true));
        }
      });

    return () => {
      active = false;
    };
  }, [dispatch, isAuthenticated]);

  return (
    <>
      {children}
      <Toaster
        position="top-right"
        richColors
        closeButton
        theme={theme === "system" ? "system" : theme}
        toastOptions={{
          classNames: {
            toast: "font-sans border border-border shadow-lg",
          },
        }}
      />
    </>
  );
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => getQueryClient());

  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <AuthAndThemeBridge>{children}</AuthAndThemeBridge>
      </QueryClientProvider>
    </Provider>
  );
}
