import { useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { useApi } from "api";
import { setUser } from "state";
import Avatar from "./Avatar";
import ErrorText from "./ErrorText";
import ImageInput, { usePreview } from "./ImageInput";

const FIELDS = [
  { name: "firstName", label: "First name", max: 50, required: true },
  { name: "lastName", label: "Last name", max: 50, required: true },
  { name: "bio", label: "Bio", max: 200, multiline: true },
  { name: "occupation", label: "Occupation", max: 80 },
  { name: "location", label: "Location", max: 80 },
  { name: "twitter", label: "X link", placeholder: "https://x.com/you" },
  {
    name: "linkedin",
    label: "LinkedIn link",
    placeholder: "https://www.linkedin.com/in/you",
  },
];

const EditProfileDialog = ({ onClose, onSave }) => {
  const api = useApi();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user);
  const [values, setValues] = useState(() =>
    Object.fromEntries(FIELDS.map(({ name }) => [name, user[name] ?? ""]))
  );
  const [picture, setPicture] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const preview = usePreview(picture);

  const submit = async (event) => {
    event.preventDefault();
    const formData = new FormData();
    for (const name in values) formData.append(name, values[name]);
    if (picture) formData.append("picture", picture);

    setIsSaving(true);
    setError("");
    try {
      const saved = await api("/users/me", { method: "PATCH", body: formData });
      dispatch(setUser(saved));
      onSave(saved);
    } catch (err) {
      setError(err.message);
      setIsSaving(false);
    }
  };

  return (
    <Dialog open fullWidth maxWidth="sm" onClose={onClose}>
      <form onSubmit={submit}>
        <DialogTitle variant="h2">Edit profile</DialogTitle>
        <DialogContent>
          <Box display="flex" alignItems="center" gap={2} mb={2}>
            {preview ? (
              <Box
                component="img"
                src={preview}
                alt="Your new profile picture"
                width={72}
                height={72}
                borderRadius="50%"
                sx={{ objectFit: "cover" }}
              />
            ) : (
              <Avatar user={user} size={72} />
            )}
            <ImageInput
              label="Change picture"
              onPick={(file, message) => {
                setError(message);
                if (file) setPicture(file);
              }}
            />
          </Box>
          <Box display="grid" gap={2}>
            {FIELDS.map(({ name, max = 200, ...props }) => (
              <TextField
                key={name}
                fullWidth
                value={values[name]}
                onChange={(event) =>
                  setValues({ ...values, [name]: event.target.value })
                }
                inputProps={{ maxLength: max }}
                {...props}
              />
            ))}
          </Box>
          <ErrorText mt={2}>{error}</ErrorText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button color="inherit" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={isSaving}>
            Save profile
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default EditProfileDialog;
