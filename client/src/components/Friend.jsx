import { PersonAddOutlined, PersonRemoveOutlined } from "@mui/icons-material";
import { Box, IconButton, Typography, useTheme } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { setFriends } from "state";
import { useApi } from "api";
import { useState } from "react";
import ErrorText from "./ErrorText";
import FlexBetween from "./FlexBetween";
import UserImage from "./UserImage";

const Friend = ({ friendId, name, subtitle, userPicturePath }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { _id } = useSelector((state) => state.user);
  const api = useApi();
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const friends = useSelector((state) => state.user.friends);

  const { palette } = useTheme();
  const primaryLight = palette.primary.light;
  const primaryDark = palette.primary.dark;
  const main = palette.neutral.main;
  const medium = palette.neutral.medium;

  // Right after login the list holds ids. They become users once it is loaded.
  const isFriend = friends.some(
    (friend) => (friend._id || friend) === friendId
  );

  const patchFriend = async () => {
    setIsSaving(true);
    setError("");
    try {
      const data = await api(`/users/${_id}/${friendId}`, { method: "PATCH" });
      dispatch(setFriends({ friends: data }));
    } catch (err) {
      setError(err.message);
    }
    setIsSaving(false);
  };

  return (
    <FlexBetween>
      <FlexBetween gap="1rem">
        <UserImage image={userPicturePath} size="55px" />
        <Box onClick={() => navigate(`/profile/${friendId}`)}>
          <Typography
            color={main}
            variant="h5"
            fontWeight="500"
            sx={{
              "&:hover": {
                color: palette.primary.light,
                cursor: "pointer",
              },
            }}
          >
            {name}
          </Typography>
          <Typography color={medium} fontSize="0.75rem">
            {subtitle}
          </Typography>
          <ErrorText fontSize="0.75rem">{error}</ErrorText>
        </Box>
      </FlexBetween>
      {friendId !== _id && (
        <IconButton
          aria-label={isFriend ? `Remove ${name}` : `Add ${name} as a friend`}
          disabled={isSaving}
          onClick={patchFriend}
          sx={{ backgroundColor: primaryLight, p: "0.6rem" }}
        >
          {isFriend ? (
            <PersonRemoveOutlined sx={{ color: primaryDark }} />
          ) : (
            <PersonAddOutlined sx={{ color: primaryDark }} />
          )}
        </IconButton>
      )}
    </FlexBetween>
  );
};

export default Friend;
