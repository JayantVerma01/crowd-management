import { Box, Stack, Typography } from "@mui/material";
import { palette } from "@/theme/theme";

interface Entry { name?: string | number; value?: unknown; color?: string; dataKey?: unknown }
export default function ChartTooltip({
  active, payload, title,
}: { active?: boolean; payload?: readonly Entry[]; title: string }) {
  if (!active || !payload?.length) return null;
  return (
    <Box sx={{ bgcolor: palette.ink, color: "#FBF6EA", px: 1.5, py: 1, borderRadius: 2, boxShadow: "0 8px 24px rgba(0,0,0,.18)", minWidth: 120 }}>
      <Typography variant="caption" sx={{ opacity: 0.7 }}>{title}</Typography>
      {payload.filter((p) => p.value != null).map((p) => (
        <Stack key={String(p.dataKey)} direction="row" spacing={1} sx={{ alignItems: "center", justifyContent: "space-between" }}>
          <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
            <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: p.color }} />
            <Typography variant="body2">{p.name}</Typography>
          </Stack>
          <Typography variant="body2" sx={{ fontWeight: 700 }}>{Math.round(Number(p.value))}</Typography>
        </Stack>
      ))}
    </Box>
  );
}
