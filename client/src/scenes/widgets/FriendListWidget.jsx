import { Box, Typography, useTheme } from "@mui/material";
import Friend from "components/Friend";
import WidgetWrapper from "components/WidgetWrapper";
import ErrorText from "components/ErrorText";
import { useApi } from "api";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setFriends } from "state";

const FriendListWidget = ({ userId }) => {
  const dispatch = useDispatch();
  const { palette } = useTheme();
  const api = useApi();
  const isOwnList = useSelector((state) => state.user._id === userId);
  const ownFriends = useSelector((state) => state.user.friends);
  // Another user's friends stay out of the store, which holds only our own.
  const [otherFriends, setOtherFriends] = useState([]);
  const [error, setError] = useState("");
  const friends = isOwnList ? ownFriends : otherFriends;

  useEffect(() => {
    let isCurrent = true;
    setError("");
    api(`/users/${userId}/friends`)
      .then((data) => {
        if (!isCurrent) return;
        if (isOwnList) dispatch(setFriends({ friends: data }));
        else setOtherFriends(data);
      })
      .catch((err) => isCurrent && setError(err.message));
    return () => {
      isCurrent = false;
    };
  }, [api, dispatch, isOwnList, userId]);

  return (
    <WidgetWrapper position="sticky" sx={{ top: 0 }}>
      <Typography
        color={palette.neutral.dark}
        variant="h5"
        fontWeight="500"
        sx={{ mb: "1.5rem" }}
      >
        Friend List
      </Typography>
      <ErrorText>{error}</ErrorText>
      <Box display="flex" flexDirection="column" gap="1.5rem">
        {friends
          .filter((friend) => friend._id)
          .map((friend) => (
            <Friend
              key={friend._id}
              friendId={friend._id}
              name={`${friend.firstName} ${friend.lastName}`}
              subtitle={friend.occupation}
              userPicturePath={friend.picturePath}
            />
          ))}
      </Box>
    </WidgetWrapper>
  );
};

export default FriendListWidget;
