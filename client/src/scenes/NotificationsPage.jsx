import { useEffect } from "react";
import { Box, ButtonBase, Typography } from "@mui/material";
import { Link, useOutletContext } from "react-router-dom";
import { useApi, useFetch } from "api";
import Avatar from "components/Avatar";
import Panel from "components/Panel";
import Status from "components/Status";
import { fullName, timeAgo } from "format";

const TEXTS = {
  like: "liked your post",
  comment: "commented on your post",
  request: "sent you a friend request",
  accept: "accepted your friend request",
};

const NotificationsPage = () => {
  const api = useApi();
  const { loadCounts } = useOutletContext();
  const { data: notifications, error } = useFetch("/notifications");

  // They keep their unread look until the page is opened again.
  useEffect(() => {
    if (!notifications?.some(({ read }) => !read)) return;
    api("/notifications/read", { method: "POST" })
      .then(loadCounts)
      .catch(() => {});
  }, [api, loadCounts, notifications]);

  return (
    <Panel>
      <Typography variant="h1" mb={1.5}>
        Notifications
      </Typography>
      {notifications?.map(({ _id, actor, type, postId, read, createdAt }) => (
        <ButtonBase
          key={_id}
          component={Link}
          to={postId ? `/post/${postId}` : `/profile/${actor._id}`}
          sx={{
            width: "100%",
            justifyContent: "flex-start",
            textAlign: "left",
            gap: 1.5,
            p: 1,
            borderRadius: 1,
            bgcolor: read ? "transparent" : "action.selected",
            mb: 0.5,
            "&:hover": { bgcolor: "action.hover" },
            "&:focus-visible": { outline: "2px solid" },
          }}
        >
          <Avatar user={actor} />
          <Box minWidth={0}>
            <Typography sx={{ overflowWrap: "anywhere" }}>
              <strong>{fullName(actor)}</strong> {TEXTS[type]}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {timeAgo(createdAt)}
            </Typography>
          </Box>
        </ButtonBase>
      ))}
      {!notifications?.length && (
        <Status error={error} isLoading={!notifications}>
          Likes, comments and friend requests show up here.
        </Status>
      )}
    </Panel>
  );
};

export default NotificationsPage;
