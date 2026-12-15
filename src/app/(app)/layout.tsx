"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Box, CircularProgress } from "@mui/material";
import { useAuth } from "@/lib/auth";
import { SiteProvider } from "@/lib/site";
import { LiveProvider } from "@/lib/live";
import AppShell from "@/components/AppShell";

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const { token, ready } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (ready && !token) router.replace("/login");
  }, [ready, token, router]);

  if (!ready || !token) {
    return (
      <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
        <CircularProgress color="secondary" />
      </Box>
    );
  }

  return (
    <SiteProvider>
      <LiveProvider>
        <AppShell>{children}</AppShell>
      </LiveProvider>
    </SiteProvider>
  );
}
