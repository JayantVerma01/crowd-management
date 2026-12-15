"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AppBar, Avatar, Badge, Box, Button, Chip, Divider, Drawer, IconButton, List, ListItemButton,
  ListItemIcon, ListItemText, Menu, MenuItem, Popover, Select, Stack, Toolbar, Typography,
} from "@mui/material";
import GroupsOutlined from "@mui/icons-material/GroupsOutlined";
import SpaceDashboardOutlined from "@mui/icons-material/SpaceDashboardOutlined";
import BadgeOutlined from "@mui/icons-material/BadgeOutlined";
import NotificationsNoneRounded from "@mui/icons-material/NotificationsNoneRounded";
import MenuRounded from "@mui/icons-material/MenuRounded";
import LogoutRounded from "@mui/icons-material/LogoutRounded";
import PlaceOutlined from "@mui/icons-material/PlaceOutlined";
import { useAuth } from "@/lib/auth";
import { useSite } from "@/lib/site";
import { useLive } from "@/lib/live";
import { palette } from "@/theme/theme";
import AlertItem from "./AlertItem";

const NAV = [
  { href: "/dashboard", label: "Overview", icon: SpaceDashboardOutlined },
  { href: "/entries", label: "Crowd Entries", icon: BadgeOutlined },
];
const W = 244;

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  return (
    <Box sx={{ height: "100%", bgcolor: palette.pine, color: "#FBF6EA", display: "flex", flexDirection: "column", p: 2 }}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", px: 1, py: 1.5, mb: 2 }}>
        <Box sx={{ width: 36, height: 36, borderRadius: 2, bgcolor: palette.clay, display: "grid", placeItems: "center" }}>
          <GroupsOutlined sx={{ color: "#fff", fontSize: 22 }} />
        </Box>
        <Box>
          <Typography variant="subtitle1" sx={{ fontFamily: "var(--font-display)", fontWeight: 600, lineHeight: 1.1 }}>
            Kloudspot
          </Typography>
          <Typography variant="caption" sx={{ opacity: 0.6 }}>Crowd Management</Typography>
        </Box>
      </Stack>
      <Typography variant="overline" sx={{ px: 1.5, opacity: 0.5 }}>Workspace</Typography>
      <List sx={{ mt: 0.5 }}>
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = path.startsWith(href);
          return (
            <ListItemButton
              key={href} component={Link} href={href} onClick={onNavigate} selected={active}
              sx={{
                borderRadius: 2, mb: 0.5, color: "inherit",
                "&.Mui-selected, &.Mui-selected:hover": { bgcolor: "rgba(251,246,234,.12)" },
                "&:hover": { bgcolor: "rgba(251,246,234,.07)" },
                ...(active && { boxShadow: `inset 3px 0 0 ${palette.clay}` }),
              }}
            >
              <ListItemIcon sx={{ minWidth: 38, color: active ? "#F2B8A3" : "inherit", opacity: active ? 1 : 0.7 }}>
                <Icon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary={label} slotProps={{ primary: { sx: { fontWeight: active ? 600 : 500, fontSize: 14.5 } } }} />
            </ListItemButton>
          );
        })}
      </List>
    </Box>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const { sites, site, select } = useSite();
  const { status, alerts, unread, markRead } = useLive();
  const [drawer, setDrawer] = useState(false);
  const [userEl, setUserEl] = useState<HTMLElement | null>(null);
  const [bellEl, setBellEl] = useState<HTMLElement | null>(null);

  const siteAlerts = alerts.filter((a) => a.siteId === site?.siteId).slice(0, 8);
  const initials = (user.name || user.email || "U").split(/[\s@]/).filter(Boolean).slice(0, 2).map((s) => s[0]!.toUpperCase()).join("");
  const dot = status === "live" ? palette.clay : status === "connecting" ? palette.ochre : palette.muted;

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <Box component="nav" sx={{ width: { md: W }, flexShrink: { md: 0 } }}>
        <Drawer variant="temporary" open={drawer} onClose={() => setDrawer(false)} sx={{ display: { md: "none" }, "& .MuiDrawer-paper": { width: W, border: 0 } }}>
          <Sidebar onNavigate={() => setDrawer(false)} />
        </Drawer>
        <Drawer variant="permanent" open sx={{ display: { xs: "none", md: "block" }, "& .MuiDrawer-paper": { width: W, border: 0 } }}>
          <Sidebar />
        </Drawer>
      </Box>

      <Box sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <AppBar position="sticky" elevation={0} color="transparent" sx={{ bgcolor: "rgba(243,238,228,.88)", backdropFilter: "blur(10px)", borderBottom: `1px solid ${palette.line}` }}>
          <Toolbar sx={{ gap: 1.5 }}>
            <IconButton aria-label="Open menu" onClick={() => setDrawer(true)} sx={{ display: { md: "none" } }}><MenuRounded /></IconButton>
            <PlaceOutlined sx={{ color: palette.muted, display: { xs: "none", sm: "block" } }} />
            <Select
              size="small" value={site?.siteId ?? ""} onChange={(e) => select(e.target.value)} displayEmpty
              sx={{ minWidth: { xs: 0, sm: 250 }, maxWidth: { xs: 170, sm: 360 }, bgcolor: palette.surface, fontWeight: 600 }}
              inputProps={{ "aria-label": "Select venue" }}
            >
              {sites.map((s) => (
                <MenuItem key={s.siteId} value={s.siteId}>
                  {s.name} <Typography component="span" variant="caption" color="text.secondary" sx={{ ml: 1 }}>{s.city}</Typography>
                </MenuItem>
              ))}
            </Select>
            <Box sx={{ flex: 1 }} />
            <Chip
              size="small" variant="outlined"
              label={status === "live" ? "Live" : status === "connecting" ? "Connecting" : "Offline"}
              icon={<Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: dot, ml: "8px !important", animation: status === "live" ? "pulse-ring 1.8s infinite" : undefined }} />}
              sx={{ bgcolor: palette.surface, display: { xs: "none", sm: "inline-flex" } }}
            />
            <IconButton aria-label="Recent alerts" onClick={(e) => { setBellEl(e.currentTarget); markRead(); }}>
              <Badge color="secondary" badgeContent={unread > 99 ? "99+" : unread} max={999} invisible={!unread}>
                <NotificationsNoneRounded />
              </Badge>
            </IconButton>
            <Button onClick={(e) => setUserEl(e.currentTarget)} sx={{ color: "text.primary", px: 1 }} aria-label="Account menu">
              <Avatar sx={{ width: 32, height: 32, bgcolor: palette.clay, fontSize: 13, fontWeight: 700 }}>{initials}</Avatar>
              <Typography variant="body2" sx={{ ml: 1, display: { xs: "none", sm: "block" }, fontWeight: 600 }}>{user.name || user.email}</Typography>
            </Button>
          </Toolbar>
        </AppBar>

        <Menu anchorEl={userEl} open={!!userEl} onClose={() => setUserEl(null)}>
          <Box sx={{ px: 2, py: 1 }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>{user.name}</Typography>
            <Typography variant="caption" color="text.secondary">{user.email}</Typography>
          </Box>
          <Divider />
          <MenuItem onClick={() => logout()}><ListItemIcon><LogoutRounded fontSize="small" /></ListItemIcon>Sign out</MenuItem>
        </Menu>

        <Popover
          anchorEl={bellEl} open={!!bellEl} onClose={() => setBellEl(null)}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }} transformOrigin={{ vertical: "top", horizontal: "right" }}
          slotProps={{ paper: { sx: { width: 360, maxWidth: "92vw", p: 2, mt: 1, border: `1px solid ${palette.line}` } } }}
        >
          <Typography variant="subtitle2" sx={{ mb: 0.5 }}>Latest at {site?.name}</Typography>
          {siteAlerts.length === 0 && <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>No movement yet. New alerts show up here as they happen.</Typography>}
          {siteAlerts.map((a) => <AlertItem key={a.eventId} a={a} tz={site?.timezone ?? "UTC"} />)}
        </Popover>

        <Box component="main" sx={{ p: { xs: 2, md: 4 }, maxWidth: 1480, width: "100%", mx: "auto" }}>{children}</Box>
      </Box>
    </Box>
  );
}
