import { Box, CircularProgress, Typography } from "@mui/material";
import ErrorText from "./ErrorText";

/* What a list shows instead of items: an error, a spinner or an empty message */
const Status = ({ error, isLoading, children }) => {
  if (error) return <ErrorText py={2}>{error}</ErrorText>;
  if (isLoading) {
    return (
      <Box display="grid" justifyContent="center" py={4}>
        <CircularProgress size={28} aria-label="Loading" />
      </Box>
    );
  }
  return children ? (
    <Typography color="text.secondary" py={2}>
      {children}
    </Typography>
  ) : null;
};

export default Status;
