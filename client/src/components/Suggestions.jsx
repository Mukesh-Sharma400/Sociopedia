import { Box, Typography } from "@mui/material";
import { useFetch } from "api";
import { plural } from "format";
import FriendButton from "./FriendButton";
import Panel from "./Panel";
import UserRow from "./UserRow";

const Suggestions = () => {
  const { data: users } = useFetch("/users/suggestions");
  if (!users?.length) return null;

  return (
    <Panel component="section">
      <Typography variant="h2" mb={2}>
        People you may know
      </Typography>
      <Box display="grid" gap={2}>
        {users.map((user) => (
          <UserRow
            key={user._id}
            user={user}
            subtitle={
              user.mutualFriends
                ? plural(user.mutualFriends, "mutual friend")
                : user.occupation
            }
          >
            <FriendButton user={user} />
          </UserRow>
        ))}
      </Box>
    </Panel>
  );
};

export default Suggestions;
