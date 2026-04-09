
import { apiConfiguration } from "../apiConfiguration";

apiConfiguration.injectEndpoints({

    endpoints(build) {
        return {

            updateCompanyThemes: build.mutation({
                query: (body) => ({
                    url: "/theme/updatetheme",
                    method: "post",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    data: body,
                }),

                invalidatesTags: [{ type: "company", id: "companydetails" },],
            })

        };
    },
});

export const {

    useUpdateCompanyThemesMutation
} = apiConfiguration;
