import { useEffect, useState } from "react";
import { Box, Button, Link, Tab, Tabs, Typography } from "@mui/material";
import { Link as RouterLink, useParams } from "react-router-dom";
import { useFetch } from "api";
import Avatar from "components/Avatar";
import EditProfileDialog from "components/EditProfileDialog";
import FriendButton from "components/FriendButton";
import Panel from "components/Panel";
import PostFeed from "components/PostFeed";
import Status from "components/Status";
import UserList from "components/UserList";
import { fullName, plural } from "format";

const Friends = ({ userId }) => {
  const { data: friends, error } = useFetch(`/users/${userId}/friends`);
  return (
    <Panel>
      {friends?.length ? (
        <UserList users={friends} />
      ) : (
        <Status error={error} isLoading={!friends}>
          No friends yet.
        </Status>
      )}
    </Panel>
  );
};

const ProfilePage = () => {
  const { userId } = useParams();
  const { data: user, error, setData } = useFetch(`/users/${userId}`);
  const [tab, setTab] = useState("posts");
  const [isEditing, setIsEditing] = useState(false);
  // Remounts the posts after an edit, so that they show the new name.
  const [edits, setEdits] = useState(0);

  useEffect(() => setTab("posts"), [userId]);

  if (!user) return <Status error={error} isLoading />;

  const isOwn = user.relationship === "self";
  const details = [user.occupation, user.location].filter(Boolean).join(", ");

  return (
    <Box>
      <Panel component="section">
        <Box
          display="flex"
          gap={2}
          justifyContent="space-between"
          alignItems="flex-start"
          flexWrap="wrap"
        >
          <Avatar user={user} size={104} />
          <Box display="flex" gap={1} alignItems="flex-start" flexWrap="wrap">
            {isOwn ? (
              <Button variant="outlined" onClick={() => setIsEditing(true)}>
                Edit profile
              </Button>
            ) : (
              <>
                {user.relationship === "friends" && (
                  <Button
                    size="small"
                    variant="contained"
                    component={RouterLink}
                    to={`/messages/${userId}`}
                  >
                    Message
                  </Button>
                )}
                <FriendButton
                  user={user}
                  onChange={(relationship) =>
                    setData((old) => ({
                      ...old,
                      relationship,
                      friendCount:
                        old.friendCount +
                        (relationship === "friends") -
                        (old.relationship === "friends"),
                    }))
                  }
                />
              </>
            )}
          </Box>
        </Box>
        <Typography variant="h1" mt={2} sx={{ overflowWrap: "anywhere" }}>
          {fullName(user)}
        </Typography>
        <Typography color="text.secondary">{details}</Typography>
        {user.bio && (
          <Typography mt={1.5} sx={{ overflowWrap: "anywhere" }}>
            {user.bio}
          </Typography>
        )}
        {(user.twitter || user.linkedin) && (
          <Box display="flex" gap={2} mt={1.5}>
            {user.twitter && (
              <Link href={user.twitter} target="_blank" rel="noreferrer">
                X
              </Link>
            )}
            {user.linkedin && (
              <Link href={user.linkedin} target="_blank" rel="noreferrer">
                LinkedIn
              </Link>
            )}
          </Box>
        )}
        {isOwn && (
          <Typography variant="body2" color="text.secondary" mt={1.5}>
            Your profile has been viewed{" "}
            {plural(user.profileViews ?? 0, "time")}.
          </Typography>
        )}
      </Panel>

      <Tabs
        value={tab}
        onChange={(event, value) => setTab(value)}
        aria-label="Profile sections"
        sx={{ my: 1 }}
      >
        <Tab value="posts" label={plural(user.postCount, "post")} />
        <Tab value="friends" label={plural(user.friendCount, "friend")} />
      </Tabs>
      {tab === "posts" ? (
        <PostFeed
          key={edits}
          query={`userId=${userId}`}
          canPost={isOwn}
          emptyText="No posts yet."
          onCountChange={(change) =>
            setData((old) => ({ ...old, postCount: old.postCount + change }))
          }
        />
      ) : (
        <Friends userId={userId} />
      )}

      {isEditing && (
        <EditProfileDialog
          onClose={() => setIsEditing(false)}
          onSave={({ email, friends, ...saved }) => {
            setData((old) => ({ ...old, ...saved }));
            setEdits(edits + 1);
            setIsEditing(false);
          }}
        />
      )}
    </Box>
  );
};

export default ProfilePage;
