import { useState } from "react";
import { Box, Button, TextField, Typography } from "@mui/material";
import { Formik } from "formik";
import { useDispatch } from "react-redux";
import * as yup from "yup";
import { json, request } from "api";
import ErrorText from "components/ErrorText";
import Footer from "components/Footer";
import ImageInput, { usePreview } from "components/ImageInput";
import Panel from "components/Panel";
import { setLogin } from "state";

const name = yup
  .string()
  .trim()
  .min(2, "Use at least 2 characters")
  .max(50, "Use at most 50 characters");
const email = yup
  .string()
  .email("Enter a valid email")
  .required("Enter your email");

const FORMS = {
  login: {
    title: "Log in",
    switchText: "New here? Create an account",
    fields: [
      { name: "email", label: "Email", type: "email", autoComplete: "email" },
      {
        name: "password",
        label: "Password",
        type: "password",
        autoComplete: "current-password",
      },
    ],
    schema: yup.object({
      email,
      password: yup.string().required("Enter your password"),
    }),
  },
  register: {
    title: "Create account",
    switchText: "Already have an account? Log in",
    fields: [
      { name: "firstName", label: "First name", autoComplete: "given-name" },
      { name: "lastName", label: "Last name", autoComplete: "family-name" },
      { name: "email", label: "Email", type: "email", autoComplete: "email" },
      {
        name: "password",
        label: "Password",
        type: "password",
        autoComplete: "new-password",
        hint: "At least 5 characters",
      },
      { name: "occupation", label: "Occupation (optional)" },
      { name: "location", label: "Location (optional)" },
    ],
    schema: yup.object({
      firstName: name.required("Enter your first name"),
      lastName: name.required("Enter your last name"),
      email,
      password: yup
        .string()
        .min(5, "Use at least 5 characters")
        .required("Choose a password"),
      occupation: yup.string().max(80, "Use at most 80 characters"),
      location: yup.string().max(80, "Use at most 80 characters"),
    }),
  },
};

const AccountForm = ({ type, onSwitch }) => {
  const dispatch = useDispatch();
  const [picture, setPicture] = useState(null);
  const [error, setError] = useState("");
  const preview = usePreview(picture);
  const { title, switchText, fields, schema } = FORMS[type];

  const submit = async (values) => {
    setError("");
    try {
      if (type === "register") {
        const formData = new FormData();
        for (const key in values) formData.append(key, values[key]);
        if (picture) formData.append("picture", picture);
        await request("/auth/register", { method: "POST", body: formData });
      }
      const { email, password } = values;
      // Once there is a token, the "/" route redirects into the app.
      dispatch(
        setLogin(
          await request("/auth/login", json("POST", { email, password }))
        )
      );
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Formik
      initialValues={Object.fromEntries(fields.map(({ name }) => [name, ""]))}
      validationSchema={schema}
      onSubmit={submit}
    >
      {({ errors, touched, getFieldProps, handleSubmit, isSubmitting }) => (
        <form onSubmit={handleSubmit} noValidate>
          <Typography variant="h2" component="h1" mb={2.5} fontSize="1.375rem">
            {title}
          </Typography>
          <Box display="grid" gap={2}>
            {fields.map(({ name, hint, ...props }) => {
              const message = touched[name] && errors[name];
              return (
                <TextField
                  key={name}
                  id={name}
                  fullWidth
                  error={Boolean(message)}
                  helperText={message || hint}
                  {...props}
                  {...getFieldProps(name)}
                />
              );
            })}
            {type === "register" && (
              <Box display="flex" alignItems="center" gap={2}>
                {preview && (
                  <Box
                    component="img"
                    src={preview}
                    alt="Your profile picture"
                    width={56}
                    height={56}
                    borderRadius="50%"
                    sx={{ objectFit: "cover" }}
                  />
                )}
                <ImageInput
                  label={picture ? "Change picture" : "Add profile picture"}
                  onPick={(file, message) => {
                    setError(message);
                    if (file) setPicture(file);
                  }}
                />
              </Box>
            )}
          </Box>
          <ErrorText mt={2}>{error}</ErrorText>
          <Button
            type="submit"
            variant="contained"
            size="large"
            fullWidth
            disabled={isSubmitting}
            sx={{ mt: 2.5, mb: 1 }}
          >
            {title}
          </Button>
          <Button fullWidth onClick={onSwitch}>
            {switchText}
          </Button>
        </form>
      )}
    </Formik>
  );
};

const LoginPage = () => {
  const [type, setType] = useState("login");

  return (
    <Box
      minHeight="100vh"
      display="grid"
      gridTemplateColumns={{ xs: "minmax(0, 1fr)", md: "1fr 1fr" }}
      gridTemplateRows={{ xs: "auto 1fr", md: "1fr" }}
    >
      <Box
        bgcolor="primary.main"
        color="primary.contrastText"
        display="flex"
        flexDirection="column"
        justifyContent="center"
        px={{ xs: 3, md: 8 }}
        py={{ xs: 4, md: 8 }}
      >
        <Typography
          variant="h1"
          component="p"
          fontSize="clamp(2.5rem, 6.5vw, 5.5rem)"
          lineHeight={1}
        >
          Sociopedia
        </Typography>
        <Typography mt={2} fontSize="1.25rem" maxWidth="24ch">
          The social media for sociopaths. Friends welcome too.
        </Typography>
      </Box>
      <Box
        component="main"
        display="grid"
        alignContent="center"
        justifyItems="center"
        p={2}
      >
        <Panel sx={{ width: "100%", maxWidth: 420, p: 3 }}>
          <AccountForm
            key={type}
            type={type}
            onSwitch={() => setType(type === "login" ? "register" : "login")}
          />
        </Panel>
        <Footer />
      </Box>
    </Box>
  );
};

export default LoginPage;
