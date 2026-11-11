import { Schema, model, models } from "mongoose";

export type ExpenseStatus = "Pending" | "Approved" | "Reimbursed";

export interface IExpense {
  userId: Schema.Types.ObjectId | string;
  date: string;
  amount: number;
  description: string;
  receiptUrl?: string;
  status: ExpenseStatus;
  reimbursedAt?: Date;
  createdAt?: Date;
}

const ExpenseSchema = new Schema<IExpense>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    date: { type: String, required: true },
    amount: { type: Number, required: true, min: 0 },
    description: { type: String, required: true },
    receiptUrl: { type: String },
    status: {
      type: String,
      enum: ["Pending", "Approved", "Reimbursed"],
      default: "Pending",
    },
    reimbursedAt: { type: Date },
  },
  { timestamps: true },
);

export const ExpenseModel = models.Expense || model<IExpense>("Expense", ExpenseSchema);

export default ExpenseModel;
