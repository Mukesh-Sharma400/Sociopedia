import { useMemo } from "react";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { createTheme } from "@mui/material/styles";
import { useSelector } from "react-redux";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import Layout from "components/Layout";
import ConversationPage from "scenes/ConversationPage";
import FriendsPage from "scenes/FriendsPage";
import HomePage from "scenes/HomePage";
import LoginPage from "scenes/LoginPage";
import MessagesPage from "scenes/MessagesPage";
import NotificationsPage from "scenes/NotificationsPage";
import PostPage from "scenes/PostPage";
import ProfilePage from "scenes/ProfilePage";
import SearchPage from "scenes/SearchPage";
import { themeSettings } from "./theme";

/* Sends visitors to log in first, and then on to the page they wanted */
const Entry = () => {
  const isAuth = useSelector((state) => Boolean(state.token));
  const { state } = useLocation();
  return isAuth ? (
    <Navigate to={state?.from ?? "/home"} replace />
  ) : (
    <LoginPage />
  );
};

const Private = () => {
  const isAuth = useSelector((state) => Boolean(state.token));
  const { pathname } = useLocation();
  return isAuth ? (
    <Layout />
  ) : (
    <Navigate to="/" replace state={{ from: pathname }} />
  );
};

function App() {
  const mode = useSelector((state) => state.mode);
  const theme = useMemo(() => createTheme(themeSettings(mode)), [mode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Entry />} />
          <Route element={<Private />}>
            <Route path="/home" element={<HomePage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/friends" element={<FriendsPage />} />
            <Route path="/messages" element={<MessagesPage />} />
            <Route path="/messages/:userId" element={<ConversationPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/profile/:userId" element={<ProfilePage />} />
            <Route path="/post/:postId" element={<PostPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
