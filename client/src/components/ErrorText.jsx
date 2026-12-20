import { Typography } from "@mui/material";

const ErrorText = ({ children, ...props }) =>
  children ? (
    <Typography role="alert" color="error" {...props}>
      {children}
    </Typography>
  ) : null;

export default ErrorText;
