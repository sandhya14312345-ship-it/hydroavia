/*
import { apiConfiguration } from "../apiConfiguration";

apiConfiguration.injectEndpoints({

    endpoints(build) {
        return {
            getMissionsList: build.query({
                query: () => ({
                    url: "/missions/missionslist",
                    method: "get",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    data: {

                    },
                }),

                providesTags: [{ type: "missions", id: "missionslist" }],
            }),
            createMission: build.mutation({
                query: (body) => ({
                    url: "/missions/createmission",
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
    useGetMissionsListQuery,
    useCreateMissionMutation
} = apiConfiguration;
*/

// src/services/missionservice.jsx  (frontend RTK Query slice)
import { apiConfiguration } from "../apiConfiguration";

apiConfiguration.injectEndpoints({
    endpoints(build) {
        return {
            // ── Existing ────────────────────────────────────────────────────────
            getMissionsList: build.query({
                query: () => ({
                    url: "/missions/missionslist",
                    method: "get",
                    headers: { "Content-Type": "application/json" },
                }),
                providesTags: [{ type: "missions", id: "missionslist" }],
            }),

            createMission: build.mutation({
                query: (body) => ({
                    url: "/missions/createmission",
                    method: "post",
                    headers: { "Content-Type": "application/json" },
                    data: body,
                }),
                invalidatesTags: [{ type: "missions", id: "missionslist" }],
            }),

            // ── New: full mission document with per-file detections ─────────────
            // Returns: { status, result: { _id, name, missionFiles: [...], AIDetectedMilestones: {...} } }
            getMissionDetails: build.query({
                query: (missionId) => ({
                    url: `/missions/details/${missionId}`,
                    method: "get",
                    headers: { "Content-Type": "application/json" },
                }),
                // Cache per missionId so different missions don't share the same entry
                providesTags: (result, error, missionId) => [
                    { type: "missions", id: missionId },
                ],
            }),

            // ── New: cameras.json for a mission (positions + rotations) ─────────
            // Returns: { status, cameras: [ { id, img_name, width, height,
            //   position: [x,y,z], rotation: [[…],[…],[…]], fx, fy } ] }
            getMissionCameras: build.query({
                query: (missionId) => ({
                    url: `/missions/cameras/${missionId}`,
                    method: "get",
                    headers: { "Content-Type": "application/json" },
                }),
                providesTags: (result, error, missionId) => [
                    { type: "missionCameras", id: missionId },
                ],
            }),
        };
    },
});

export const {
    useGetMissionsListQuery,
    useCreateMissionMutation,
    useGetMissionDetailsQuery,
    useGetMissionCamerasQuery,
} = apiConfiguration;
