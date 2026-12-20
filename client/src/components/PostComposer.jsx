import { useState } from "react";
import { Box, Button, InputBase } from "@mui/material";
import { useSelector } from "react-redux";
import { useApi } from "api";
import Avatar from "./Avatar";
import ErrorText from "./ErrorText";
import ImageInput, { usePreview } from "./ImageInput";
import Panel from "./Panel";

const PostComposer = ({ onPost }) => {
  const api = useApi();
  const user = useSelector((state) => state.user);
  const [text, setText] = useState("");
  const [image, setImage] = useState(null);
  const [isPosting, setIsPosting] = useState(false);
  const [error, setError] = useState("");
  const preview = usePreview(image);

  const submit = async (event) => {
    event.preventDefault();
    const formData = new FormData();
    formData.append("description", text);
    if (image) formData.append("picture", image);

    setIsPosting(true);
    setError("");
    try {
      onPost(await api("/posts", { method: "POST", body: formData }));
      setText("");
      setImage(null);
    } catch (err) {
      setError(err.message);
    }
    setIsPosting(false);
  };

  return (
    <Panel component="form" onSubmit={submit}>
      <Box display="flex" gap={1.5}>
        <Avatar user={user} />
        <InputBase
          multiline
          fullWidth
          maxRows={12}
          placeholder="What's on your mind?"
          value={text}
          onChange={(event) => setText(event.target.value)}
          inputProps={{ "aria-label": "Write a post", maxLength: 2000 }}
          sx={{ fontSize: "1.125rem" }}
        />
      </Box>
      {preview && (
        <Box
          component="img"
          src={preview}
          alt="The image you picked"
          sx={{
            display: "block",
            mt: 2,
            maxWidth: "100%",
            maxHeight: 280,
            borderRadius: 1,
          }}
        />
      )}
      <ErrorText mt={1}>{error}</ErrorText>
      <Box display="flex" alignItems="center" gap={1} mt={2} flexWrap="wrap">
        <ImageInput
          label={image ? "Change image" : "Add image"}
          onPick={(file, message) => {
            setError(message);
            if (file) setImage(file);
          }}
        />
        {image && (
          <Button color="inherit" onClick={() => setImage(null)}>
            Remove image
          </Button>
        )}
        <Button
          type="submit"
          variant="contained"
          disabled={(!text.trim() && !image) || isPosting}
          sx={{ ml: "auto" }}
        >
          Post
        </Button>
      </Box>
    </Panel>
  );
};

export default PostComposer;
