import mongoose from "mongoose";
const { Schema } = mongoose;
/* =========================
   Sub Schemas
========================= */

const phoneSchema = new Schema(
    {
        DNDStatus: { type: String, default: "" },
        circle: { type: String, default: "" },
        operator: { type: String, default: "" },
        phone: { type: String, default: "" },
        internationalPhoneCode: { type: String, default: "" }
    },
    { _id: false }
);

const passTrackSchema = new Schema(
    {
        pass: { type: String, required: true },
        createdAt: { type: Date, default: Date.now }
    },
    { _id: true }
);

const countrySchema = new Schema(
    {
        origin: { type: String },
        name: { type: String }
    },
    { _id: false }
);

const timingSchema = new Schema(
    {
        startTime: { type: String },
        endTime: { type: String }
    },
    { _id: false }
);

const weeklyHoursSchema = new Schema(
    {
        day: { type: String },
        timings: [timingSchema]
    },
    { _id: false }
);

const businessHoursSchema = new Schema(
    {
        startTime: { type: String, default: "" },
        endTime: { type: String, default: "" },
        format: { type: String },
        durationInHours: { type: String, default: "" },
        includeWeekends: { type: Boolean, default: false },
        includeHolidays: { type: Boolean, default: false },
        includeAllDayEvents: { type: Boolean, default: true }
    },
    { _id: false }
);

const calendarSettingsSchema = new Schema(
    {
        timeZone: { type: String },
        timeZoneName: { type: String },
        timeZoneFullName: { type: String },
        weeklyHours: [weeklyHoursSchema],
        businessHours: [businessHoursSchema],
        breakHours: { type: [Schema.Types.Mixed], default: [] },
        holidays: { type: [Schema.Types.Mixed], default: [] },
        weekends: [{ type: String }]
    },
    { _id: false }
);

/* =========================
   Main User Schema
========================= */

const userSchema = new Schema(
    {
        betaAccess: { type: Boolean, default: false },

        email: {
            type: String,
            required: true,
            lowercase: true,
            index: true
        },

        hashed_password: { type: String, required: true },
        salt: { type: String },

        invitations: { type: String, default: "" },
        mobileno: { type: String, default: "" },
        name: { type: String },
        otp: { type: String, default: "" },
        provider: { type: String, default: "" },

        role: { type: String, default: "" },
        roleID: { type: Schema.Types.ObjectId, },

        jobTitle: { type: String, default: "" },
        userCode: { type: String, default: "" },
        username: { type: String },

        companyID: { type: Schema.Types.ObjectId, ref: "Company" },

        Phone: phoneSchema,

        mobileenabled: { type: Boolean, default: false },
        folderSource: { type: String, default: "" },

        passTrack: [passTrackSchema],

        loginCount: { type: Number, default: 0 },
        loginAttempts: { type: Number, default: 0 },

        lastLoginAt: { type: Date, default: "" },
        lastActiveAt: { type: Date, default: "" },

        deactivated: { type: Boolean, default: false },
        deactivatedAt: { type: Date, default: "" },

        partnerAdmin: { type: Boolean, default: false },

        profileImage: { type: String, default: "" },
        userColor: { type: String },

        country: { type: String },
        countryCode: { type: String },

        timeZone: { type: String },
        timeZoneName: { type: String },
        timeZoneFullName: { type: String },

        languageCode: { type: String },
        dateFormat: { type: String },

        lastLoginRegion: { type: String, default: "" },

        locations: { type: [Schema.Types.Mixed], default: [] },

        createdByID: { type: Schema.Types.ObjectId },
        createdBy: { type: String, ref: "User" },

        calendarSettings: {
            type: calendarSettingsSchema,
            default: {
                timeZone: "",
                timeZoneName: "",
                timeZoneFullName: "",
                weeklyHours: [],
                businessHours: [],
                breakHours: [],
                holidays: [],
                weekends: []
            }
        }
    },
    {
        timestamps: true, // handles createdAt & updatedAt
        versionKey: "__v"
    }
);

export function getUserModel(collectionName) {
    console.log(collectionName)
    return mongoose.model(
        collectionName,
        userSchema,
        collectionName
    );
}