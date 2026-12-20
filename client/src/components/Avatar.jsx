import { Avatar as MuiAvatar } from "@mui/material";
import { assetUrl } from "api";

/* A user's picture, or their initials if they have none */
const Avatar = ({ user, size = 44 }) => (
  <MuiAvatar
    alt=""
    src={user.picturePath ? assetUrl(user.picturePath) : undefined}
    sx={{
      width: size,
      height: size,
      fontSize: size * 0.38,
      fontWeight: 600,
      bgcolor: "primary.main",
      color: "primary.contrastText",
    }}
  >
    {user.firstName[0]}
    {user.lastName[0]}
  </MuiAvatar>
);

export default Avatar;
