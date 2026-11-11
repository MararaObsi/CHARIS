import { BusinessSettings, DayKey, Expense, SalesLog, User } from "./types";

export const committeeMembers = [
  {
    name: "Aster Tekle",
    title: "Operations Lead",
    department: "Operations",
    image:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Nadia Bekele",
    title: "Finance Manager",
    department: "Finance",
    image:
      "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Dawit Mulu",
    title: "Customer Experience",
    department: "Service",
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=80",
  },
];

export const mockUsers: User[] = [
  { id: "u1", name: "Selam Hailu", email: "selam@charis.com", role: "staff" },
  { id: "u2", name: "Kebede Teshome", email: "kebede@charis.com", role: "staff" },
  { id: "u3", name: "Hanna Bekele", email: "hanna@charis.com", role: "auditor" },
];

export const activeDays: DayKey[] = ["Monday", "Tuesday", "Thursday", "Friday", "Saturday"];

export const settings: BusinessSettings = {
  businessName: "CHARIS",
  currentTeaPrice: 18,
  activeDays,
};

export const salesLogs: SalesLog[] = [
  {
    id: "s1",
    userId: "u1",
    userName: "Selam Hailu",
    date: "2026-11-02",
    dayOfWeek: "Monday",
    cupsSold: 180,
    unitPriceAtTime: 18,
    totalRevenue: 3240,
    notes: "Strong opening day",
  },
  {
    id: "s2",
    userId: "u1",
    userName: "Selam Hailu",
    date: "2026-11-03",
    dayOfWeek: "Tuesday",
    cupsSold: 200,
    unitPriceAtTime: 18,
    totalRevenue: 3600,
  },
  {
    id: "s3",
    userId: "u2",
    userName: "Kebede Teshome",
    date: "2026-11-05",
    dayOfWeek: "Thursday",
    cupsSold: 165,
    unitPriceAtTime: 18,
    totalRevenue: 2970,
  },
  {
    id: "s4",
    userId: "u2",
    userName: "Kebede Teshome",
    date: "2026-11-06",
    dayOfWeek: "Friday",
    cupsSold: 220,
    unitPriceAtTime: 18,
    totalRevenue: 3960,
  },
  {
    id: "s5",
    userId: "u1",
    userName: "Selam Hailu",
    date: "2026-11-07",
    dayOfWeek: "Saturday",
    cupsSold: 240,
    unitPriceAtTime: 18,
    totalRevenue: 4320,
  },
];

export const expenses: Expense[] = [
  {
    id: "e1",
    userId: "u1",
    userName: "Selam Hailu",
    date: "2026-11-02",
    amount: 90,
    description: "Milk and sugar restock",
    status: "Pending",
  },
  {
    id: "e2",
    userId: "u2",
    userName: "Kebede Teshome",
    date: "2026-11-05",
    amount: 125,
    description: "Cleaning supplies",
    status: "Approved",
  },
  {
    id: "e3",
    userId: "u1",
    userName: "Selam Hailu",
    date: "2026-11-07",
    amount: 150,
    description: "Packaging materials",
    status: "Reimbursed",
    reimbursedAt: "2026-11-08",
  },
];

export const dashboardMetrics = {
  totalCups: 1005,
  grossRevenue: 18090,
  totalExpenses: 365,
  netProfit: 17725,
};

export const weeklyPerformance = [
  { day: "Mon", cups: 180, revenue: 3240 },
  { day: "Tue", cups: 200, revenue: 3600 },
  { day: "Thu", cups: 165, revenue: 2970 },
  { day: "Fri", cups: 220, revenue: 3960 },
  { day: "Sat", cups: 240, revenue: 4320 },
];
