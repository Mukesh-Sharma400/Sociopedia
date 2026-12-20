import { Box } from "@mui/material";
import { assetUrl } from "api";

const UserImage = ({ image, size = "60px" }) => {
  return (
    <Box width={size} height={size}>
      <img
        style={{ objectFit: "cover", borderRadius: "50%" }}
        width={size}
        height={size}
        alt="user"
        src={assetUrl(image || "user1.png")}
      />
    </Box>
  );
};

export default UserImage;
