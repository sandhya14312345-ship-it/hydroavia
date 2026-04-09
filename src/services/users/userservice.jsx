
import { apiConfiguration } from "../apiConfiguration";

apiConfiguration.injectEndpoints({

    endpoints(build) {
        return {
            getuserlist: build.query({
                query: (reqdata) => ({
                    url: "/user/userlist",
                    method: "get",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    params: reqdata,
                }),

                providesTags: [{ type: "users", id: "userlist" }],
            }),
            createuser: build.mutation({
                query: (body) => ({
                    url: "/user/createuser",
                    method: "post",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    data: body,
                }),

                invalidatesTags: [{ type: "users", id: "userlist" }],
            }),
            getTimezoneList: build.query({
                query: () => ({
                    url: "/timezone/getTimezoneList",
                    method: "get",
                    headers: {
                        "Content-Type": "application/json",
                    },
                }),

            }),

            getUserRoleList: build.query({
                query: () => ({
                    url: "/useroleslist",
                    method: "get",
                    headers: {
                        "Content-Type": "application/json",
                    },
                }),
            }),
            getPageUserDetails: build.query({
                query: (userID) => ({
                    url: "/user/usersdetails/" + userID,
                    method: "get",
                    headers: {
                        "Content-Type": "application/json",
                    },

                }),
                providesTags: (result, error, arg) => [
                    { type: "users", id: "userDetails" },
                ],
            }),
            updateUserPersonalDetails: build.mutation({
                query: (body) => ({
                    url: "/user/updateuserpersonaldetails",
                    method: "post",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    data: body,
                }),

                invalidatesTags: [{ type: "users", id: "userDetails" }],
            }),
            updateUserPassword: build.mutation({
                query: (body) => ({
                    url: "/user/updateuserpassword",
                    method: "post",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    data: body,
                }),
            }),
            userResetPassword: build.mutation({
                query: (body) => ({
                    url: "/user/userResetPassword",
                    method: "post",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    data: body,
                }),
                invalidatesTags: (result, error, arg) => {
                    return result?.status
                        ? [{ type: "userslist", id: "getUserdetails" }, { type: "userslist", id: "USERSLIST" }]
                        : [];
                },
            }),
            userDeactive: build.mutation({
                query: (body) => ({
                    url: "/user/userdeactive",
                    method: "post",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    data: body,
                }),
                invalidatesTags: (result, error, arg) => {
                    return result?.status
                        ? [{ type: "user", id: "getUserdetails" }, { type: "user", id: "USERSLIST" }]
                        : [];
                },
            })

        };
    },
});

export const {
    useGetuserlistQuery,
    useCreateuserMutation,
    useGetTimezoneListQuery,
    useGetUserRoleListQuery,
    useGetPageUserDetailsQuery,
    useUpdateUserPersonalDetailsMutation,
    useUpdateUserPasswordMutation,
    useUserResetPasswordMutation,
    useUserDeactiveMutation
} = apiConfiguration;
