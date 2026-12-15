import { Box, Card, Chip, Skeleton, Stack, Typography } from "@mui/material";
import ArrowOutwardRounded from "@mui/icons-material/ArrowOutwardRounded";
import SouthEastRounded from "@mui/icons-material/SouthEastRounded";
import { palette } from "@/theme/theme";

interface Props {
  title: string;
  value?: string;
  unit?: string;
  loading?: boolean;
  delta?: number | null;
  deltaLabel: string;
  /** For occupancy / footfall, "up" is neutral-to-good; for dwell either way is just information. */
  icon: React.ReactNode;
  live?: boolean;
  accent: string;
}

export default function StatCard({ title, value, unit, loading, delta, deltaLabel, icon, live, accent }: Props) {
  const up = (delta ?? 0) >= 0;
  return (
    <Card sx={{ p: 2.75, position: "relative", overflow: "hidden", height: "100%" }}>
      <Box sx={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 4, bgcolor: accent }} />
      <Stack direction="row" sx={{ alignItems: "flex-start", justifyContent: "space-between" }}>
        <Typography variant="overline" color="text.secondary">{title}</Typography>
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          {live && (
            <Stack direction="row" spacing={0.6} sx={{ alignItems: "center" }}>
              <Box sx={{ width: 7, height: 7, borderRadius: "50%", bgcolor: palette.clay, animation: "pulse-ring 1.8s infinite" }} />
              <Typography variant="caption" color="secondary" sx={{ fontWeight: 700 }}>LIVE</Typography>
            </Stack>
          )}
          <Box sx={{ color: accent, display: "grid" }}>{icon}</Box>
        </Stack>
      </Stack>

      {loading || value == null ? (
        <Skeleton width="55%" height={64} />
      ) : (
        <Typography sx={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: { xs: "2.6rem", md: "3.1rem" }, lineHeight: 1.15, mt: 0.5, letterSpacing: "-0.03em" }}>
          {value}
          {unit && <Typography component="span" sx={{ fontSize: "1.1rem", ml: 0.75, color: "text.secondary", fontFamily: "var(--font-body)", fontWeight: 500 }}>{unit}</Typography>}
        </Typography>
      )}

      <Stack direction="row" spacing={1} sx={{ alignItems: "center", mt: 1.5, minHeight: 26 }}>
        {delta == null ? (
          <Typography variant="caption" color="text.secondary">{loading ? " " : "No earlier data to compare yet"}</Typography>
        ) : (
          <>
            <Chip
              size="small"
              icon={up ? <ArrowOutwardRounded /> : <SouthEastRounded />}
              label={`${up ? "+" : ""}${delta.toFixed(delta % 1 === 0 ? 0 : 1)}%`}
              sx={{
                bgcolor: up ? "#E3EBDD" : "#F4DDD5", color: up ? "#3D6A41" : palette.clayDeep,
                "& .MuiChip-icon": { color: "inherit", fontSize: 16 }, height: 24,
              }}
            />
            <Typography variant="caption" color="text.secondary">{deltaLabel}</Typography>
          </>
        )}
      </Stack>
    </Card>
  );
}
