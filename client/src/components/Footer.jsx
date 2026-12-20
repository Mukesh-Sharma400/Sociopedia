import { Link, Typography } from "@mui/material";

const Footer = () => (
  <Typography
    component="footer"
    variant="body2"
    color="text.secondary"
    textAlign="center"
    p={2}
  >
    Made by{" "}
    <Link href="https://mukesh-sharma.vercel.app/" color="inherit">
      Mukesh Sharma
    </Link>
  </Typography>
);

export default Footer;
