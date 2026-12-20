import { useEffect, useState } from "react";
import { TextField, Typography } from "@mui/material";
import { useSearchParams } from "react-router-dom";
import { useFetch } from "api";
import Panel from "components/Panel";
import Status from "components/Status";
import UserList from "components/UserList";

const SearchPage = () => {
  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";
  const [text, setText] = useState(query);
  const { data: users, error } = useFetch(
    `/users/search?q=${encodeURIComponent(query)}`
  );

  // Searches once the typing pauses.
  useEffect(() => {
    const value = text.trim();
    if (value === query) return;
    const timer = setTimeout(
      () => setParams(value ? { q: value } : {}, { replace: true }),
      300
    );
    return () => clearTimeout(timer);
  }, [text, query, setParams]);

  return (
    <Panel>
      <Typography variant="h1" mb={2}>
        Search
      </Typography>
      <TextField
        type="search"
        label="Name"
        fullWidth
        autoFocus
        value={text}
        onChange={(event) => setText(event.target.value)}
        sx={{ mb: 2.5 }}
      />
      {users?.length ? (
        <UserList users={users} />
      ) : (
        <Status error={error} isLoading={!users}>
          {query
            ? `Nobody called "${query}" is here.`
            : "Find people by their first or last name."}
        </Status>
      )}
    </Panel>
  );
};

export default SearchPage;
