// src/api/apiSlice.js
// If you don't have this file, create it. If you do, just verify it has these settings:

import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const isLocalhost =
  typeof window !== "undefined" && window.location.hostname === "localhost";

const apiBaseUrl = isLocalhost
  ? "http://localhost:5000/api"
  : import.meta.env.VITE_API_URL ||
    "https://shophub-api-production.up.railway.app/api";

const baseQuery = fetchBaseQuery({
  baseUrl: apiBaseUrl.replace(/\/$/, ""),
  credentials: "include", // Important for cookies
  prepareHeaders: (headers, { getState }) => {
    // Get token from Redux state
    const token = getState().auth.token;

    // If we have a token, add it to headers
    if (token) {
      headers.set("authorization", `Bearer ${token}`);
    }

    return headers;
  },
});

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery,
  tagTypes: ["User", "Cart", "Products", "Orders"], // Add tags as needed
  endpoints: () => ({}), // Endpoints will be injected
});
