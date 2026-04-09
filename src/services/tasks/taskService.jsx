
import { apiConfiguration } from "../apiConfiguration";

apiConfiguration.injectEndpoints({

    endpoints(build) {
        return {
            createTask: build.mutation({
                query: (body) => ({
                    url: "/task/createTask",
                    method: "post",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    data: body,
                }),

                invalidatesTags: [{ type: "task", id: "tasklist" },],
            }),
            getTasklist: build.query({
                query: (reqbody) => ({
                    url: "/task/tasklist",
                    method: "get",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    params: reqbody
                }),
                providesTags: (result, error, arg) => [
                    { type: "task", id: "tasklist" },
                ],
            }),
            getTaskDetails: build.query({
                query: (taskID) => ({
                    url: "/task/taskdetails/" + taskID,
                    method: "get",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    
                }),
                providesTags: (result, error, arg) => [
                    { type: "task", id: "taskdetails" },
                ],
            }),
             attachIssuseToTask: build.mutation({
                query: (body) => ({
                    url: "/task/attachIssuseToTask",
                    method: "post",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    data: body,
                }),

                // invalidatesTags: [{ type: "task", id: "tasklist" },],
            }),

        };
    },
});

export const {
    useCreateTaskMutation,
    useGetTasklistQuery,
    useGetTaskDetailsQuery,
    useAttachIssuseToTaskMutation
} = apiConfiguration;
