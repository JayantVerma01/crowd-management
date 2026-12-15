import { Box, Stack, Typography } from "@mui/material";
import LoginRounded from "@mui/icons-material/LoginRounded";
import LogoutRounded from "@mui/icons-material/LogoutRounded";
import SwapHorizRounded from "@mui/icons-material/SwapHorizRounded";
import type { AlertEvent, Severity } from "@/lib/types";
import { palette } from "@/theme/theme";
import { fmtTime } from "@/lib/format";

export const severityColor: Record<Severity, string> = {
  high: palette.brick,
  medium: palette.ochre,
  low: palette.sage,
};

const label: Record<AlertEvent["direction"], string> = {
  entry: "entered the venue",
  exit: "left the venue",
  "zone-entry": "moved into",
  "zone-exit": "moved out of",
};

export default function AlertItem({ a, tz, fresh }: { a: AlertEvent; tz: string; fresh?: boolean }) {
  const c = severityColor[a.severity] ?? palette.muted;
  const Icon = a.direction === "entry" ? LoginRounded : a.direction === "exit" ? LogoutRounded : SwapHorizRounded;
  const isZone = a.direction.startsWith("zone");
  return (
    <Stack
      direction="row" spacing={1.5}
      sx={{ alignItems: "flex-start", py: 1.25, animation: fresh ? "slide-in .3s ease-out" : undefined }}
    >
      <Box sx={{ width: 32, height: 32, borderRadius: 2, flexShrink: 0, display: "grid", placeItems: "center", bgcolor: `${c}1f`, color: c }}>
        <Icon sx={{ fontSize: 18 }} />
      </Box>
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography variant="body2" sx={{ lineHeight: 1.35 }}>
          <b>{a.personName ?? "A visitor"}</b> {label[a.direction]}
          {isZone ? <> <b>{a.zoneName.replace(a.siteName, "").trim() || a.zoneName}</b></> : null}
        </Typography>
        <Typography variant="caption" color="text.secondary" noWrap component="div">
          {a.zoneName} · {a.severity} security
        </Typography>
      </Box>
      <Typography variant="caption" color="text.secondary" sx={{ flexShrink: 0, pt: 0.25 }}>
        {fmtTime(a.ts, tz)}
      </Typography>
    </Stack>
  );
}
