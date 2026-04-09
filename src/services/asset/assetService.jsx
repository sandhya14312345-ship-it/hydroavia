
import { apiConfiguration } from "../apiConfiguration";

apiConfiguration.injectEndpoints({

    endpoints(build) {
        return {
            getAssetsList: build.query({
                query: () => ({
                    url: "/asset/assetslist",
                    method: "get",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    data: {

                    },
                }),

                providesTags: [{ type: "missions", id: "missionslist" }],
            }),
            createAsset: build.mutation({
                query: (body) => ({
                    url: "/asset/createasset",
                    method: "post",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    data: body,
                }),

                invalidatesTags: [{ type: "missions", id: "missionslist" },],
            })

        };
    },
});

export const {
    useGetAssetsListQuery,
    useCreateAssetMutation
} = apiConfiguration;
