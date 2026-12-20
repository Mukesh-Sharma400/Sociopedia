import ErrorText from "components/ErrorText";
import { useApi } from "api";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setPosts } from "state";
import PostWidget from "./PostWidget";

const PostsWidget = ({ userId, isProfile = false }) => {
  const dispatch = useDispatch();
  const api = useApi();
  const allPosts = useSelector((state) => state.posts);
  const [error, setError] = useState("");
  // The store can still hold the whole feed, e.g. after creating a post.
  const posts = isProfile
    ? allPosts.filter((post) => post.userId === userId)
    : allPosts;

  useEffect(() => {
    let isCurrent = true;
    setError("");
    api(isProfile ? `/posts/${userId}/posts` : "/posts")
      .then((data) => isCurrent && dispatch(setPosts({ posts: data })))
      .catch((err) => isCurrent && setError(err.message));
    return () => {
      isCurrent = false;
    };
  }, [api, dispatch, isProfile, userId]);

  return (
    <>
      <ErrorText mt="2rem">{error}</ErrorText>
      {posts.map(
        ({
          _id,
          userId,
          firstName,
          lastName,
          description,
          location,
          picturePath,
          userPicturePath,
          likes,
          comments,
        }) => (
          <PostWidget
            key={_id}
            postId={_id}
            postUserId={userId}
            name={`${firstName} ${lastName}`}
            description={description}
            location={location}
            picturePath={picturePath}
            userPicturePath={userPicturePath}
            likes={likes}
            comments={comments}
          />
        )
      )}
    </>
  );
};

export default PostsWidget;
