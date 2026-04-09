
import { apiConfiguration } from "../apiConfiguration";

apiConfiguration.injectEndpoints({

    endpoints(build) {
        return {
            getProjectList: build.query({
                query: () => ({
                    url: "/project/projectlist",
                    method: "get",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    data: {},
                }),

                providesTags: [{ type: "layers", id: "getlayerslist" }],
            })


        };
    },
});

export const {
    useGetProjectListQuery
} = apiConfiguration;
