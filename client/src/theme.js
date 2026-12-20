const heading = {
  fontFamily: '"Bricolage Grotesque", "Figtree", sans-serif',
  fontWeight: 700,
  letterSpacing: "-0.01em",
};

const palettes = {
  light: {
    primary: { main: "#B4235A", contrastText: "#FFFFFF" },
    error: { main: "#B3261E" },
    background: { default: "#F3F0F5", paper: "#FFFFFF" },
    text: { primary: "#231A2B", secondary: "#6A5F74" },
    divider: "#E3DCE8",
  },
  dark: {
    primary: { main: "#F27BA5", contrastText: "#2B0A19" },
    error: { main: "#FF9A8F" },
    background: { default: "#17121C", paper: "#211A28" },
    text: { primary: "#F2ECF6", secondary: "#B0A4BB" },
    divider: "#382E42",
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
