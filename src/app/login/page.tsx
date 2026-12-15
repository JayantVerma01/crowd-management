"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Alert, Box, Button, CircularProgress, IconButton, InputAdornment, Stack, TextField, Typography,
} from "@mui/material";
import VisibilityOutlined from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffOutlined from "@mui/icons-material/VisibilityOffOutlined";
import GroupsOutlined from "@mui/icons-material/GroupsOutlined";
import { useAuth } from "@/lib/auth";
import CrowdArt from "@/components/CrowdArt";
import { palette } from "@/theme/theme";

function LoginForm() {
  const { login, token, ready } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (ready && token) router.replace("/dashboard");
  }, [ready, token, router]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) return setError("Enter both your email and password.");
    setBusy(true);
    try {
      await login(email.trim(), password);
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(false);
    }
  }

  return (
    <Box component="form" onSubmit={onSubmit} noValidate sx={{ width: "100%", maxWidth: 400 }}>
      <Typography variant="overline" color="secondary">Sign in</Typography>
      <Typography variant="h4" sx={{ mt: 0.5, mb: 0.5 }}>Welcome back</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Use your tenant account to see what&apos;s happening on the floor.
        Credential 1:- test@test.com / 1234567890 
        Credential 2:- dummy@example.com / 1234567890
      </Typography>

      {params.get("expired") && !error && (
        <Alert severity="info" sx={{ mb: 2 }}>Your session timed out. Please sign in again.</Alert>
      )}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} role="alert">{error}</Alert>
      )}

      <Stack spacing={2}>
        <TextField
          label="Email / Login ID" type="email" autoComplete="username" autoFocus fullWidth
          value={email} onChange={(e) => setEmail(e.target.value)} error={!!error}
        />
        <TextField
          label="Password" type={show ? "text" : "password"} autoComplete="current-password" fullWidth
          value={password} onChange={(e) => setPassword(e.target.value)} error={!!error}
          slotProps={{
            input: {
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label={show ? "Hide password" : "Show password"} edge="end"
                    onClick={() => setShow((s) => !s)} onMouseDown={(e) => e.preventDefault()}
                  >
                    {show ? <VisibilityOffOutlined /> : <VisibilityOutlined />}
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
        />
        <Button type="submit" variant="contained" size="large" disabled={busy} sx={{ py: 1.4 }}>
          {busy ? <CircularProgress size={22} color="inherit" /> : "Sign in"}
        </Button>
      </Stack>
    </Box>
  );
}

export default function LoginPage() {
  return (
    <Box sx={{ minHeight: "100dvh", height: { md: "100dvh" }, overflow: { md: "hidden" }, display: "grid", gridTemplateColumns: { xs: "1fr", md: "1.1fr 1fr" } }}>
      <Box
        sx={{
          display: { xs: "none", md: "flex" }, flexDirection: "column", justifyContent: "space-between",
          p: { md: 4, lg: 6 }, minHeight: 0, bgcolor: palette.pine, color: "#FBF6EA", position: "relative", overflow: "hidden",
        }}
      >
        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
          <Box sx={{ width: 38, height: 38, borderRadius: 2, bgcolor: palette.clay, display: "grid", placeItems: "center" }}>
            <GroupsOutlined sx={{ color: "#fff" }} />
          </Box>
          <Typography variant="h6" sx={{ color: "inherit" }}>Kloudspot</Typography>
        </Stack>
        <Box>
          <Box sx={{ mb: 3, mx: -1, maxHeight: "36vh", overflow: "hidden" }}><CrowdArt /></Box>
          <Typography variant="h3" sx={{ color: "inherit", maxWidth: 480, lineHeight: 1.15 }}>
            Know how busy it is, before it gets busy.
          </Typography>
          <Typography sx={{ mt: 2, opacity: 0.75, maxWidth: 460 }}>
            Live occupancy, footfall, dwell time and visitor movement across every venue, in one calm view.
          </Typography>
        </Box>
      </Box>

      <Box sx={{ display: "grid", placeItems: "center", p: { xs: 3, sm: 6 } }}>
        <Box sx={{ width: "100%", maxWidth: 440 }}>
          <Typography variant="h6" sx={{ mb: 4, display: { md: "none" } }}>Crowd Management System</Typography>
          <Typography variant="h3" sx={{ mb: 4, display: { xs: "none", md: "block" }, fontSize: "1.6rem", color: palette.pine }}>
            Welcome to the Crowd Management System
          </Typography>
          <Box
            sx={{
              p: { xs: 0, sm: 4 }, borderRadius: 4, bgcolor: { sm: "background.paper" },
              border: { sm: `1px solid ${palette.line}` },
            }}
          >
            <Suspense fallback={null}><LoginForm /></Suspense>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
