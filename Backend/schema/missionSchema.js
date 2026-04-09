
import mongoose from "mongoose";

const { Schema } = mongoose;

// Subdocument schema for mission files
const missionFileSchema = new Schema(
  {
    fileName: {
      type: String,
      required: true,
      trim: true,
    },
    filePath: {
      type: String,
      required: true,
    },
    uploadedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false } // Prevent auto _id for subdocuments
);

// Main Mission Schema
const missionSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    projectID: {
      type: Schema.Types.ObjectId,
      ref: "Project", // Reference to Project collection
      required: false,
      index: true,
    },

    owner: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],

    members: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    status: {
      type: String,
      enum: ["active", "inactive", "completed", "archived"],
      default: "active",
    },

    description: {
      type: String,
      trim: true,
    },
     missionLogo: {
      type: String,
      trim: true,
    },

    missionFiles: [missionFileSchema],
  },
  {
    timestamps: true, // Automatically adds createdAt & updatedAt
  }
);


/ ===================== MODEL ===================== /
export function getMissionModel(collectionName) {
    return mongoose.model(collectionName, missionSchema, collectionName);
}



