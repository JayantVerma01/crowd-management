import { Box, Card, Stack, Typography } from "@mui/material";

export default function ChartCard({
  title, subtitle, action, children, sx,
}: { title: string; subtitle?: string; action?: React.ReactNode; children: React.ReactNode; sx?: object }) {
  return (
    <Card sx={{ p: { xs: 2, md: 3 }, height: "100%", display: "flex", flexDirection: "column", ...sx }}>
      <Stack direction="row" spacing={2} sx={{ alignItems: "flex-start", justifyContent: "space-between", mb: 2 }}>
        <Box>
          <Typography variant="h6" sx={{ fontSize: "1.15rem" }}>{title}</Typography>
          {subtitle && <Typography variant="body2" color="text.secondary">{subtitle}</Typography>}
        </Box>
        {action}
      </Stack>
      <Box sx={{ flex: 1, minHeight: 0 }}>{children}</Box>
    </Card>
  );
}
