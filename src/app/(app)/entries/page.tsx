"use client";
import { useCallback, useEffect, useState } from "react";
import {
  Alert, Box, Button, Card, Chip, IconButton, Skeleton, Stack, Table, TableBody, TableCell,
  TableContainer, TableHead, TablePagination, TableRow, ToggleButton, ToggleButtonGroup, Tooltip, Typography,
} from "@mui/material";
import RefreshRounded from "@mui/icons-material/RefreshRounded";
import { api } from "@/lib/api";
import { useSite } from "@/lib/site";
import { dayBounds, fmtDateTime, fmtDwell, fmtNumber } from "@/lib/format";
import type { EntryExitRes } from "@/lib/types";
import { palette } from "@/theme/theme";
import { severityColor } from "@/components/AlertItem";

type Range = "today" | "24h" | "7d";
const rangeFrom = (r: Range, tz: string, now: number) =>
  r === "today" ? dayBounds(tz) : now - (r === "24h" ? 1 : 7) * 86_400_000;

export default function EntriesPage() {
  const { site, loading: siteLoading } = useSite();
  const [range, setRange] = useState<Range>("today");
  const [page, setPage] = useState(0); // zero-based for MUI; API is one-based
  const [pageSize, setPageSize] = useState(10);
  const [res, setRes] = useState<EntryExitRes | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);
  const siteId = site?.siteId;
  const tz = site?.timezone ?? "UTC";

  useEffect(() => setPage(0), [siteId, range, pageSize]);

  useEffect(() => {
    if (!siteId) return;
    let live = true;
    setLoading(true);
    setError(null);
    const now = Date.now();
    api
      .entryExit({ siteId, fromUtc: rangeFrom(range, tz, now), toUtc: now, pageNumber: page + 1, pageSize })
      .then((r) => live && setRes(r))
      .catch((e) => live && setError(e.message))
      .finally(() => live && setLoading(false));
    return () => { live = false; };
  }, [siteId, tz, range, page, pageSize, nonce]);

  const refresh = useCallback(() => setNonce((n) => n + 1), []);
  if (siteLoading || !site) return <Skeleton variant="rounded" height={360} />;

  return (
    <Stack spacing={3}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ alignItems: { sm: "flex-end" }, justifyContent: "space-between" }}>
        <Box>
          <Typography variant="overline" color="secondary">{site.name}</Typography>
          <Typography variant="h4" sx={{ fontSize: { xs: "1.7rem", md: "2.1rem" } }}>Crowd entries</Typography>
          <Typography color="text.secondary">
            Every visit with entry, exit and time spent.
            {res && <> <b>{fmtNumber(res.totalRecords)}</b> records in this period.</>}
          </Typography>
        </Box>
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <ToggleButtonGroup size="small" exclusive value={range} onChange={(_, v: Range | null) => v && setRange(v)} aria-label="Time range"
            sx={{ bgcolor: palette.surface, "& .Mui-selected": { bgcolor: `${palette.pine} !important`, color: "#FBF6EA !important" } }}>
            <ToggleButton value="today">Today</ToggleButton>
            <ToggleButton value="24h">24 hours</ToggleButton>
            <ToggleButton value="7d">7 days</ToggleButton>
          </ToggleButtonGroup>
          <Tooltip title="Refresh"><IconButton onClick={refresh} aria-label="Refresh entries"><RefreshRounded /></IconButton></Tooltip>
        </Stack>
      </Stack>

      {error && <Alert severity="error" action={<Button color="inherit" onClick={refresh}>Retry</Button>}>{error}</Alert>}

      <Card sx={{ overflow: "hidden" }}>
        <TableContainer sx={{ maxHeight: "calc(100vh - 330px)", minHeight: 300 }}>
          <Table stickyHeader size="medium" aria-label="Visitor entries and exits">
            <TableHead>
              <TableRow>
                <TableCell>Visitor</TableCell>
                <TableCell>Gender</TableCell>
                <TableCell>Zone</TableCell>
                <TableCell>Entry</TableCell>
                <TableCell>Exit</TableCell>
                <TableCell align="right">Dwell time</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading && !res
                ? Array.from({ length: 8 }).map((_, i) => (
                    <TableRow key={i}>{Array.from({ length: 6 }).map((__, j) => <TableCell key={j}><Skeleton /></TableCell>)}</TableRow>
                  ))
                : res?.records.map((r) => (
                    <TableRow key={`${r.personId}-${r.entryUtc}`} hover sx={{ opacity: loading ? 0.5 : 1, transition: "opacity .15s" }}>
                      <TableCell sx={{ fontWeight: 600 }}>{r.personName}</TableCell>
                      <TableCell>
                        {r.gender ? (
                          <Chip size="small" label={r.gender[0].toUpperCase() + r.gender.slice(1)}
                            sx={{ bgcolor: `${r.gender === "male" ? palette.male : palette.female}1f`, color: r.gender === "male" ? palette.male : "#B2552B" }} />
                        ) : "—"}
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                          <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: severityColor[r.severity] }} />
                          <span>{r.zoneName.replace(site.name, "").trim() || r.zoneName}</span>
                        </Stack>
                      </TableCell>
                      <TableCell sx={{ whiteSpace: "nowrap" }}>{fmtDateTime(r.entryUtc, tz)}</TableCell>
                      <TableCell sx={{ whiteSpace: "nowrap" }}>
                        {r.exitUtc ? fmtDateTime(r.exitUtc, tz) : <Chip size="small" label="Still inside" sx={{ bgcolor: "#F4DDD5", color: palette.clayDeep }} />}
                      </TableCell>
                      <TableCell align="right" sx={{ fontVariantNumeric: "tabular-nums", fontWeight: 600 }}>{fmtDwell(r.dwellMinutes)}</TableCell>
                    </TableRow>
                  ))}
              {res && res.records.length === 0 && (
                <TableRow><TableCell colSpan={6} sx={{ py: 8, textAlign: "center", color: "text.secondary" }}>No visits in this period.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div" count={res?.totalRecords ?? 0} page={page} rowsPerPage={pageSize}
          onPageChange={(_, p) => setPage(p)} onRowsPerPageChange={(e) => setPageSize(Number(e.target.value))}
          rowsPerPageOptions={[10, 25, 50]} showFirstButton showLastButton
          sx={{ borderTop: `1px solid ${palette.line}` }}
        />
      </Card>
    </Stack>
  );
}
