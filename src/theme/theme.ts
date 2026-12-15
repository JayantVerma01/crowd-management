"use client";
import { createTheme } from "@mui/material/styles";

// A warm, "printed on paper" palette: parchment surfaces, pine ink, clay accents.
export const palette = {
  paper: "#F3EEE4",
  surface: "#FFFCF6",
  sunken: "#EBE4D6",
  line: "#E0D8C6",
  ink: "#222A23",
  muted: "#6C6B5E",
  pine: "#1F3D33",
  pineDeep: "#16302A",
  clay: "#C4542F",
  clayDeep: "#A84322",
  ochre: "#D69E2E",
  teal: "#2E6A6B",
  sage: "#5E8C61",
  brick: "#B3372B",
  male: "#2E6A6B",
  female: "#D9774B",
};

export const theme = createTheme({
  cssVariables: true,
  palette: {
    mode: "light",
    primary: { main: palette.pine, dark: palette.pineDeep, contrastText: "#FBF6EA" },
    secondary: { main: palette.clay, dark: palette.clayDeep, contrastText: "#fff" },
    error: { main: palette.brick },
    warning: { main: palette.ochre },
    success: { main: palette.sage },
    background: { default: palette.paper, paper: palette.surface },
    text: { primary: palette.ink, secondary: palette.muted },
    divider: palette.line,
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: "var(--font-body), system-ui, sans-serif",
    h1: { fontFamily: "var(--font-display), Georgia, serif", fontWeight: 600, letterSpacing: "-0.02em" },
    h2: { fontFamily: "var(--font-display), Georgia, serif", fontWeight: 600, letterSpacing: "-0.02em" },
    h3: { fontFamily: "var(--font-display), Georgia, serif", fontWeight: 600, letterSpacing: "-0.01em" },
    h4: { fontFamily: "var(--font-display), Georgia, serif", fontWeight: 600, letterSpacing: "-0.01em" },
    h5: { fontFamily: "var(--font-display), Georgia, serif", fontWeight: 600 },
    h6: { fontFamily: "var(--font-display), Georgia, serif", fontWeight: 600 },
    overline: { fontWeight: 600, letterSpacing: "0.12em", fontSize: "0.68rem" },
    button: { textTransform: "none", fontWeight: 600 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundColor: palette.paper },
        "::selection": { background: palette.clay, color: "#fff" },
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { border: `1px solid ${palette.line}`, borderRadius: 16, backgroundImage: "none" },
      },
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: 10, paddingInline: 18 } },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: "#FFFEFA",
          "& fieldset": { borderColor: palette.line },
          "&:hover fieldset": { borderColor: "#BFB59C" },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontWeight: 600,
          fontSize: "0.72rem",
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: palette.muted,
          backgroundColor: palette.sunken,
          borderBottom: `1px solid ${palette.line}`,
        },
        root: { borderBottom: `1px solid ${palette.line}` },
      },
    },
    MuiChip: { styleOverrides: { root: { fontWeight: 600 } } },
  },
});
