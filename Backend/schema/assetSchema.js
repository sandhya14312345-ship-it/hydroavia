import mongoose from "mongoose";

const { Schema } = mongoose;

const missionSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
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

  },
  {
    timestamps: true, // Automatically adds createdAt & updatedAt
  }
);


/* ===================== MODEL ===================== */
export function getAssetModel(collectionName) {
    return mongoose.model(collectionName, missionSchema, collectionName);
}
