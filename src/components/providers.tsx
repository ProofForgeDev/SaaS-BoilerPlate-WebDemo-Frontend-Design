"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ThemeProviderProps } from "next-themes";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SessionProvider } from "next-auth/react";
import { useState } from "react";
import { AccentProvider } from "@/lib/stores/accent";
import { PreferenceApplier } from "@/components/dashboard/preference-applier";

export function Providers({ children }: ThemeProviderProps) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      })
  );

  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      disableTransitionOnChange={false}
    >
      <SessionProvider>
        <QueryClientProvider client={client}>
          <AccentProvider>
            <PreferenceApplier />
            {children}
          </AccentProvider>
        </QueryClientProvider>
      </SessionProvider>
    </NextThemesProvider>
  );
}
