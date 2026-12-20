import { Paper } from "@mui/material";

const Panel = ({ sx, ...props }) => (
  <Paper
    variant="outlined"
    sx={{ p: { xs: 2, sm: 2.5 }, borderRadius: "16px", ...sx }}
    {...props}
  />
);

export default Panel;
