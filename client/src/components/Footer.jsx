import { Link, Typography } from "@mui/material";

const Footer = () => (
  <Typography component="footer" textAlign="center" p="1rem 6% 2rem">
    Made by{" "}
    <Link href="https://mukesh-sharma.vercel.app/" color="inherit">
      Mukesh Sharma
    </Link>
  </Typography>
);

export default Footer;
