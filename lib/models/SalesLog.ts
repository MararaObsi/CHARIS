import mongoose, { Schema, model, models } from "mongoose";

export type DayOfWeek = "Monday" | "Tuesday" | "Thursday" | "Friday" | "Saturday";

export interface ISalesLog {
  userId: mongoose.Types.ObjectId | string;
  date: string;
  dayOfWeek: DayOfWeek;
  cupsSold: number;
  unitPriceAtTime: number;
  totalRevenue: number;
  notes?: string;
  createdAt?: Date;
}

const SalesLogSchema = new Schema<ISalesLog>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    date: { type: String, required: true },
    dayOfWeek: {
      type: String,
      enum: ["Monday", "Tuesday", "Thursday", "Friday", "Saturday"],
      required: true,
    },
    cupsSold: { type: Number, required: true, min: 0 },
    unitPriceAtTime: { type: Number, required: true, min: 0 },
    totalRevenue: { type: Number, required: true, min: 0 },
    notes: { type: String },
  },
  { timestamps: true },
);

export const SalesLogModel = models.SalesLog || model<ISalesLog>("SalesLog", SalesLogSchema);

export default SalesLogModel;
