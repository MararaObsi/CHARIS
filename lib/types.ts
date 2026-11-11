export type UserRole = "staff" | "auditor";

export type ExpenseStatus = "Pending" | "Approved" | "Reimbursed";

export type DayKey = "Monday" | "Tuesday" | "Thursday" | "Friday" | "Saturday";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  image?: string;
}

export interface SalesLog {
  id: string;
  userId: string;
  userName: string;
  date: string;
  dayOfWeek: DayKey;
  cupsSold: number;
  unitPriceAtTime: number;
  totalRevenue: number;
  notes?: string;
}

export interface Expense {
  id: string;
  userId: string;
  userName: string;
  date: string;
  amount: number;
  description: string;
  receiptUrl?: string;
  status: ExpenseStatus;
  reimbursedAt?: string;
}

export interface BusinessSettings {
  businessName: string;
  currentTeaPrice: number;
  activeDays: DayKey[];
}
