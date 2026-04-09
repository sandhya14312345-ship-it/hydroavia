
import { apiConfiguration } from "../apiConfiguration";

apiConfiguration.injectEndpoints({

    endpoints(build) {
        return {
            getrolelist: build.query({
                query: (reqdata) => ({
                    url: "/role/rolelist",
                    method: "get",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    params: reqdata

                }),

                providesTags: [{ type: "role", id: "rolelist" }],
            }),
            roledetails: build.query({
                query: (roleID) => ({
                    url: `/role/${roleID}`,
                    method: "get",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    data: {
                        roleID,
                    },
                }),

                providesTags: [{ type: "role", id: "roleDetails" }],
            }),
            getroleschema: build.query({
                query: (roleID) => ({
                    url: "/role/roleschema",
                    method: "get",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    data: {
                        roleID,
                    },
                }),

                providesTags: [{ type: "role", id: "roleDetails" }],
            }),
            createrole: build.mutation({
                query: (body) => ({
                    url: "/role/createrole",
                    method: "post",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    data: body,
                }),

                invalidatesTags: [{ type: "role", id: "rolelist" }],
            }),
            roleupdate: build.mutation({
                query: (body) => ({
                    url: "/role/updaterole",
                    method: "post",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    data: body,
                }),

                invalidatesTags: (result, error, arg) => {
                    console.log(result)
                    if (result?.status) {
                        if (result?.userRole) {
                            return [
                                { type: "role", id: "rolelist" },
                                { type: "role", id: "roleDetails" }


                            ];
                        } else {
                            return [
                                { type: "role", id: "rolelist" },
                                { type: "role", id: "roleDetails" }
                            ];
                        }
                    } else {
                        return [];
                    }
                },
            }),

        };
    },
});

export const {
    useGetrolelistQuery,
    useRoledetailsQuery,
    useGetroleschemaQuery,
    useCreateroleMutation,
    useRoleupdateMutation
} = apiConfiguration;
