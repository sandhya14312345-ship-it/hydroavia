import { createApi } from "@reduxjs/toolkit/query/react";

import axiosBaseQuery from "./axiosBaseQuery";

export const apiConfiguration = createApi({
    reducerPath: "apiConfiguration",
    baseQuery: axiosBaseQuery({
        // baseUrl: import.meta.env.VITE_BASE_URL,
        // baseUrl: "http://" +window.location.host + "/v4/webapi",
        baseUrl: window.location.origin + "/v1/webapi",
        prepareHeaders: (headers, { getState }) => {
            // const token = (getState()).useToken.access?.token;
            const token = getState().auth.token;

            if (token) headers.set("authorization", `Bearer ${token}`);
            return headers;
        },
    }),
    tagTypes: [],
    endpoints: (builder) => ({}),
});
