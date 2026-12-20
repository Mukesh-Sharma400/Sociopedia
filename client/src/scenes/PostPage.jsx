import { useNavigate, useParams } from "react-router-dom";
import { useFetch } from "api";
import PostCard from "components/PostCard";
import Status from "components/Status";

const PostPage = () => {
  const { postId } = useParams();
  const navigate = useNavigate();
  const { data: post, error, setData } = useFetch(`/posts/${postId}`);

  if (!post) return <Status error={error} isLoading />;
  return (
    <PostCard
      key={postId}
      post={post}
      showComments
      onChange={setData}
      onDelete={() => navigate("/home")}
    />
  );
};

export default PostPage;
