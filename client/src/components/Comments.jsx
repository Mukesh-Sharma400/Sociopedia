import { useState } from "react";
import { Box, Button, IconButton, TextField, Typography } from "@mui/material";
import { DeleteOutlined } from "@mui/icons-material";
import { useSelector } from "react-redux";
import { json, useApi, useFetch } from "api";
import { fullName, timeAgo } from "format";
import ErrorText from "./ErrorText";
import Status from "./Status";
import UserRow from "./UserRow";

const Comments = ({ post, onCountChange }) => {
  const api = useApi();
  const userId = useSelector((state) => state.user._id);
  const path = `/posts/${post._id}/comments`;
  const { data: comments, error: loadError, setData } = useFetch(path);
  const [text, setText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");

  const update = (list) => {
    setData(list);
    onCountChange(list.length);
  };

  const submit = async (event) => {
    event.preventDefault();
    setIsSending(true);
    setError("");
    try {
      const comment = await api(path, json("POST", { text }));
      update([...comments, comment]);
      setText("");
    } catch (err) {
      setError(err.message);
    }
    setIsSending(false);
  };

  const remove = async (id) => {
    setError("");
    try {
      await api(`${path}/${id}`, { method: "DELETE" });
      update(comments.filter((comment) => comment._id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  if (!comments) return <Status error={loadError} isLoading />;

  return (
    <Box mt={1.5} pt={2} borderTop={1} borderColor="divider">
      {comments.map(({ _id, author, text, createdAt }) => (
        <Box key={_id} mb={2}>
          <UserRow user={author} subtitle={timeAgo(createdAt)} size={32}>
            {[author._id, post.author._id].includes(userId) && (
              <IconButton
                size="small"
                aria-label={`Delete ${fullName(author)}'s comment`}
                onClick={() => remove(_id)}
              >
                <DeleteOutlined fontSize="small" />
              </IconButton>
            )}
          </UserRow>
          <Typography
            pl="44px"
            sx={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}
          >
            {text}
          </Typography>
        </Box>
      ))}
      <Box component="form" display="flex" gap={1} onSubmit={submit}>
        <TextField
          size="small"
          fullWidth
          placeholder="Write a comment"
          value={text}
          onChange={(event) => setText(event.target.value)}
          inputProps={{ "aria-label": "Write a comment", maxLength: 500 }}
        />
        <Button type="submit" disabled={!text.trim() || isSending}>
          Send
        </Button>
      </Box>
      <ErrorText mt={1}>{error}</ErrorText>
    </Box>
  );
};

export default Comments;
