"use client";
import { useMemo } from "react";
import { Alert, Box, Button, LinearProgress, Skeleton, Stack, Typography } from "@mui/material";
import PeopleAltOutlined from "@mui/icons-material/PeopleAltOutlined";
import DirectionsWalkRounded from "@mui/icons-material/DirectionsWalkRounded";
import TimerOutlined from "@mui/icons-material/TimerOutlined";
import {
  Area, AreaChart, CartesianGrid, Cell, ComposedChart, Legend, Line, Pie, PieChart, ReferenceDot,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { useSite } from "@/lib/site";
import { useLive } from "@/lib/live";
import { useDashboard } from "@/lib/useDashboard";
import { dayjs, fmtDwell, fmtNumber, pctDelta } from "@/lib/format";
import { palette } from "@/theme/theme";
import StatCard from "@/components/StatCard";
import ChartCard from "@/components/ChartCard";
import ChartTooltip from "@/components/ChartTooltip";
import AlertItem from "@/components/AlertItem";

const axis = { fontSize: 12, fill: palette.muted };
const STEP = 30; // minutes; resolution used to align today with yesterday

export default function DashboardPage() {
  const { site, loading: siteLoading, error: siteError, reload } = useSite();
  const { bySite, alerts } = useLive();
  const { data, loading, error, retry } = useDashboard(site);
  const tz = site?.timezone ?? "UTC";
  const live = site ? bySite[site.siteId] : undefined;

  const hhmm = (min: number) => dayjs(data?.dayStart ?? 0).tz(tz).add(min, "minute").format("HH:mm");
  const nowMin = data ? Math.round(((live?.ts ?? data.fetchedAt) - data.dayStart) / 60000) : 0;

  // Entries received over the socket after the last fetch keep footfall current without polling.
  const siteAlerts = useMemo(() => alerts.filter((a) => a.siteId === site?.siteId), [alerts, site]);
  const liveEntries = useMemo(
    () => (data ? siteAlerts.filter((a) => a.direction === "entry" && a.ts > data.fetchedAt).length : 0),
    [siteAlerts, data],
  );
  const footfall = data?.footfall ? data.footfall.footfall + liveEntries : undefined;

  const occSeries = useMemo(() => {
    if (!data?.occupancy) return [];
    const map = new Map<number, { min: number; today?: number; yesterday?: number }>();
    for (const b of data.occupancy.buckets) {
      const isToday = b.utc >= data.dayStart;
      const off = (b.utc - (isToday ? data.dayStart : data.yesterdayStart)) / 60000;
      const min = Math.round(off / STEP) * STEP;
      const row = map.get(min) ?? { min };
      row[isToday ? "today" : "yesterday"] = Math.round(b.avg);
      map.set(min, row);
    }
    return [...map.values()].filter((r) => r.min >= 0 && r.min <= 1440).sort((a, b) => a.min - b.min);
  }, [data]);

  const demoSeries = useMemo(
    () =>
      (data?.demographics?.buckets ?? []).map((b) => ({
        min: Math.round((b.utc - data!.dayStart) / 60000), male: b.male, female: b.female,
      })),
    [data],
  );

  // Zoom the time axis to where data exists (venues rarely have a full 24h of history) with a sensible minimum span.
  const [xMin, xMax, xTicks] = useMemo(() => {
    const active = [...occSeries.filter((r) => (r.today ?? 0) > 0 || (r.yesterday ?? 0) > 0).map((r) => r.min), ...demoSeries.filter((r) => r.male + r.female > 0).map((r) => r.min)];
    const lo = Math.max(0, Math.floor(Math.min(...(active.length ? active : [0])) / 60) * 60 - 60);
    let hi = Math.min(1440, Math.ceil((nowMin + 30) / 60) * 60);
    if (hi - lo < 360) hi = Math.min(1440, lo + 360);
    const stepMin = hi - lo <= 360 ? 60 : hi - lo <= 720 ? 120 : 240;
    const ticks: number[] = [];
    for (let t = lo; t <= hi; t += stepMin) ticks.push(t);
    return [lo, hi, ticks] as const;
  }, [occSeries, demoSeries, nowMin]);

  const hasYesterday = occSeries.some((r) => (r.yesterday ?? 0) > 0);
  const lastBucket = [...occSeries].reverse().find((r) => r.today != null)?.today;
  const liveOcc = live?.siteOccupancy ?? lastBucket;
  const yesterdaySameHour = useMemo(() => {
    const target = Math.round(nowMin / STEP) * STEP;
    return occSeries.find((r) => r.min === target)?.yesterday;
  }, [occSeries, nowMin]);

  const gender = live?.genderCount ?? (() => {
    const last = [...(data?.demographics?.buckets ?? [])].reverse().find((b) => b.male + b.female > 0);
    return last ? { male: last.male, female: last.female } : undefined;
  })();
  const genderTotal = gender ? gender.male + gender.female : 0;

  const zones = useMemo(
    () => (site?.zones ?? []).map((z) => ({ ...z, count: live?.zones[z.zoneId] })),
    [site, live],
  );
  const zoneMax = Math.max(1, ...zones.map((z) => z.count ?? 0));

  const hour = dayjs().tz(tz).hour();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  if (siteError)
    return <Alert severity="error" action={<Button color="inherit" onClick={reload}>Retry</Button>}>Couldn&apos;t load your venues: {siteError}</Alert>;
  if (siteLoading || !site) return <Skeleton variant="rounded" height={320} />;

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="overline" color="secondary">{site.city}, {site.country} · {dayjs().tz(tz).format("ddd, D MMM · h:mm A")}</Typography>
        <Typography variant="h4" sx={{ fontSize: { xs: "1.7rem", md: "2.1rem" } }}>{greeting}. Here&apos;s {site.name} today.</Typography>
      </Box>

      {loading && <LinearProgress color="secondary" sx={{ borderRadius: 2 }} />}
      {error && (
        <Alert severity="warning" action={<Button color="inherit" onClick={retry}>Retry</Button>}>
          Some numbers couldn&apos;t be loaded ({error}).
        </Alert>
      )}

      <Box sx={{ display: "grid", gap: 3, gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" } }}>
        <StatCard
          title="Live occupancy" accent={palette.clay} live icon={<PeopleAltOutlined />}
          loading={loading && liveOcc == null} value={liveOcc != null ? fmtNumber(liveOcc) : undefined} unit="people"
          delta={liveOcc != null ? pctDelta(liveOcc, yesterdaySameHour) : null} deltaLabel="vs same time yesterday"
        />
        <StatCard
          title="Today's footfall" accent={palette.teal} icon={<DirectionsWalkRounded />}
          loading={loading} value={footfall != null ? fmtNumber(footfall) : undefined} unit="entries"
          delta={pctDelta(data?.footfall?.footfall, data?.footfallPrev?.footfall)} deltaLabel="vs yesterday so far"
        />
        <StatCard
          title="Average dwell time" accent={palette.ochre} icon={<TimerOutlined />}
          loading={loading} value={data?.dwell ? fmtDwell(data.dwell.avgDwellMinutes) : undefined}
          delta={pctDelta(data?.dwell?.avgDwellMinutes, data?.dwellPrev?.avgDwellMinutes)} deltaLabel="vs yesterday so far"
        />
      </Box>

      <Box sx={{ display: "grid", gap: 3, gridTemplateColumns: { xs: "1fr", lg: "2fr 1fr" } }}>
        <ChartCard title="Occupancy through the day" subtitle={hasYesterday ? "Average people inside, per hour. Dashed line is yesterday." : "Average people inside, per hour"}>
          <Box sx={{ height: 320 }}>
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={occSeries} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="occFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={palette.clay} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={palette.clay} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={palette.line} strokeDasharray="3 5" vertical={false} />
                <XAxis dataKey="min" type="number" domain={[xMin, xMax]} ticks={xTicks} allowDataOverflow tickFormatter={(m) => (m >= 1440 ? "24:00" : hhmm(m))} tick={axis} axisLine={false} tickLine={false} />
                <YAxis tick={axis} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip content={({ active, payload, label }) => <ChartTooltip active={active} payload={payload} title={hhmm(Number(label))} />} />
                {hasYesterday && <Line type="monotone" dataKey="yesterday" isAnimationActive={false} name="Yesterday" stroke={palette.muted} strokeDasharray="5 5" strokeWidth={1.75} dot={false} connectNulls />}
                <Area type="monotone" dataKey="today" isAnimationActive={false} name="Today" stroke={palette.clay} strokeWidth={2.5} fill="url(#occFill)" dot={false} connectNulls />
                {liveOcc != null && <ReferenceDot x={nowMin} y={liveOcc} r={6} fill={palette.clay} stroke="#fff" strokeWidth={2} ifOverflow="extendDomain" />}
              </ComposedChart>
            </ResponsiveContainer>
          </Box>
        </ChartCard>

        <ChartCard title="Live activity" subtitle="Entries, exits and zone moves as they happen">
          <Box sx={{ maxHeight: 320, overflowY: "auto", pr: 0.5 }} aria-live="polite">
            {siteAlerts.length === 0 ? (
              <Typography color="text.secondary" variant="body2" sx={{ py: 6, textAlign: "center" }}>
                Waiting for movement at {site.name}…
              </Typography>
            ) : (
              siteAlerts.slice(0, 30).map((a, i) => (
                <Box key={a.eventId} sx={{ borderTop: i ? `1px solid ${palette.line}` : 0 }}>
                  <AlertItem a={a} tz={tz} fresh={i === 0} />
                </Box>
              ))
            )}
          </Box>
        </ChartCard>
      </Box>

      <Box sx={{ display: "grid", gap: 3, gridTemplateColumns: { xs: "1fr", lg: "5fr 3fr 4fr" } }}>
        <ChartCard title="Demographics over time" subtitle="Male vs female visitors per hour">
          <Box sx={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={demoSeries} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid stroke={palette.line} strokeDasharray="3 5" vertical={false} />
                <XAxis dataKey="min" type="number" domain={[xMin, xMax]} ticks={xTicks} allowDataOverflow tickFormatter={(m) => (m >= 1440 ? "24:00" : hhmm(m))} tick={axis} axisLine={false} tickLine={false} />
                <YAxis tick={axis} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip content={({ active, payload, label }) => <ChartTooltip active={active} payload={payload} title={hhmm(Number(label))} />} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                <Area type="monotone" dataKey="male" isAnimationActive={false} name="Male" stroke={palette.male} fill={palette.male} fillOpacity={0.18} strokeWidth={2.25} />
                <Area type="monotone" dataKey="female" isAnimationActive={false} name="Female" stroke={palette.female} fill={palette.female} fillOpacity={0.18} strokeWidth={2.25} />
              </AreaChart>
            </ResponsiveContainer>
          </Box>
        </ChartCard>

        <ChartCard title="Inside right now" subtitle="Gender split">
          <Box sx={{ height: 260, position: "relative" }}>
            {gender && genderTotal > 0 ? (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={[{ name: "Male", value: gender.male }, { name: "Female", value: gender.female }]} dataKey="value" isAnimationActive={false} innerRadius={62} outerRadius={92} paddingAngle={3} stroke="none" cornerRadius={6}>
                      <Cell fill={palette.male} /><Cell fill={palette.female} />
                    </Pie>
                    <Tooltip content={({ active, payload }) => <ChartTooltip active={active} payload={payload?.map((p) => ({ ...p, color: p.payload?.name === "Male" ? palette.male : palette.female }))} title="Inside now" />} />
                  </PieChart>
                </ResponsiveContainer>
                <Box sx={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", pointerEvents: "none" }}>
                  <Box sx={{ textAlign: "center" }}>
                    <Typography sx={{ fontFamily: "var(--font-display)", fontSize: "1.9rem", fontWeight: 600, lineHeight: 1 }}>{genderTotal}</Typography>
                    <Typography variant="caption" color="text.secondary">people</Typography>
                  </Box>
                </Box>
              </>
            ) : <Skeleton variant="circular" width={180} height={180} sx={{ mx: "auto", mt: 3 }} />}
          </Box>
          {gender && genderTotal > 0 && (
            <Stack direction="row" spacing={3} sx={{ justifyContent: "center" }}>
              {([["Male", gender.male, palette.male], ["Female", gender.female, palette.female]] as const).map(([n, v, c]) => (
                <Stack key={n} direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                  <Box sx={{ width: 9, height: 9, borderRadius: "50%", bgcolor: c }} />
                  <Typography variant="body2">{n} <b>{Math.round((v / genderTotal) * 100)}%</b></Typography>
                </Stack>
              ))}
            </Stack>
          )}
        </ChartCard>

        <ChartCard title="Zones right now" subtitle="People currently in each zone">
          <Stack spacing={2.25} sx={{ pt: 0.5 }}>
            {zones.map((z) => {
              const c = { high: palette.brick, medium: palette.ochre, low: palette.sage }[z.securityLevel];
              return (
                <Box key={z.zoneId}>
                  <Stack direction="row" sx={{ justifyContent: "space-between", mb: 0.75 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{z.name.replace(site.name, "").trim() || z.name}</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>{z.count ?? "—"}</Typography>
                  </Stack>
                  <Box sx={{ height: 8, borderRadius: 4, bgcolor: palette.sunken, overflow: "hidden" }}>
                    <Box sx={{ height: "100%", width: `${((z.count ?? 0) / zoneMax) * 100}%`, bgcolor: c, borderRadius: 4, transition: "width .5s ease" }} />
                  </Box>
                </Box>
              );
            })}
          </Stack>
        </ChartCard>
      </Box>
    </Stack>
  );
}
