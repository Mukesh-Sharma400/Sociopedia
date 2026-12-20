import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setLogout } from "state";

export const API_URL =
  process.env.REACT_APP_API_URL ||
  "https://sociopedia-backend-a9n5.onrender.com";

export const assetUrl = (name) =>
  `${API_URL}/assets/${encodeURIComponent(name)}`;

/* Resolves to the response's JSON, or throws an Error with a readable message */
export const request = async (path, options) => {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, options);
  } catch {
    throw new Error("Can't reach the server. Please try again in a minute.");
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(
      data?.message || "Something went wrong. Please try again."
    );
    error.status = response.status;
    throw error;
  }
  return data;
};

/* Options for a request that sends JSON */
export const json = (method, body) => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

/* request() for logged-in users. Logs out when the session is no longer valid */
export const useApi = () => {
  const dispatch = useDispatch();
  const token = useSelector((state) => state.token);

  return useCallback(
    async (path, options = {}) => {
      try {
        return await request(path, {
          ...options,
          headers: { ...options.headers, Authorization: `Bearer ${token}` },
        });
      } catch (error) {
        if (error.status === 401) dispatch(setLogout());
        throw error;
      }
    },
    [dispatch, token]
  );
};

/* Loads a path when it changes. data is null until it has arrived */
export const useFetch = (path) => {
  const api = useApi();
  const [state, setState] = useState({ path, data: null, error: "" });

  useEffect(() => {
    let isCurrent = true;
    setState({ path, data: null, error: "" });
    api(path)
      .then((data) => isCurrent && setState({ path, data, error: "" }))
      .catch(
        ({ message }) =>
          isCurrent && setState({ path, data: null, error: message })
      );
    return () => {
      isCurrent = false;
    };
  }, [api, path]);

  const setData = useCallback(
    (update) =>
      setState((old) => ({
        ...old,
        data: typeof update === "function" ? update(old.data) : update,
      })),
    []
  );

  // Until the effect has run, the state still belongs to the previous path.
  const isStale = state.path !== path;
  return {
    data: isStale ? null : state.data,
    error: isStale ? "" : state.error,
    setData,
  };
};
