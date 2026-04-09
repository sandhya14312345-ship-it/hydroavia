
import { apiConfiguration } from "../apiConfiguration";

apiConfiguration.injectEndpoints({

    endpoints(build) {
        return {
            getlayerslist: build.query({
                query: (companyID) => ({
                    url: "/layers/getlayerslist",
                    method: "get",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    data: {
                        companyID,
                    },
                }),

                providesTags: [{ type: "layers", id: "getlayerslist" }],
            }),
            createproject: build.mutation({
                query: (body) => ({
                    url: "/layers/createproject",
                    method: "post",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    data: body,
                }),

                invalidatesTags: [{ type: "layers", id: "getlayerslist" }],
            }),
            getlayerdetails: build.query({
                query: (layerID) => ({
                    url: `/layers/layerdetails/${layerID}`,
                    method: "get",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    data: {
                        layerID,
                    },
                }),

                providesTags: [{ type: "layers", id: "getlayerslist" }],
            }),

        };
    },
});

export const {
    useGetlayerslistQuery,
    useCreateprojectMutation,
    useGetlayerdetailsQuery
} = apiConfiguration;
