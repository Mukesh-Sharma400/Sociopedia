import { useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Menu,
  MenuItem,
  Snackbar,
  TextField,
  Typography,
} from "@mui/material";
import {
  ChatBubbleOutlineOutlined,
  FavoriteBorderOutlined,
  FavoriteOutlined,
  MoreHorizOutlined,
  ShareOutlined,
} from "@mui/icons-material";
import { useSelector } from "react-redux";
import { assetUrl, json, useApi } from "api";
import { fullName, timeAgo } from "format";
import Comments from "./Comments";
import ErrorText from "./ErrorText";
import Panel from "./Panel";
import UserRow from "./UserRow";

const PostCard = ({ post, onChange, onDelete, showComments = false }) => {
  const api = useApi();
  const isOwn = useSelector((state) => state.user._id === post.author._id);
  const [areCommentsOpen, setAreCommentsOpen] = useState(showComments);
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [draft, setDraft] = useState(null); // the text while editing
  const [isDeleting, setIsDeleting] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const path = `/posts/${post._id}`;
  const name = fullName(post.author);

  const run = async (action) => {
    setIsBusy(true);
    setError("");
    try {
      await action();
    } catch (err) {
      setError(err.message);
    }
    setIsBusy(false);
  };

  const like = () =>
    run(async () => onChange(await api(`${path}/like`, { method: "PATCH" })));

  const save = () =>
    run(async () => {
      onChange(await api(path, json("PATCH", { description: draft })));
      setDraft(null);
    });

  const remove = () => {
    setIsDeleting(false);
    run(async () => {
      await api(path, { method: "DELETE" });
      onDelete(post);
    });
  };

  const share = async () => {
    const url = `${window.location.origin}/post/${post._id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${name} on Sociopedia`, url });
      } else {
        await navigator.clipboard.writeText(url);
        setNotice("Link copied");
      }
    } catch (err) {
      // Closing the share sheet is not an error.
      if (err.name !== "AbortError") setError("Couldn't share this post.");
    }
  };

  return (
    <Panel component="article">
      <UserRow
        user={post.author}
        subtitle={timeAgo(post.createdAt) + (post.editedAt ? ", edited" : "")}
      >
        {isOwn && (
          <IconButton
            aria-label="Post options"
            onClick={(event) => setMenuAnchor(event.currentTarget)}
          >
            <MoreHorizOutlined />
          </IconButton>
        )}
      </UserRow>

      {draft === null ? (
        post.description && (
          <Typography
            mt={1.5}
            sx={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}
          >
            {post.description}
          </Typography>
        )
      ) : (
        <Box mt={1.5}>
          <TextField
            multiline
            fullWidth
            autoFocus
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            inputProps={{ "aria-label": "Edit post", maxLength: 2000 }}
          />
          <Box display="flex" gap={1} mt={1}>
            <Button variant="contained" disabled={isBusy} onClick={save}>
              Save
            </Button>
            <Button color="inherit" onClick={() => setDraft(null)}>
              Cancel
            </Button>
          </Box>
        </Box>
      )}

      {post.picturePath && (
        <Box
          component="img"
          src={assetUrl(post.picturePath)}
          alt={`Posted by ${name}`}
          loading="lazy"
          sx={{
            display: "block",
            width: "100%",
            maxHeight: 560,
            objectFit: "cover",
            mt: 1.5,
            borderRadius: 1,
          }}
        />
      )}

      <Box display="flex" gap={0.5} mt={1} ml={-1}>
        <Button
          color={post.isLiked ? "primary" : "inherit"}
          aria-label={`${post.isLiked ? "Unlike" : "Like"}, ${post.likeCount}`}
          disabled={isBusy}
          onClick={like}
          startIcon={
            post.isLiked ? <FavoriteOutlined /> : <FavoriteBorderOutlined />
          }
        >
          {post.likeCount}
        </Button>
        <Button
          color="inherit"
          aria-label={`Comments, ${post.commentCount}`}
          aria-expanded={areCommentsOpen}
          onClick={() => setAreCommentsOpen(!areCommentsOpen)}
          startIcon={<ChatBubbleOutlineOutlined />}
        >
          {post.commentCount}
        </Button>
        <Button
          color="inherit"
          onClick={share}
          startIcon={<ShareOutlined />}
          sx={{ ml: "auto" }}
        >
          Share
        </Button>
      </Box>
      <ErrorText>{error}</ErrorText>

      {areCommentsOpen && (
        <Comments
          post={post}
          onCountChange={(commentCount) => onChange({ ...post, commentCount })}
        />
      )}

      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
      >
        <MenuItem
          onClick={() => {
            setMenuAnchor(null);
            setDraft(post.description);
          }}
        >
          Edit post
        </MenuItem>
        <MenuItem
          onClick={() => {
            setMenuAnchor(null);
            setIsDeleting(true);
          }}
        >
          Delete post
        </MenuItem>
      </Menu>
      <Dialog open={isDeleting} onClose={() => setIsDeleting(false)}>
        <DialogTitle variant="h2">Delete this post?</DialogTitle>
        <DialogContent>
          Its likes and comments are deleted too. This can't be undone.
        </DialogContent>
        <DialogActions>
          <Button color="inherit" onClick={() => setIsDeleting(false)}>
            Keep post
          </Button>
          <Button color="error" onClick={remove}>
            Delete post
          </Button>
        </DialogActions>
      </Dialog>
      <Snackbar
        open={Boolean(notice)}
        message={notice}
        autoHideDuration={3000}
        onClose={() => setNotice("")}
      />
    </Panel>
  );
};

export default PostCard;
