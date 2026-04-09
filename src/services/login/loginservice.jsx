
import { apiConfiguration } from "../apiConfiguration";

apiConfiguration.injectEndpoints({

    endpoints(build) {
        return {
            login: build.mutation({
                query: (body) => ({
                    url: "/login",
                    method: "post",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    data: body,
                }),

                invalidatesTags: [{ type: "login", id: "login" }],
            }),
            getUserDetails: build.query({
                query: () => ({
                    url:
                        //  'user/getUserDetails'
                        "/user/getUserDetails",
                    method: "get",
                    headers: {
                        "Content-Type": "application/json",
                    },
                }),
                providesTags: (result, error, arg) => [
                    { type: "User", id: "getUserDetails" },
                ],
            })

        };
    },
});

export const {
    useGetlayerslistQuery,
    useGetUserDetailsQuery
} = apiConfiguration;
