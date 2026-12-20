import { Box, Link, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { assetUrl, useFetch } from "api";
import { fullName, plural } from "format";
import Panel from "./Panel";

const PopularPosts = () => {
  const { data: posts } = useFetch("/posts/popular");
  if (!posts?.length) return null;

  return (
    <Panel component="section">
      <Typography variant="h2" mb={2}>
        Popular posts
      </Typography>
      <Box display="grid" gap={2}>
        {posts.map(({ _id, author, description, picturePath, likeCount }) => (
          <Box key={_id} display="flex" gap={1.5}>
            <Box flex={1} minWidth={0}>
              <Link
                component={RouterLink}
                to={`/post/${_id}`}
                color="text.primary"
                underline="hover"
                fontWeight={500}
                sx={{
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                  overflowWrap: "anywhere",
                  lineHeight: 1.4,
                }}
              >
                {description || `Photo by ${fullName(author)}`}
              </Link>
              <Typography variant="body2" color="text.secondary" mt={0.25}>
                {fullName(author)}, {plural(likeCount, "like")}
              </Typography>
            </Box>
            {picturePath && (
              <Box
                component="img"
                src={assetUrl(picturePath)}
                alt=""
                loading="lazy"
                width={56}
                height={56}
                borderRadius={1}
                flexShrink={0}
                sx={{ objectFit: "cover" }}
              />
            )}
          </Box>
        ))}
      </Box>
    </Panel>
  );
};

export default PopularPosts;
