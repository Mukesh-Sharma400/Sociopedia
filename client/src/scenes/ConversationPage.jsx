import { useEffect, useRef, useState } from "react";
import { Box, Button, IconButton, TextField, Typography } from "@mui/material";
import { ArrowBackOutlined } from "@mui/icons-material";
import { Link, useOutletContext, useParams } from "react-router-dom";
import { json, useApi, useFetch } from "api";
import ErrorText from "components/ErrorText";
import Panel from "components/Panel";
import Status from "components/Status";
import UserRow from "components/UserRow";
import { timeAgo } from "format";

const POLL_INTERVAL = 5000;

const ConversationPage = () => {
  const { userId } = useParams();
  const { loadCounts } = useOutletContext();
  const api = useApi();
  const path = `/messages/${userId}`;
  const { data, error: loadError, setData } = useFetch(path);
  const [text, setText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const listRef = useRef(null);

  const isLoaded = Boolean(data);
  const lastId = data?.messages.at(-1)?._id;

  // Looks for new messages while the conversation is open.
  useEffect(() => {
    if (!isLoaded) return;
    let isCurrent = true;
    const timer = setInterval(() => {
      if (document.hidden) return;
      api(path)
        .then((latest) => isCurrent && setData(latest))
        .catch(() => {});
    }, POLL_INTERVAL);
    return () => {
      isCurrent = false;
      clearInterval(timer);
    };
  }, [api, path, isLoaded, setData]);

  // A new message is now read, and scrolled to.
  useEffect(() => {
    if (!lastId) return;
    loadCounts();
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [lastId, loadCounts]);

  const submit = async (event) => {
    event.preventDefault();
    setIsSending(true);
    setError("");
    try {
      await api(path, json("POST", { text }));
      setText("");
      setData(await api(path));
    } catch (err) {
      setError(err.message);
    }
    setIsSending(false);
  };

  if (!data) return <Status error={loadError} isLoading />;

  return (
    <Panel
      sx={{
        display: "flex",
        flexDirection: "column",
        height: { xs: "calc(100dvh - 210px)", sm: "calc(100dvh - 120px)" },
        minHeight: 320,
      }}
    >
      <Box display="flex" alignItems="center" gap={1} mb={1}>
        <IconButton component={Link} to="/messages" aria-label="All messages">
          <ArrowBackOutlined />
        </IconButton>
        <Box flex={1} minWidth={0}>
          <UserRow user={data.user} />
        </Box>
      </Box>
      <Box
        ref={listRef}
        tabIndex={0}
        role="log"
        aria-label="Messages"
        flex={1}
        py={1}
        sx={{ overflowY: "auto" }}
      >
        {data.messages.map(({ _id, from, text, createdAt }) => {
          const isTheirs = from === userId;
          return (
            <Box
              key={_id}
              display="grid"
              justifyItems={isTheirs ? "start" : "end"}
              mb={1.5}
            >
              <Typography
                maxWidth="80%"
                px={1.75}
                py={1}
                borderRadius="16px"
                bgcolor={isTheirs ? "action.selected" : "primary.main"}
                color={isTheirs ? "text.primary" : "primary.contrastText"}
                sx={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}
              >
                {text}
              </Typography>
              <Typography variant="body2" color="text.secondary" px={0.5}>
                {timeAgo(createdAt)}
              </Typography>
            </Box>
          );
        })}
        {!data.messages.length && <Status>No messages yet.</Status>}
      </Box>
      <ErrorText mb={1}>{error}</ErrorText>
      {data.canReply ? (
        <Box component="form" display="flex" gap={1} onSubmit={submit}>
          <TextField
            size="small"
            fullWidth
            autoComplete="off"
            placeholder="Write a message"
            value={text}
            onChange={(event) => setText(event.target.value)}
            inputProps={{ "aria-label": "Write a message", maxLength: 2000 }}
          />
          <Button
            type="submit"
            variant="contained"
            disabled={!text.trim() || isSending}
          >
            Send
          </Button>
        </Box>
      ) : (
        <Typography color="text.secondary">
          You can only send messages to friends.
        </Typography>
      )}
    </Panel>
  );
};

export default ConversationPage;
