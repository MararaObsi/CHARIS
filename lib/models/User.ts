import mongoose, { Schema, model, models } from "mongoose";

export interface IUser {
  name: string;
  email: string;
  password?: string;
  image?: string;
  role: "staff" | "auditor";
  createdAt?: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String },
    image: { type: String },
    role: { type: String, enum: ["staff", "auditor"], default: "staff" },
  },
  { timestamps: true },
);

export const UserModel = models.User || model<IUser>("User", UserSchema);

export default UserModel;
