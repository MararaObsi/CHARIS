import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ["member", "admin"], default: "member" },
    profileImage: { type: String, default: "", maxlength: 550000 },
  },
  { timestamps: true },
);

const familyTeaEntrySchema = new mongoose.Schema(
  {
    familyName: { type: String, required: true, trim: true, maxlength: 120 },
    cups: { type: Number, required: true, min: 0 },
    paymentStatus: { type: String, enum: ["paid", "loan"], default: "paid" },
    loanPaid: { type: Boolean, default: false },
  },
  { _id: false },
);

const saleSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    date: { type: String, required: true },
    day: { type: String, required: true, enum: ["Monday", "Tuesday", "Thursday", "Friday", "Saturday"] },
    cups: { type: Number, required: true, min: 0 },
    pricePerCup: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
    note: { type: String, trim: true, maxlength: 500, default: "" },
    familyEntries: { type: [familyTeaEntrySchema], default: [] },
  },
  { timestamps: true },
);
saleSchema.index({ userId: 1, date: 1 }, { unique: true });

const issueAttachmentSchema = new mongoose.Schema(
  {
    fileName: { type: String, required: true, trim: true, maxlength: 150 },
    mimeType: { type: String, required: true, enum: ["image/jpeg", "image/png", "image/webp", "application/pdf"] },
    sizeBytes: { type: Number, required: true, min: 1, max: 3 * 1024 * 1024 },
    dataUrl: { type: String, required: true, maxlength: 4200000 },
  },
  { _id: false },
);

const issueSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    message: { type: String, trim: true, maxlength: 2000, default: "" },
    attachment: { type: issueAttachmentSchema, default: null },
    reply: { type: String, trim: true, maxlength: 2000, default: "" },
    status: { type: String, enum: ["Open", "Replied"], default: "Open" },
    senderRole: { type: String, enum: ["member", "admin"], default: "member" },
    adminSeenAt: { type: Date, default: null },
    hiddenFor: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true },
);

const announcementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    message: { type: String, required: true, trim: true, maxlength: 4000 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    reactions: [{
      userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
      type: { type: String, enum: ["like", "love"], required: true },
    }],
  },
  { timestamps: true },
);

const contactMessageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    readAt: { type: Date, default: null },
  },
  { timestamps: true },
);

const settingsSchema = new mongoose.Schema({
  key: { type: String, unique: true, default: "charis" },
  teaPrice: { type: Number, default: 15, min: 0.01 },
});

const leaderSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    role: { type: String, required: true, trim: true, maxlength: 160 },
    imageUrl: { type: String, trim: true, maxlength: 2000, default: "" },
    imagePublicId: { type: String, trim: true, maxlength: 500, default: "" },
    sortOrder: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const testimonialSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    role: { type: String, required: true, trim: true, maxlength: 160 },
    quote: { type: String, required: true, trim: true, maxlength: 500 },
    imageUrl: { type: String, trim: true, maxlength: 2000, default: "" },
    imagePublicId: { type: String, trim: true, maxlength: 500, default: "" },
    sortOrder: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const siteContentSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, default: "charis" },
    heroTag: { type: String, default: "Amantii, michummaa fi tajaajila keessatti waliin", maxlength: 180 },
    heroTitle: { type: String, default: "WELCOME TO CHARIS", maxlength: 180 },
    heroDescription: { type: String, default: "Mana simannaa barattoota FOCUS JIT kan isaan amantiidhaan itti guddatan, michummaa cimaa itti ijaarratan, akkasumas waliin ta'anii hawaasa mooraa isaanii itti tajaajilan.", maxlength: 1000 },
    aboutEyebrow: { type: String, default: "Waa'ee CHARIS", maxlength: 180 },
    aboutTitle: { type: String, default: "Amantii, Michummaa, fi Kaayyoo.", maxlength: 180 },
    aboutText: { type: String, default: "CHARIS bakka itti ijoolleen FOCUS JIT keessatti argaman wal argan, Bible study fi meeting family itti gaggeeffamuudha.", maxlength: 1500 },
    purposeEyebrow: { type: String, default: "KAAYYOO CHARIS", maxlength: 180 },
    purposeTitle: { type: String, default: "Tokkummaan keenya humna keenya.", maxlength: 180 },
    purposeText: { type: String, default: "Amantii keessatti guddanna, michummaa keessatti jabaanna, tajaajila keessatti mul'anna.", maxlength: 1000 },
    footerText: { type: String, default: "Tokkummaa barattoota FOCUS JIT—amantiidhaan guddachuu, michummaa hiika qabu ijaaruu, fi kaayyoodhaan tajaajiluu.", maxlength: 1000 },
  },
  { timestamps: true },
);

export const User = mongoose.models.User || mongoose.model("User", userSchema);
export const Sale = mongoose.models.SalesLog || mongoose.model("SalesLog", saleSchema);
export const Issue = mongoose.models.Issue || mongoose.model("Issue", issueSchema);
export const Announcement = mongoose.models.Announcement || mongoose.model("Announcement", announcementSchema);
export const ContactMessage = mongoose.models.ContactMessage || mongoose.model("ContactMessage", contactMessageSchema);
export const Settings = mongoose.models.Settings || mongoose.model("Settings", settingsSchema);
export const Leader = mongoose.models.Leader || mongoose.model("Leader", leaderSchema);
export const Testimonial = mongoose.models.Testimonial || mongoose.model("Testimonial", testimonialSchema);
export const SiteContent = mongoose.models.SiteContent || mongoose.model("SiteContent", siteContentSchema);
