import { Box, Typography, useMediaQuery } from "@mui/material";
import { useSelector } from "react-redux";
import { useFetch } from "api";
import Panel from "components/Panel";
import Status from "components/Status";
import Suggestions from "components/Suggestions";
import UserList from "components/UserList";

const FriendsPage = () => {
  const userId = useSelector((state) => state.user._id);
  const isWide = useMediaQuery("(min-width:1100px)");
  const requests = useFetch("/friends/requests");
  const friends = useFetch(`/users/${userId}/friends`);

  const answer = (user, relationship) => {
    requests.setData((old) => old.filter(({ _id }) => _id !== user._id));
    if (relationship === "friends") {
      friends.setData((old) => [...(old ?? []), { ...user, relationship }]);
    }
  };

  return (
    <Box display="grid" gap={2}>
      {requests.data?.length > 0 && (
        <Panel component="section">
          <Typography variant="h2" mb={2}>
            Friend requests
          </Typography>
          <UserList users={requests.data} onChange={answer} />
        </Panel>
      )}
      <Panel component="section">
        <Typography variant="h1" mb={2}>
          Friends
        </Typography>
        {friends.data?.length ? (
          <UserList users={friends.data} />
        ) : (
          <Status error={friends.error} isLoading={!friends.data}>
            You have no friends here yet. Search for people you know.
          </Status>
        )}
      </Panel>
      {/* Wide screens always show the suggestions beside the page. */}
      {!isWide && <Suggestions />}
    </Box>
  );
};

export default FriendsPage;
