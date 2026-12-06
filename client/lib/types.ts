export interface User {
  id: string;
  name: string;
  email: string;
  role: "member" | "admin";
  createdAt?: string;
  profileImage?: string;
}

export interface Sale {
  id: string;
  userId: string;
  userName: string;
  date: string;
  day: string;
  cups: number;
  pricePerCup: number;
  total: number;
  note: string;
  familyEntries: FamilyTeaEntry[];
}

export interface FamilyTeaEntry {
  familyName: string;
  cups: number;
  paymentStatus: "paid" | "loan";
  loanPaid: boolean;
}

export interface Issue {
  id: string;
  userId: string;
  userName: string;
  message: string;
  reply: string;
  attachment: IssueAttachment | null;
  status: "Open" | "Replied";
  senderRole: "member" | "admin";
  createdAt: string;
  adminSeenAt: string | null;
}

export interface IssueAttachment {
  fileName: string;
  mimeType: "image/jpeg" | "image/png" | "image/webp" | "application/pdf";
  sizeBytes: number;
}

export interface IssueAttachmentUpload extends IssueAttachment {
  dataUrl: string;
}

export interface Announcement {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  isRead: boolean;
  readCount: number;
  reactionCounts: { like: number; love: number };
  currentReaction: "like" | "love" | null;
}

export interface AdminAnnouncement extends Announcement {
  readByCount: number;
  readers: { id: string; name: string; email: string }[];
  reactions: { userId: string; userName: string; type: "like" | "love" }[];
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
  readAt: string | null;
}

export interface ManagedLeader {
  id: string;
  name: string;
  role: string;
  imageUrl: string;
  sortOrder: number;
  active: boolean;
}

export interface ManagedTestimonial {
  id: string;
  name: string;
  role: string;
  quote: string;
  imageUrl: string;
  sortOrder: number;
  active: boolean;
}

export interface SiteContent {
  key: string;
  heroTag: string;
  heroTitle: string;
  heroDescription: string;
  aboutEyebrow: string;
  aboutTitle: string;
  aboutText: string;
  purposeEyebrow: string;
  purposeTitle: string;
  purposeText: string;
  footerText: string;
}

export interface PublicContent {
  site: SiteContent;
  leaders: ManagedLeader[];
  testimonials: ManagedTestimonial[];
}
