const heading = {
  fontFamily: '"Bricolage Grotesque", "Figtree", sans-serif',
  fontWeight: 700,
  letterSpacing: "-0.01em",
};

const palettes = {
  light: {
    primary: { main: "#1957D2", contrastText: "#FFFFFF" },
    error: { main: "#B3261E" },
    background: { default: "#EFF3F9", paper: "#FFFFFF" },
    text: { primary: "#172033", secondary: "#5A667D" },
    divider: "#DAE2EE",
  },
  dark: {
    primary: { main: "#85B3FF", contrastText: "#0A1B3A" },
    error: { main: "#FF9A8F" },
    background: { default: "#10151E", paper: "#19202C" },
    text: { primary: "#E9EFF8", secondary: "#A1AEC3" },
    divider: "#2C3748",
  },
};

export const themeSettings = (mode) => ({
  palette: { mode, ...palettes[mode] },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: '"Figtree", sans-serif',
    h1: { ...heading, fontSize: "1.75rem", lineHeight: 1.2 },
    h2: { ...heading, fontSize: "1.125rem", lineHeight: 1.3 },
    body1: { fontSize: "1rem", lineHeight: 1.55 },
    body2: { fontSize: "0.875rem" },
    button: { textTransform: "none", fontWeight: 600, fontSize: "0.9375rem" },
  },
  components: {
    MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: 999, flexShrink: 0 } },
    },
  },
});
