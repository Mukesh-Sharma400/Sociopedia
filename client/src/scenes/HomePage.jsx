import { useState } from "react";
import { Box, Tab, Tabs } from "@mui/material";
import PostFeed from "components/PostFeed";

const HomePage = () => {
  const [feed, setFeed] = useState("all");

  return (
    <Box>
      <Tabs
        value={feed}
        onChange={(event, value) => setFeed(value)}
        aria-label="Which posts to show"
        sx={{ mb: 2 }}
      >
        <Tab value="all" label="Everyone" />
        <Tab value="friends" label="Friends" />
      </Tabs>
      <PostFeed
        query={`feed=${feed}`}
        canPost
        emptyText={
          feed === "friends"
            ? "Posts by you and your friends show up here."
            : "Nobody has posted yet. Be the first."
        }
      />
    </Box>
  );
};

export default HomePage;
