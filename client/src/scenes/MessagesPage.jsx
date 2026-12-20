import { Box, ButtonBase, Typography } from "@mui/material";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { useFetch } from "api";
import Avatar from "components/Avatar";
import Panel from "components/Panel";
import Status from "components/Status";
import { fullName, timeAgo } from "format";

const MessagesPage = () => {
  const userId = useSelector((state) => state.user._id);
  const { data: conversations, error } = useFetch("/messages");

  return (
    <Panel>
      <Typography variant="h1" mb={1.5}>
        Messages
      </Typography>
      {conversations?.map(({ user, last, unread }) => (
        <ButtonBase
          key={user._id}
          component={Link}
          to={`/messages/${user._id}`}
          sx={{
            width: "100%",
            justifyContent: "flex-start",
            textAlign: "left",
            gap: 1.5,
            p: 1,
            mb: 0.5,
            borderRadius: 1,
            bgcolor: unread ? "action.selected" : "transparent",
            "&:hover": { bgcolor: "action.hover" },
            "&:focus-visible": { outline: "2px solid" },
          }}
        >
          <Avatar user={user} />
          <Box minWidth={0} flex={1}>
            <Typography fontWeight={600} noWrap>
              {fullName(user)}
            </Typography>
            <Typography
              variant="body2"
              color={unread ? "text.primary" : "text.secondary"}
              noWrap
            >
              {last.from === userId && "You: "}
              {last.text}
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary" flexShrink={0}>
            {timeAgo(last.createdAt)}
          </Typography>
        </ButtonBase>
      ))}
      {!conversations?.length && (
        <Status error={error} isLoading={!conversations}>
          No messages yet. Open a friend's profile to write to them.
        </Status>
      )}
    </Panel>
  );
};

export default MessagesPage;
