import { Box, useMediaQuery } from "@mui/material";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { useApi } from "api";
import ErrorText from "components/ErrorText";
import Navbar from "scenes/navbar";
import FriendListWidget from "scenes/widgets/FriendListWidget";
import MyPostWidget from "scenes/widgets/MyPostWidget";
import PostsWidget from "scenes/widgets/PostsWidget";
import UserWidget from "scenes/widgets/UserWidget";

const ProfilePage = () => {
  const [user, setUser] = useState(null);
  const { userId } = useParams();
  const api = useApi();
  const [error, setError] = useState("");
  const isOwnProfile = useSelector((state) => state.user._id === userId);
  const isNonMobileScreens = useMediaQuery("(min-width:1000px)");

  useEffect(() => {
    let isCurrent = true;
    setUser(null);
    setError("");
    api(`/users/${userId}`)
      .then((data) => isCurrent && setUser(data))
      .catch((err) => isCurrent && setError(err.message));
    return () => {
      isCurrent = false;
    };
  }, [api, userId]);

  if (!user) {
    return (
      <Box>
        <Navbar />
        <ErrorText textAlign="center" p="2rem 6%">
          {error}
        </ErrorText>
      </Box>
    );
  }

  return (
    <Box>
      <Navbar />
      <Box
        width="100%"
        padding="2rem 6%"
        display={isNonMobileScreens ? "flex" : "block"}
        gap="2rem"
        justifyContent="center"
      >
        <Box flexBasis={isNonMobileScreens ? "26%" : undefined}>
          <UserWidget userId={userId} picturePath={user.picturePath} />
          <Box m="2rem 0" />
          <FriendListWidget userId={userId} />
        </Box>
        <Box
          flexBasis={isNonMobileScreens ? "42%" : undefined}
          mt={isNonMobileScreens ? undefined : "2rem"}
        >
          {isOwnProfile && <MyPostWidget picturePath={user.picturePath} />}
          <PostsWidget userId={userId} isProfile />
        </Box>
      </Box>
    </Box>
  );
};

export default ProfilePage;
