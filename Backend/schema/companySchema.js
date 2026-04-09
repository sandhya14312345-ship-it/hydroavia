import mongoose from "mongoose";

const { Schema, model } = mongoose;

/* Language Schema */
const LanguageSchema = new Schema({
  language: { type: String },
  languageCode: { type: String },
  primary: { type: Boolean, default: false }
});

/* Theme Schema */
const ThemeSchema = new Schema({
  landingPageImage: { type: String },
  themeColor: { type: String },
  favicon: { type: String }
});

/* Company Profile Schema */
const CompanyProfileSchema = new Schema({
  companyName: { type: String },
  companyCode: { type: String },
  companyDescription: { type: String },
  companyDomain: [{ type: String }],
  companyLocations: [{ type: String }],
  regions: [{ type: String }],
  country: { type: String },
  countryCode: { type: String },
  continent: { type: String },
  internationalPhoneCode: { type: String },

  languages: [LanguageSchema],

  companyURL: { type: String },
  companyType: { type: String },
  companyLogo: { type: String },
  companyMinifiedLogo: { type: String },

  noOfUsers: { type: Number, default: 0 },

  adminUsers: [{ type: Schema.Types.ObjectId, ref: "User" }],

  defaultTimeZone: { type: String },
  defaultTimeZoneName: { type: String },
  defaultTimeZoneFullName: { type: String },
  defaultTimeFormat: { type: String },
  defaultDateFormat: { type: String },
  defaultLanguageCode: { type: String },

  theme: ThemeSchema
});

/* Collections Schema */
const CollectionsSchema = new Schema({
  users: { type: String },
  roles: { type: String },
  projects: { type: String },
  missions: { type: String },
  tasks: { type: String },
  folderPath: { type: String }
});

/* Product Settings */
const ProductSettingsSchema = new Schema({
  productDomain: { type: String }
});

/* Main Settings Schema */
const CompanySchema = new Schema(
  {
    productSettings: ProductSettingsSchema,
    collections: CollectionsSchema,
    companyProfile: CompanyProfileSchema
  },
  {
    timestamps: true
  }
);

export default model("companies", CompanySchema);