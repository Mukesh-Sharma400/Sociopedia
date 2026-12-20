import { useCallback, useEffect, useState } from "react";
import {
  Badge,
  Box,
  ButtonBase,
  Link,
  Menu,
  MenuItem,
  Typography,
  useMediaQuery,
} from "@mui/material";
import {
  ChatBubbleOutlineOutlined,
  HomeOutlined,
  NotificationsOutlined,
  PeopleOutlined,
  SearchOutlined,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  NavLink,
  Link as RouterLink,
  Outlet,
  useLocation,
} from "react-router-dom";
import { useApi } from "api";
import { fullName } from "format";
import { setLogout, setMode, setUser } from "state";
import Aside from "./Aside";
import Avatar from "./Avatar";
import Footer from "./Footer";
import FriendShortcuts from "./FriendShortcuts";
import PopularPosts from "./PopularPosts";
import Suggestions from "./Suggestions";

const LINKS = [
  { to: "/home", label: "Home", Icon: HomeOutlined },
  { to: "/search", label: "Search", Icon: SearchOutlined },
  { to: "/friends", label: "Friends", Icon: PeopleOutlined },
  {
    to: "/messages",
    label: "Messages",
    Icon: ChatBubbleOutlineOutlined,
    count: "messages",
  },
  {
    to: "/notifications",
    label: "Notifications",
    Icon: NotificationsOutlined,
    count: "notifications",
  },
];
const POLL_INTERVAL = 30000;

const NavItem = ({ to, label, Icon, unread, showLabel }) => (
  <ButtonBase
    component={NavLink}
    to={to}
    aria-label={unread ? `${label}, ${unread} unread` : label}
    sx={{
      justifyContent: showLabel ? "flex-start" : "center",
      gap: 1.5,
      minHeight: 48,
      minWidth: 48,
      px: 1.5,
      borderRadius: 999,
      color: "text.secondary",
      fontSize: "1rem",
      fontWeight: 500,
      "&:hover": { bgcolor: "action.hover" },
      "&.active": { color: "primary.main", fontWeight: 600 },
      "&:focus-visible": { outline: "2px solid", outlineOffset: -2 },
    }}
  >
    <Badge badgeContent={unread} color="primary" max={99}>
      <Icon />
    </Badge>
    {showLabel && label}
  </ButtonBase>
);

const AccountMenu = ({ showLabel }) => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user);
  const mode = useSelector((state) => state.mode);
  const [anchor, setAnchor] = useState(null);
  const close = () => setAnchor(null);

  return (
    <>
      <ButtonBase
        aria-label="Your account"
        aria-haspopup="menu"
        onClick={(event) => setAnchor(event.currentTarget)}
        sx={{
          gap: 1.5,
          p: 0.75,
          borderRadius: 999,
          justifyContent: showLabel ? "flex-start" : "center",
          "&:hover": { bgcolor: "action.hover" },
          "&:focus-visible": { outline: "2px solid" },
        }}
      >
        <Avatar user={user} size={36} />
        {showLabel && (
          <Typography fontWeight={600} noWrap>
            {fullName(user)}
          </Typography>
        )}
      </ButtonBase>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={close}>
        <MenuItem
          component={RouterLink}
          to={`/profile/${user._id}`}
          onClick={close}
        >
          Your profile
        </MenuItem>
        <MenuItem onClick={() => dispatch(setMode())}>
          {mode === "light" ? "Dark mode" : "Light mode"}
        </MenuItem>
        <MenuItem onClick={() => dispatch(setLogout())}>Log out</MenuItem>
      </Menu>
    </>
  );
};

const Wordmark = () => (
  <Link
    component={RouterLink}
    to="/home"
    underline="none"
    color="primary"
    variant="h1"
    fontSize="1.5rem"
  >
    Sociopedia
  </Link>
);

/* The frame around every page for logged-in users */
const Layout = () => {
  const api = useApi();
  const dispatch = useDispatch();
  const { pathname } = useLocation();
  const isWide = useMediaQuery("(min-width:1100px)");
  const isMobile = useMediaQuery("(max-width:699px)");
  const [unread, setUnread] = useState({});

  // The stored user may be out of date.
  useEffect(() => {
    api("/users/me")
      .then((user) => dispatch(setUser(user)))
      .catch(() => {});
  }, [api, dispatch]);

  const loadCounts = useCallback(() => {
    if (document.hidden) return;
    api("/notifications/counts")
      .then(setUnread)
      .catch(() => {});
  }, [api]);

  useEffect(() => {
    loadCounts();
    const timer = setInterval(loadCounts, POLL_INTERVAL);
    return () => clearInterval(timer);
  }, [loadCounts, pathname]);

  // The braces matter: some browsers return a promise from scrollTo.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const links = LINKS.map(({ count, ...link }) => (
    <NavItem
      key={link.to}
      {...link}
      unread={unread[count]}
      showLabel={isWide}
    />
  ));

  const main = (
    <Box component="main" minWidth={0}>
      <Outlet context={{ loadCounts }} />
    </Box>
  );

  if (isMobile) {
    return (
      <>
        <Box
          component="header"
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          px={2}
          py={1}
        >
          <Wordmark />
          <AccountMenu />
        </Box>
        <Box px={1.5} pb={10}>
          {main}
          <Footer />
        </Box>
        <Box
          component="nav"
          aria-label="Main"
          position="fixed"
          bottom={0}
          left={0}
          right={0}
          zIndex="appBar"
          display="flex"
          justifyContent="space-around"
          bgcolor="background.paper"
          borderTop={1}
          borderColor="divider"
          pb="env(safe-area-inset-bottom)"
        >
          {links}
        </Box>
      </>
    );
  }

  return (
    <Box
      display="grid"
      gridTemplateColumns={
        isWide ? "220px minmax(0, 600px) 300px" : "64px minmax(0, 600px)"
      }
      justifyContent="center"
      alignItems="start"
      gap={4}
      px={3}
    >
      <Box
        component="header"
        position="sticky"
        top={0}
        height="100vh"
        display="flex"
        flexDirection="column"
        py={3}
      >
        {isWide && (
          <Box px={1.5} mb={2}>
            <Wordmark />
          </Box>
        )}
        <Box component="nav" aria-label="Main" display="grid" gap={0.5}>
          {links}
        </Box>
        <Box mt="auto" display="grid">
          <AccountMenu showLabel={isWide} />
        </Box>
      </Box>
      <Box py={3} minWidth={0}>
        {main}
        {!isWide && <Footer />}
      </Box>
      {isWide && (
        <Aside>
          <Suggestions />
          <PopularPosts />
          <FriendShortcuts />
          <Footer />
        </Aside>
      )}
    </Box>
  );
};

export default Layout;
