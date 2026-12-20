import { Box, Link, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { fullName } from "format";
import Avatar from "./Avatar";

/* A user's picture and name, linked to their profile, with room for a button */
const UserRow = ({ user, subtitle = user.occupation, size, children }) => (
  <Box display="flex" alignItems="center" gap={1.5} flexWrap="wrap">
    <Avatar user={user} size={size} />
    <Box flex="1 1 6rem" minWidth={0}>
      <Link
        component={RouterLink}
        to={`/profile/${user._id}`}
        color="text.primary"
        underline="hover"
        fontWeight={600}
        sx={{ overflowWrap: "anywhere" }}
      >
        {fullName(user)}
      </Link>
      {subtitle && (
        <Typography variant="body2" color="text.secondary">
          {subtitle}
        </Typography>
      )}
    </Box>
    {children}
  </Box>
);

export default UserRow;
