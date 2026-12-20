import { useState } from "react";
import { Box, Button } from "@mui/material";
import { useApi, useFetch } from "api";
import ErrorText from "./ErrorText";
import PostCard from "./PostCard";
import PostComposer from "./PostComposer";
import Status from "./Status";

/* Posts matching a query such as "feed=friends", loaded a page at a time */
const PostFeed = ({ query, canPost, emptyText, onCountChange }) => {
  const api = useApi();
  const { data, error, setData } = useFetch(`/posts?${query}`);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState("");

  const setPosts = (update) =>
    setData((old) => old && { ...old, posts: update(old.posts) });

  const loadMore = async () => {
    setIsLoadingMore(true);
    setMoreError("");
    try {
      const page = await api(`/posts?${query}&before=${data.next}`);
      setData((old) => ({
        posts: [...old.posts, ...page.posts],
        next: page.next,
      }));
    } catch (err) {
      setMoreError(err.message);
    }
    setIsLoadingMore(false);
  };

  return (
    <Box display="grid" gap={2} gridTemplateColumns="minmax(0, 1fr)">
      {canPost && (
        <PostComposer
          onPost={(post) => {
            setPosts((old) => [post, ...old]);
            onCountChange?.(1);
          }}
        />
      )}
      {data?.posts.map((post) => (
        <PostCard
          key={post._id}
          post={post}
          onChange={(changed) =>
            setPosts((old) =>
              old.map((item) => (item._id === changed._id ? changed : item))
            )
          }
          onDelete={({ _id }) => {
            setPosts((old) => old.filter((item) => item._id !== _id));
            onCountChange?.(-1);
          }}
        />
      ))}
      {!data?.posts.length && (
        <Status error={error} isLoading={!data}>
          {emptyText}
        </Status>
      )}
      <ErrorText>{moreError}</ErrorText>
      {data?.next && (
        <Button disabled={isLoadingMore} onClick={loadMore}>
          Show older posts
        </Button>
      )}
    </Box>
  );
};

export default PostFeed;
