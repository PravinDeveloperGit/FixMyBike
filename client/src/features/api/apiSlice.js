import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const rawBaseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  prepareHeaders: (headers, { getState }) => {
    const token = getState().auth?.token || localStorage.getItem('token');
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

// Wrap to support FormData (skip Content-Type so browser sets multipart boundary)
const customBaseQuery = async (args, api, extraOptions) => {
  if (args.body instanceof FormData) {
    const { getState } = api;
    const token = getState().auth?.token || localStorage.getItem('token');
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    const url = typeof args === 'string' ? args : args.url;
    const method = args.method || 'GET';

    try {
      const res = await fetch(`${baseUrl}${url}`, {
        method,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: args.body,
      });
      const data = await res.json();
      if (!res.ok) return { error: { status: res.status, data } };
      return { data };
    } catch (e) {
      return { error: { status: 'FETCH_ERROR', error: e.message } };
    }
  }
  return rawBaseQuery(args, api, extraOptions);
};

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: customBaseQuery,
  tagTypes: ['User', 'Booking', 'Mechanic'],
  endpoints: (builder) => ({}),
});
