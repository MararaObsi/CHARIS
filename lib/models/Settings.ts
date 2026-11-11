import { Schema, model, models } from "mongoose";

export interface ISettings {
  businessName: string;
  currentTeaPrice: number;
  activeDays: string[];
  updatedAt?: Date;
}

const SettingsSchema = new Schema<ISettings>(
  {
    businessName: { type: String, default: "CHARIS" },
    currentTeaPrice: { type: Number, default: 18 },
    activeDays: {
      type: [String],
      default: ["Monday", "Tuesday", "Thursday", "Friday", "Saturday"],
    },
  },
  { timestamps: true },
);

export const SettingsModel = models.Settings || model<ISettings>("Settings", SettingsSchema);

export default SettingsModel;
