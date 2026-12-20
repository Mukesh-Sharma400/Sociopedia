import { Box, IconButton, Typography } from "@mui/material";
import { ChatBubbleOutlineOutlined } from "@mui/icons-material";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { useFetch } from "api";
import { fullName } from "format";
import Panel from "./Panel";
import UserRow from "./UserRow";

/* A few friends, each with a button to write to them */
const FriendShortcuts = () => {
  const userId = useSelector((state) => state.user._id);
  const { data: friends } = useFetch(`/users/${userId}/friends`);
  if (!friends?.length) return null;

  return (
    <Panel component="section">
      <Typography variant="h2" mb={2}>
        Message a friend
      </Typography>
      <Box display="grid" gap={1.5}>
        {friends.slice(0, 5).map((friend) => (
          <UserRow key={friend._id} user={friend} size={36}>
            <IconButton
              component={Link}
              to={`/messages/${friend._id}`}
              color="primary"
              aria-label={`Message ${fullName(friend)}`}
            >
              <ChatBubbleOutlineOutlined fontSize="small" />
            </IconButton>
          </UserRow>
        ))}
      </Box>
    </Panel>
  );
};

export default FriendShortcuts;
