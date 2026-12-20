import { useEffect, useState } from "react";
import { Box, Button } from "@mui/material";
import { useApi } from "api";
import ErrorText from "./ErrorText";

/* Sends, withdraws, accepts and declines friend requests, and unfriends */
const FriendButton = ({ user, onChange }) => {
  const api = useApi();
  const [relationship, setRelationship] = useState(user.relationship);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => setRelationship(user.relationship), [user.relationship]);

  const change = (method) => async () => {
    setIsSaving(true);
    setError("");
    try {
      const result = await api(`/friends/${user._id}`, { method });
      setRelationship(result.relationship);
      onChange?.(result.relationship);
    } catch (err) {
      setError(err.message);
    }
    setIsSaving(false);
  };

  const add = { size: "small", disabled: isSaving, onClick: change("POST") };
  const remove = {
    size: "small",
    color: "inherit",
    disabled: isSaving,
    onClick: change("DELETE"),
    sx: { borderColor: "divider", color: "text.secondary" },
  };

  return (
    <Box>
      <Box display="flex" gap={1}>
        {relationship === "none" && (
          <Button variant="contained" {...add}>
            Add friend
          </Button>
        )}
        {relationship === "received" && (
          <>
            <Button variant="contained" {...add}>
              Accept
            </Button>
            <Button {...remove}>Decline</Button>
          </>
        )}
        {relationship === "sent" && (
          <Button variant="outlined" {...remove}>
            Cancel request
          </Button>
        )}
        {relationship === "friends" && (
          <Button variant="outlined" {...remove}>
            Unfriend
          </Button>
        )}
      </Box>
      <ErrorText variant="body2">{error}</ErrorText>
    </Box>
  );
};

export default FriendButton;
