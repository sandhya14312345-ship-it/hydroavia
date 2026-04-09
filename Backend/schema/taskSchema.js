import mongoose from "mongoose";

const { Schema, Types } = mongoose;

/* ===================== Comment Schema ===================== */
const CommentSchema = new Schema(
    {
        comment: { type: String, required: true, default: "" },
        userID: { type: Types.ObjectId, ref: "User", required: true },
        commentedAt: { type: Date, default: Date.now }
    },
    { _id: false }
);

/* ===================== Task Schema ===================== */
const TaskSchema = new Schema(
    {
        mission: { type: Types.ObjectId, ref: "Mission", required: true },
        project: { type: Types.ObjectId, ref: "Project", required: true },

        taskName: { type: String, required: true, trim: true },
        taskID: { type: String, required: true, unique: true },

        assignedID: { type: Types.ObjectId, ref: "User", default: null },
        assignedBy: { type: Types.ObjectId, ref: "User", default: null },

        location: { type: Schema.Types.Mixed, default: null },

        attachments: { type: [String], default: [] },

        description: { type: String, default: "" },

        comments: { type: [CommentSchema], default: [] },

        status: {
            type: String,
            enum: ["Pending", "In Progress", "Completed", "Blocked", "New"],
            default: "New"
        },
        priority: {
            type: String,
            enum: [
                "normal",
                "critical",
                "low",
                "issuse",
                "medium"
            ],
            default: "normal"
        },

        statusUpdatedBy: { type: Types.ObjectId, ref: "User", default: null },

        startedAt: { type: Date, default: null },
        endedAt: { type: Date, default: null },

        workProgress: { type: Number, min: 0, max: 100, default: 0 },
        totalHours: { type: Number, default: 0 },
        spentHours: { type: Number, default: 0 },

        createdBy: { type: Types.ObjectId, ref: "User", required: true },
        updatedBy: { type: Types.ObjectId, ref: "User", default: null }
    },
    {
        timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" }
    }
);

/* ===================== PRE-VALIDATE (CREATE / SAVE) ===================== */
TaskSchema.pre("validate", function () {
    const toNull = [
        "assignedID",
        "assignedBy",
        "statusUpdatedBy",
        "updatedBy",
        "startedAt",
        "endedAt"
    ];

    toNull.forEach(f => {
        if (this[f] === "") this[f] = null;
    });

    if (this.workProgress === "") this.workProgress = 0;
    if (this.totalHours === "") this.totalHours = 0;
    if (this.spentHours === "") this.spentHours = 0;

    if (this.comments === "") this.comments = [];
    if (this.attachments === "") this.attachments = [];
});

/* ===================== PRE-UPDATE (QUERY MIDDLEWARE) ===================== */
TaskSchema.pre(
    ["updateOne", "findOneAndUpdate", "updateMany"],
    function () {
        const update = this.getUpdate();
        if (!update) return;

        const toNull = [
            "assignedID",
            "assignedBy",
            "statusUpdatedBy",
            "updatedBy",
            "startedAt",
            "endedAt"
        ];

        toNull.forEach(f => {
            if (update[f] === "") update[f] = null;
            if (update.$set?.[f] === "") update.$set[f] = null;
        });

        ["workProgress", "totalHours", "spentHours"].forEach(f => {
            if (update[f] === "") update[f] = 0;
            if (update.$set?.[f] === "") update.$set[f] = 0;
        });

        ["comments", "attachments"].forEach(f => {
            if (update[f] === "") update[f] = [];
            if (update.$set?.[f] === "") update.$set[f] = [];
        });
    }
);

/* ===================== MODEL ===================== */
export function getTaskModel(collectionName) {
    return mongoose.model(collectionName, TaskSchema, collectionName);
}
