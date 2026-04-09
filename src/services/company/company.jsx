
import { apiConfiguration } from "../apiConfiguration";

apiConfiguration.injectEndpoints({

    endpoints(build) {
        return {
            getcomapnyschema: build.query({
                query: (companyID) => ({
                    url: "/company/companyschema",
                    method: "get",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    data: {
                        companyID,
                    },
                }),

            }),
            getcomapnydetails: build.query({
                query: (companyID) => ({
                    url: `/company/comapnydetails/${companyID}`,
                    method: "get",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    data: {
                        companyID,
                    },
                }),
                providesTags: [{ type: "company", id: "companydetails" },]

            }),
            getcomapnyslist: build.query({
                query: (companyID) => ({
                    url: "/company/getcomapnyslist",
                    method: "get",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    data: {
                        companyID,
                    },
                }),
                providesTags: [{ type: "company", id: "getcomapnyslist" },]

            }),
            createcompany: build.mutation({
                query: (body) => ({
                    url: "/company/createcompany",
                    method: "post",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    data: body,
                }),

                invalidatesTags: [{ type: "login", id: "login" }],
            })

        };
    },
});

export const {
    useGetcomapnyschemaQuery,
    useGetcomapnydetailsQuery,
    useGetcomapnyslistQuery,
    useCreatecompanyMutation
} = apiConfiguration;
