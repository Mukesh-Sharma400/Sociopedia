import { Box } from "@mui/material";
import FriendButton from "./FriendButton";
import UserRow from "./UserRow";

const UserList = ({ users, onChange }) => (
  <Box display="grid" gap={2}>
    {users.map((user) => (
      <UserRow key={user._id} user={user}>
        <FriendButton
          user={user}
          onChange={(relationship) => onChange?.(user, relationship)}
        />
      </UserRow>
    ))}
  </Box>
);

export default UserList;
