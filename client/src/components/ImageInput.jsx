import { useEffect, useState } from "react";
import { Button } from "@mui/material";
import { ImageOutlined } from "@mui/icons-material";

const TYPES = ["image/jpeg", "image/png"];
const MAX_SIZE = 10 * 1024 * 1024;

/* A button that picks one image. onPick gets the file, or an error message */
const ImageInput = ({ label, onPick, ...props }) => {
  const pick = (event) => {
    const file = event.target.files[0];
    event.target.value = ""; // lets the same file be picked again
    if (!file) return;
    if (!TYPES.includes(file.type)) onPick(null, "Choose a JPEG or PNG image.");
    else if (file.size > MAX_SIZE) onPick(null, "Choose an image under 10 MB.");
    else onPick(file, "");
  };

  return (
    <Button component="label" startIcon={<ImageOutlined />} {...props}>
      {label}
      <input
        type="file"
        accept={TYPES.join()}
        onChange={pick}
        style={{
          position: "absolute",
          opacity: 0,
          width: "100%",
          height: "100%",
          cursor: "pointer",
        }}
      />
    </Button>
  );
};

/* An address to preview a picked file with */
export const usePreview = (file) => {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    if (!file) return setUrl(null);
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);
  return url;
};

export default ImageInput;
