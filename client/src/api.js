import { useCallback } from "react";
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
