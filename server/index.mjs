import crypto from "node:crypto";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import cookieParser from "cookie-parser";
import PDFDocument from "pdfkit";
import cloudinary from "./config/cloudinary.mjs";
import { Announcement, ContactMessage, Issue, Leader, Sale, Settings, SiteContent, Testimonial, User } from "./models.mjs";

dotenv.config({ path: fileURLToPath(new URL("../.env.local", import.meta.url)) });

const app = express();
const port = Number(process.env.PORT || process.env.API_PORT || 4000);
const sessionSecret = process.env.SESSION_SECRET;
const cookieName = "charis_session";
const frontendOrigin = process.env.FRONTEND_ORIGIN || "http://localhost:3000";
const openDays = ["Monday", "Tuesday", "Thursday", "Friday", "Saturday"];
const maxProfileImageBytes = 400 * 1024;
const maxManagedImageBytes = 5 * 1024 * 1024;
const maxIssueAttachmentBytes = 3 * 1024 * 1024;
const contactLimitWindowMs = 15 * 60 * 1000;
const contactLimitPerWindow = 5;
const contactAttempts = new Map();

if (!process.env.MONGODB_URI) throw new Error("Set MONGODB_URI in the project-root .env.local file.");
if (!sessionSecret || sessionSecret.length < 32) throw new Error("Set SESSION_SECRET to a private value of at least 32 characters.");
if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD || !process.env.ADMIN_NAME) {
  throw new Error("Set ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD to create your administrator account.");
}
if (process.env.ADMIN_PASSWORD.length < 8) throw new Error("ADMIN_PASSWORD must contain at least 8 characters.");
if (process.env.NODE_ENV === "production" && !frontendOrigin.startsWith("https://")) {
  throw new Error("FRONTEND_ORIGIN must use HTTPS in production.");
}

app.disable("x-powered-by");
app.use(cookieParser());
app.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  const origin = req.get("origin");
  if (origin && origin !== frontendOrigin) return res.status(403).json({ error: "Origin is not allowed." });
  if (origin) {
    res.set("Access-Control-Allow-Origin", origin);
    res.set("Access-Control-Allow-Credentials", "true");
    res.set("Vary", "Origin");
  }
  res.set("Access-Control-Allow-Headers", "Content-Type");
  res.set("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});
app.use(express.json({ limit: "8mb" }));

app.get("/api/health", (_req, res) => res.json({ status: "ok", service: "charis-api" }));

function fail(status, message) {
  const error = new Error(message);
  error.status = status;
  throw error;
}

function asyncRoute(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res)).catch(next);
}

function publicUser(user, includeProfileImage = false) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    ...(includeProfileImage ? { profileImage: user.profileImage || "" } : {}),
  };
}

const defaultLeaders = [
  ["Marara Obsi", "Qarshii qabaa CHARIS", "https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548154/charis/migrated/leaders/marara.jpg"],
  ["Hiskel Dhibera", "Dhimma Bishaanii irratti Hojjeta", "https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548148/charis/migrated/leaders/hiskel.jpg"],
  ["Lense Gudisa", "Dhimma event irratti Hojjetti", "https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548153/charis/migrated/leaders/lense.jpg"],
  ["Galana Mazgabu", "Meeshaalee bituu irratti Hojjeta", "https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548146/charis/migrated/leaders/gelana.png"],
  ["Sena Tsion", "Walitti qabduu CHARIS", "https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548157/charis/migrated/leaders/sena.png"],
  ["Bontu", "Dhimma Event irratti Hojjetti", "https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548145/charis/migrated/leaders/boni.png"],
  ["Lalisa Ragasa", "Gareewwan irratti Hojjeta", "https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548150/charis/migrated/leaders/lalisa.png"],
  ["Kena", "Meeshalee dhuman bituu irratti Hojjetti", "https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548149/charis/migrated/leaders/kena.png"],
  ["Gemechis", "Dhimma Bishaanii Irratti Hojjeta", "https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548147/charis/migrated/leaders/gemechis.png"],
  ["Naife Shelema", "Dhimma event irratti hojjetti", "https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548155/charis/migrated/leaders/naife.png"],
  ["Abdisa", "Itti Aanaa Walitti Qabaa CHARIS", "https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548143/charis/migrated/leaders/abdsia.png"],
  ["Latu", "Barreessituu CHARIS", "https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548151/charis/migrated/leaders/latu.png"],
  ["Samuel", "Qarshii qabaa CHARIS", "https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548156/charis/migrated/leaders/sami.png"],
  ["Ayantu", "Miseensa irratti hojjetti", "https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548144/charis/migrated/leaders/ayu.png"],
];

const defaultTestimonials = [
  ["Samuel Gelalcha", "Leader focus 2017/18", "CHARIS Bakka Jaalalli dhugaan Mullatu", "https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548159/charis/migrated/sami.png"],
  ["Lalisa Fikadu", "Leader focus 2017/18", "CHARIS Dirree Jaalalaa", "https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548142/charis/migrated/lalo.png"],
  ["Bontu Desalegn", "Leader focus 2017/18", "CHARIS a place where feels like a home", "https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548141/charis/migrated/boni.png"],
  ["Bikila Getacho", "Leader focus 2015/16", "Ayyaana Keessatti Wal Argina, Jaalala keessatti wal tiksina", "https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548139/charis/migrated/biko.png"],
];

const defaultSiteContent = {
  key: "charis",
  heroTag: "Amantii, michummaa fi tajaajila keessatti waliin",
  heroTitle: "WELCOME TO CHARIS",
  heroDescription: "Mana simannaa barattoota FOCUS JIT kan isaan amantiidhaan itti guddatan, michummaa cimaa itti ijaarratan, akkasumas waliin ta'anii hawaasa mooraa isaanii itti tajaajilan.",
  aboutEyebrow: "Waa'ee CHARIS",
  aboutTitle: "Amantii, Michummaa, fi Kaayyoo.",
  aboutText: "CHARIS bakka itti ijoolleen FOCUS JIT keessatti argaman wal argan, Bible study fi meeting family itti gaggeeffamuudha.",
  purposeEyebrow: "KAAYYOO CHARIS",
  purposeTitle: "Tokkummaan keenya humna keenya.",
  purposeText: "Amantii keessatti guddanna, michummaa keessatti jabaanna, tajaajila keessatti mul'anna.",
  footerText: "Tokkummaa barattoota FOCUS JIT—amantiidhaan guddachuu, michummaa hiika qabu ijaaruu, fi kaayyoodhaan tajaajiluu.",
};

function publicLeader(leader) {
  const source = leader.toObject ? leader.toObject() : leader;
  return { id: source._id.toString(), name: source.name, role: source.role, imageUrl: source.imageUrl || "", sortOrder: source.sortOrder, active: source.active };
}

function publicTestimonial(testimonial) {
  const source = testimonial.toObject ? testimonial.toObject() : testimonial;
  return { id: source._id.toString(), name: source.name, role: source.role, quote: source.quote, imageUrl: source.imageUrl || "", sortOrder: source.sortOrder, active: source.active };
}

function publicSiteContent(content) {
  const source = content?.toObject ? content.toObject() : content || defaultSiteContent;
  return Object.fromEntries(Object.keys(defaultSiteContent).map((key) => [key, source[key] ?? defaultSiteContent[key]]));
}

function validateManagedImage(value) {
  if (typeof value !== "string") fail(400, "Choose a valid image.");
  const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!match) fail(400, "Images must be JPEG, PNG, or WebP files.");
  const bytes = Buffer.from(match[2], "base64");
  if (bytes.length < 20 || bytes.length > maxManagedImageBytes || bytes.toString("base64") !== match[2]) {
    fail(413, "Images must be valid files no larger than 5 MB.");
  }
  return value;
}

async function uploadManagedImage(dataUrl, folder, previousPublicId = "") {
  if (!dataUrl) return { imageUrl: "", imagePublicId: "" };
  const result = await cloudinary.uploader.upload(validateManagedImage(dataUrl), {
    folder: `charis/${folder}`,
    resource_type: "image",
  });
  if (previousPublicId) {
    await cloudinary.uploader.destroy(previousPublicId, { resource_type: "image", invalidate: true }).catch(() => undefined);
  }
  return { imageUrl: result.secure_url, imagePublicId: result.public_id };
}

async function removeManagedImage(publicId) {
  if (publicId) await cloudinary.uploader.destroy(publicId, { resource_type: "image", invalidate: true }).catch(() => undefined);
}

async function seedManagedContent() {
  if (await Leader.countDocuments() === 0) {
    const records = await Promise.all(defaultLeaders.map(async ([name, role, imageUrl], sortOrder) => {
      if (imageUrl.startsWith("https://")) return { name, role, imageUrl, imagePublicId: "", sortOrder };
      const localPath = fileURLToPath(new URL(`../client/public${imageUrl}`, import.meta.url));
      if (existsSync(localPath)) {
        const upload = await cloudinary.uploader.upload(localPath, { folder: "charis/leaders", resource_type: "image" });
        return { name, role, imageUrl: upload.secure_url, imagePublicId: upload.public_id, sortOrder };
      }
      return { name, role, imageUrl: "", sortOrder };
    }));
    await Leader.insertMany(records);
  }
  if (await Testimonial.countDocuments() === 0) {
    const records = await Promise.all(defaultTestimonials.map(async ([name, role, quote, imageUrl], sortOrder) => {
      if (imageUrl.startsWith("https://")) return { name, role, quote, imageUrl, imagePublicId: "", sortOrder };
      const localPath = fileURLToPath(new URL(`../client/public${imageUrl}`, import.meta.url));
      if (existsSync(localPath)) {
        const upload = await cloudinary.uploader.upload(localPath, { folder: "charis/testimonials", resource_type: "image" });
        return { name, role, quote, imageUrl: upload.secure_url, imagePublicId: upload.public_id, sortOrder };
      }
      return { name, role, quote, imageUrl: "", sortOrder };
    }));
    await Testimonial.insertMany(records);
  }
  await SiteContent.findOneAndUpdate({ key: "charis" }, { $setOnInsert: defaultSiteContent }, { upsert: true, new: true, setDefaultsOnInsert: true });
}

function makeSession(userId) {
  const payload = Buffer.from(JSON.stringify({
    id: userId,
    expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
  })).toString("base64url");
  const signature = crypto.createHmac("sha256", sessionSecret).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

function readSession(token) {
  if (typeof token !== "string") return null;
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra) return null;
  const expected = crypto.createHmac("sha256", sessionSecret).update(payload).digest();
  const actual = Buffer.from(signature, "base64url");
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return typeof data.id === "string" && data.expires > Date.now() ? data.id : null;
  } catch {
    return null;
  }
}

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  path: "/",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

async function requireUser(req, res, next) {
  try {
    const id = readSession(req.cookies[cookieName]);
    if (!id) return res.status(401).json({ error: "Please sign in first." });
    const user = await User.findById(id);
    if (!user) return res.status(401).json({ error: "This account no longer exists." });
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

function requireAdmin(req, res, next) {
  if (req.user.role !== "admin") return res.status(403).json({ error: "Administrator access is required." });
  next();
}

function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function weekday(value) {
  return new Date(`${value}T00:00:00.000Z`).toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" });
}

function weekRange(value) {
  if (value !== undefined && !validDate(value)) fail(400, "Choose a valid date for the week.");
  const date = value && validDate(value) ? new Date(`${value}T00:00:00.000Z`) : new Date();
  const monday = new Date(date);
  const offset = (date.getUTCDay() + 6) % 7;
  monday.setUTCDate(date.getUTCDate() - offset);
  const saturday = new Date(monday);
  saturday.setUTCDate(monday.getUTCDate() + 5);
  return {
    from: monday.toISOString().slice(0, 10),
    to: saturday.toISOString().slice(0, 10),
  };
}

function reportRange(value, range = "week") {
  if (range === "week") return weekRange(value);
  if (value !== undefined && !validDate(value)) fail(400, "Choose a valid report date.");
  const date = value && validDate(value) ? new Date(`${value}T00:00:00.000Z`) : new Date();
  if (range === "lastWeek") {
    date.setUTCDate(date.getUTCDate() - 7);
    return weekRange(date.toISOString().slice(0, 10));
  }
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  if (range === "month" || range === "lastMonth") {
    const target = range === "lastMonth" ? new Date(Date.UTC(year, month - 1, 1)) : new Date(Date.UTC(year, month, 1));
    return { from: target.toISOString().slice(0, 10), to: new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).toISOString().slice(0, 10) };
  }
  if (range === "year" || range === "lastYear") {
    const targetYear = range === "lastYear" ? year - 1 : year;
    return { from: `${targetYear}-01-01`, to: `${targetYear}-12-31` };
  }
  fail(400, "Choose a valid report period.");
}

function publicSale(sale) {
  const user = sale.userId && typeof sale.userId === "object" ? sale.userId : null;
  const source = sale.toObject ? sale.toObject() : sale;
  return {
    id: source._id.toString(),
    userId: user ? user._id.toString() : source.userId.toString(),
    userName: user?.name || "",
    date: source.date,
    day: source.day,
    cups: source.cups,
    pricePerCup: source.pricePerCup,
    total: source.total,
    note: source.note,
    familyEntries: Array.isArray(source.familyEntries) ? source.familyEntries.map((entry) => ({
      familyName: entry.familyName,
      cups: entry.cups,
      paymentStatus: entry.paymentStatus === "loan" && !entry.loanPaid ? "loan" : "paid",
      loanPaid: Boolean(entry.loanPaid),
    })) : [],
  };
}

function cleanFamilyEntries(value) {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > 100) fail(400, "Add valid family tea entries.");
  return value.map((entry) => {
    const familyName = typeof entry?.familyName === "string" ? entry.familyName.trim() : "";
    const cups = Number(entry?.cups);
    const paymentStatus = entry?.paymentStatus === "loan" ? "loan" : "paid";
    const loanPaid = paymentStatus === "loan" && Boolean(entry?.loanPaid);
    if (!familyName || familyName.length > 120) fail(400, "Each family needs a valid name.");
    if (!Number.isSafeInteger(cups) || cups < 0 || cups > 100000) fail(400, "Each family needs a valid cup amount.");
    return { familyName, cups, paymentStatus: loanPaid ? "paid" : paymentStatus, loanPaid };
  });
}

function publicIssue(issue) {
  const user = issue.userId && typeof issue.userId === "object" ? issue.userId : null;
  const source = issue.toObject ? issue.toObject() : issue;
  return {
    id: source._id.toString(),
    userId: user ? user._id.toString() : source.userId.toString(),
    userName: user?.name || "",
    message: source.message,
    reply: source.reply,
    attachment: source.attachment
      ? {
          fileName: source.attachment.fileName,
          mimeType: source.attachment.mimeType,
          sizeBytes: source.attachment.sizeBytes,
        }
      : null,
    status: source.status,
    senderRole: source.senderRole || "member",
    createdAt: source.createdAt,
    adminSeenAt: source.adminSeenAt || null,
  };
}

function publicAnnouncement(announcement, currentUserId) {
  const source = announcement.toObject ? announcement.toObject() : announcement;
  const reactions = Array.isArray(source.reactions) ? source.reactions : [];
  const reactionCounts = {
    like: reactions.filter((reaction) => reaction.type === "like").length,
    love: reactions.filter((reaction) => reaction.type === "love").length,
  };
  return {
    id: source._id.toString(),
    title: source.title,
    message: source.message,
    createdAt: source.createdAt,
    isRead: (source.readBy || []).some((userId) => userId.toString() === currentUserId),
    readCount: (source.readBy || []).length,
    reactionCounts,
    currentReaction: reactions.find((reaction) => reaction.userId.toString() === currentUserId)?.type || null,
  };
}

function adminAnnouncement(announcement, adminId) {
  const source = announcement.toObject ? announcement.toObject() : announcement;
  const readers = (source.readBy || [])
    .filter((user) => user?._id?.toString() !== adminId)
    .map((user) => ({ id: user._id.toString(), name: user.name || "Member", email: user.email || "" }));
  const reactions = (source.reactions || [])
    .filter((reaction) => reaction.userId?._id?.toString() !== adminId)
    .map((reaction) => ({ userId: reaction.userId?._id?.toString() || reaction.userId.toString(), userName: reaction.userId?.name || "Member", type: reaction.type }));
  return { ...publicAnnouncement(announcement, ""), readByCount: readers.length, readers, reactions };
}

function publicContactMessage(contactMessage) {
  return {
    id: contactMessage._id.toString(),
    name: contactMessage.name,
    email: contactMessage.email,
    message: contactMessage.message,
    createdAt: contactMessage.createdAt,
    readAt: contactMessage.readAt || null,
  };
}

function allowContactSubmission(ip) {
  const now = Date.now();
  const current = contactAttempts.get(ip);
  if (!current || current.resetAt <= now) {
    contactAttempts.set(ip, { count: 1, resetAt: now + contactLimitWindowMs });
    if (contactAttempts.size > 1000) {
      for (const [address, attempt] of contactAttempts) {
        if (attempt.resetAt <= now) contactAttempts.delete(address);
      }
    }
    return true;
  }
  if (current.count >= contactLimitPerWindow) return false;
  current.count += 1;
  return true;
}

function validateProfileImage(value) {
  if (typeof value !== "string") fail(400, "Choose a valid profile image.");
  const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!match) fail(400, "Profile images must be JPEG, PNG, or WebP.");
  const [, format, encoded] = match;
  if (encoded.length > Math.ceil(maxProfileImageBytes / 3) * 4 + 4) fail(413, "Profile image must be 400 KB or smaller.");
  const image = Buffer.from(encoded, "base64");
  if (image.length > maxProfileImageBytes || image.toString("base64") !== encoded) {
    fail(400, "Choose a valid profile image under 400 KB.");
  }
  const isJpeg = format === "jpeg" && image[0] === 0xff && image[1] === 0xd8 && image[2] === 0xff;
  const isPng = format === "png" && image.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const isWebp = format === "webp" && image.toString("ascii", 0, 4) === "RIFF" && image.toString("ascii", 8, 12) === "WEBP";
  if (!isJpeg && !isPng && !isWebp) fail(400, "The selected file is not a valid image.");
  return value;
}

function validateIssueAttachment(value) {
  if (value === undefined || value === null) return null;
  if (!value || typeof value !== "object") fail(400, "Choose a valid image or PDF attachment.");

  let fileName = typeof value.fileName === "string"
    ? value.fileName.trim().replace(/[\\/\0-\x1f\x7f]/g, "_").slice(0, 150)
    : "";
  const mimeType = value.mimeType;
  const dataUrl = value.dataUrl;
  const extensions = {
    "image/jpeg": [".jpg", ".jpeg"],
    "image/png": [".png"],
    "image/webp": [".webp"],
    "application/pdf": [".pdf"],
  };
  if (!fileName || typeof mimeType !== "string" || !Object.prototype.hasOwnProperty.call(extensions, mimeType)) {
    fail(400, "Attachments must be a JPEG, PNG, WebP, or PDF file.");
  }
  const extensionIndex = fileName.lastIndexOf(".");
  if (extensionIndex < 0) {
    const extension = extensions[mimeType][0];
    fileName = `${fileName.slice(0, 150 - extension.length)}${extension}`;
  } else if (!extensions[mimeType].includes(fileName.slice(extensionIndex).toLowerCase())) {
    fail(400, "The attachment file name must match its file type.");
  }

  const match = typeof dataUrl === "string"
    ? /^data:(image\/jpeg|image\/png|image\/webp|application\/pdf);base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUrl)
    : null;
  if (!match || match[1] !== mimeType) fail(400, "Choose a valid image or PDF attachment.");
  const [, encodedType, encoded] = match;
  if (encoded.length > Math.ceil(maxIssueAttachmentBytes / 3) * 4 + 4) {
    fail(413, "Attachments must be 3 MB or smaller.");
  }
  const bytes = Buffer.from(encoded, "base64");
  if (bytes.length > maxIssueAttachmentBytes || bytes.toString("base64") !== encoded) {
    fail(400, "Choose a valid attachment under 3 MB.");
  }
  const validImage = encodedType === "image/jpeg" && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
    || encodedType === "image/png" && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
    || encodedType === "image/webp" && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP";
  const validPdf = encodedType === "application/pdf" && bytes.toString("ascii", 0, 5) === "%PDF-";
  if (!validImage && !validPdf) fail(400, "The selected file does not match its type.");

  return { fileName, mimeType, sizeBytes: bytes.length, dataUrl };
}

async function currentTeaPrice() {
  const settings = await Settings.findOneAndUpdate(
    { key: "charis" },
    { $setOnInsert: { key: "charis", teaPrice: 15 } },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );
  return settings.teaPrice;
}

async function weeklyData(value, range = "week") {
  const { from, to } = reportRange(value, range);
  const sales = await Sale.find({ date: { $gte: from, $lte: to } })
    .populate("userId", "name email")
    .sort({ date: 1, createdAt: 1 });
  const entries = sales.map(publicSale);
  const days = range === "week"
    ? openDays.map((day) => {
        const daySales = entries.filter((sale) => sale.day === day);
        return { day, cups: daySales.reduce((sum, sale) => sum + sale.cups, 0), revenue: daySales.reduce((sum, sale) => sum + sale.total, 0) };
      })
    : [...new Set(entries.map((sale) => sale.date))].map((date) => {
        const daySales = entries.filter((sale) => sale.date === date);
        return { day: `${date} · ${daySales[0]?.day || ""}`, cups: daySales.reduce((sum, sale) => sum + sale.cups, 0), revenue: daySales.reduce((sum, sale) => sum + sale.total, 0) };
      });
  return {
    from,
    to,
    days,
    sales: entries,
    cups: entries.reduce((sum, sale) => sum + sale.cups, 0),
    revenue: entries.reduce((sum, sale) => sum + sale.total, 0),
  };
}

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.get("/api/public-content", asyncRoute(async (_req, res) => {
  const [site, leaders, testimonials] = await Promise.all([
    SiteContent.findOne({ key: "charis" }).lean(),
    Leader.find({ active: true }).sort({ sortOrder: 1, createdAt: 1 }).lean(),
    Testimonial.find({ active: true }).sort({ sortOrder: 1, createdAt: 1 }).lean(),
  ]);
  res.json({
    site: publicSiteContent(site),
    leaders: leaders.map(publicLeader),
    testimonials: testimonials.map(publicTestimonial),
  });
}));

function contentText(value, label, maxLength) {
  if (typeof value !== "string" || value.trim().length < 1 || value.trim().length > maxLength) fail(400, `${label} must be 1–${maxLength} characters.`);
  return value.trim();
}

function contentNumber(value) {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 0 || number > 10000) fail(400, "Order must be a whole number from 0 to 10,000.");
  return number;
}

function managedRecordInput(body, kind) {
  const name = contentText(body?.name, "Name", 100);
  const role = contentText(body?.role, "Role", 160);
  const input = { name, role, sortOrder: contentNumber(body?.sortOrder ?? 0), active: body?.active !== false };
  if (kind === "testimonial") input.quote = contentText(body?.quote, "Testimonial", 500);
  return input;
}

app.get("/api/admin/content", requireUser, requireAdmin, asyncRoute(async (_req, res) => {
  const [site, leaders, testimonials] = await Promise.all([
    SiteContent.findOne({ key: "charis" }).lean(),
    Leader.find().sort({ sortOrder: 1, createdAt: 1 }).lean(),
    Testimonial.find().sort({ sortOrder: 1, createdAt: 1 }).lean(),
  ]);
  res.json({ site: publicSiteContent(site), leaders: leaders.map(publicLeader), testimonials: testimonials.map(publicTestimonial) });
}));

app.patch("/api/admin/content/site", requireUser, requireAdmin, asyncRoute(async (req, res) => {
  const allowed = Object.keys(defaultSiteContent).filter((key) => key !== "key");
  const updates = {};
  for (const key of allowed) {
    if (req.body?.[key] !== undefined) updates[key] = contentText(req.body[key], key, key === "footerText" || key === "aboutText" || key === "heroDescription" ? 1500 : 1000);
  }
  if (!Object.keys(updates).length) fail(400, "Add at least one website content field.");
  const site = await SiteContent.findOneAndUpdate({ key: "charis" }, { $set: updates, $setOnInsert: { key: "charis" } }, { upsert: true, new: true, runValidators: true });
  res.json({ site: publicSiteContent(site) });
}));

app.post("/api/admin/leaders", requireUser, requireAdmin, asyncRoute(async (req, res) => {
  const input = managedRecordInput(req.body, "leader");
  const image = req.body?.imageData ? await uploadManagedImage(req.body.imageData, "leaders") : { imageUrl: "", imagePublicId: "" };
  const leader = await Leader.create({ ...input, ...image });
  res.status(201).json({ leader: publicLeader(leader) });
}));

app.patch("/api/admin/leaders/:id", requireUser, requireAdmin, asyncRoute(async (req, res) => {
  const leader = await Leader.findById(req.params.id);
  if (!leader) fail(404, "Leader not found.");
  Object.assign(leader, managedRecordInput(req.body, "leader"));
  if (req.body?.imageData) Object.assign(leader, await uploadManagedImage(req.body.imageData, "leaders", leader.imagePublicId));
  if (req.body?.removeImage === true) {
    await removeManagedImage(leader.imagePublicId);
    leader.imageUrl = "";
    leader.imagePublicId = "";
  }
  await leader.save();
  res.json({ leader: publicLeader(leader) });
}));

app.delete("/api/admin/leaders/:id", requireUser, requireAdmin, asyncRoute(async (req, res) => {
  const leader = await Leader.findByIdAndDelete(req.params.id);
  if (!leader) fail(404, "Leader not found.");
  await removeManagedImage(leader.imagePublicId);
  res.json({ success: true });
}));

app.post("/api/admin/testimonials", requireUser, requireAdmin, asyncRoute(async (req, res) => {
  const input = managedRecordInput(req.body, "testimonial");
  const image = req.body?.imageData ? await uploadManagedImage(req.body.imageData, "testimonials") : { imageUrl: "", imagePublicId: "" };
  const testimonial = await Testimonial.create({ ...input, ...image });
  res.status(201).json({ testimonial: publicTestimonial(testimonial) });
}));

app.patch("/api/admin/testimonials/:id", requireUser, requireAdmin, asyncRoute(async (req, res) => {
  const testimonial = await Testimonial.findById(req.params.id);
  if (!testimonial) fail(404, "Testimonial not found.");
  Object.assign(testimonial, managedRecordInput(req.body, "testimonial"));
  if (req.body?.imageData) Object.assign(testimonial, await uploadManagedImage(req.body.imageData, "testimonials", testimonial.imagePublicId));
  if (req.body?.removeImage === true) {
    await removeManagedImage(testimonial.imagePublicId);
    testimonial.imageUrl = "";
    testimonial.imagePublicId = "";
  }
  await testimonial.save();
  res.json({ testimonial: publicTestimonial(testimonial) });
}));

app.delete("/api/admin/testimonials/:id", requireUser, requireAdmin, asyncRoute(async (req, res) => {
  const testimonial = await Testimonial.findByIdAndDelete(req.params.id);
  if (!testimonial) fail(404, "Testimonial not found.");
  await removeManagedImage(testimonial.imagePublicId);
  res.json({ success: true });
}));

app.get("/api/announcements", requireUser, asyncRoute(async (req, res) => {
  const announcements = await Announcement.find().sort({ createdAt: -1 }).limit(100);
  res.json({
    announcements: announcements.map((announcement) => publicAnnouncement(announcement, req.user._id.toString())),
  });
}));

app.get("/api/admin/announcements", requireUser, requireAdmin, asyncRoute(async (req, res) => {
  const announcements = await Announcement.find()
    .populate("readBy", "name email")
    .populate("reactions.userId", "name email")
    .sort({ createdAt: -1 })
    .limit(100);
  res.json({ announcements: announcements.map((announcement) => adminAnnouncement(announcement, req.user._id.toString())) });
}));

app.post("/api/announcements", requireUser, requireAdmin, asyncRoute(async (req, res) => {
  const title = req.body?.title;
  const message = req.body?.message;
  if (typeof title !== "string" || title.trim().length < 3 || title.trim().length > 120) fail(400, "Announcement title must be 3–120 characters.");
  if (typeof message !== "string" || message.trim().length < 3 || message.trim().length > 4000) fail(400, "Announcement must be 3–4,000 characters.");
  const announcement = await Announcement.create({
    title: title.trim(),
    message: message.trim(),
    createdBy: req.user._id,
    readBy: [req.user._id],
    reactions: [],
  });
  res.status(201).json({ announcement: publicAnnouncement(announcement, req.user._id.toString()) });
}));

app.patch("/api/announcements/:id/read", requireUser, asyncRoute(async (req, res) => {
  const announcement = await Announcement.findByIdAndUpdate(
    req.params.id,
    { $addToSet: { readBy: req.user._id } },
    { new: true },
  );
  if (!announcement) fail(404, "Announcement not found.");
  res.json({ announcement: publicAnnouncement(announcement, req.user._id.toString()) });
}));

app.patch("/api/announcements/:id/reaction", requireUser, asyncRoute(async (req, res) => {
  const type = req.body?.type;
  if (type !== "like" && type !== "love") fail(400, "Choose a valid reaction.");
  const announcement = await Announcement.findById(req.params.id);
  if (!announcement) fail(404, "Announcement not found.");
  const userId = req.user._id.toString();
  const existing = announcement.reactions.find((reaction) => reaction.userId.toString() === userId);
  if (existing?.type === type) {
    announcement.reactions = announcement.reactions.filter((reaction) => reaction.userId.toString() !== userId);
  } else if (existing) {
    existing.type = type;
  } else {
    announcement.reactions.push({ userId: req.user._id, type });
  }
  await announcement.save();
  res.json({ announcement: publicAnnouncement(announcement, userId) });
}));

app.patch("/api/announcements/read-all", requireUser, asyncRoute(async (req, res) => {
  await Announcement.updateMany({}, { $addToSet: { readBy: req.user._id } });
  res.json({ success: true });
}));

app.post("/api/contact", asyncRoute(async (req, res) => {
  const { name, email, message } = req.body || {};
  if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 100) fail(400, "Enter your name.");
  if (typeof email !== "string" || email.trim().length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) fail(400, "Enter a valid email address.");
  if (typeof message !== "string" || message.trim().length < 3 || message.trim().length > 2000) fail(400, "Message must be 3–2,000 characters.");
  if (!allowContactSubmission(req.ip || req.socket.remoteAddress || "unknown")) {
    fail(429, "Too many contact messages. Please try again later.");
  }
  const contactMessage = await ContactMessage.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    message: message.trim(),
  });
  res.status(201).json({ success: true, id: contactMessage._id.toString() });
}));

app.get("/api/admin/contact-messages", requireUser, requireAdmin, asyncRoute(async (_req, res) => {
  const messages = await ContactMessage.find().sort({ createdAt: -1 }).limit(200);
  res.json({ messages: messages.map(publicContactMessage) });
}));

app.patch("/api/admin/contact-messages/:id/read", requireUser, requireAdmin, asyncRoute(async (req, res) => {
  const message = await ContactMessage.findByIdAndUpdate(
    req.params.id,
    { $set: { readAt: new Date() } },
    { new: true },
  );
  if (!message) fail(404, "Contact message not found.");
  res.json({ message: publicContactMessage(message) });
}));

app.post("/api/auth/register", asyncRoute(async (req, res) => {
  const { name, email, password } = req.body || {};
  if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 100) fail(400, "Enter your full name.");
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) fail(400, "Enter a valid email address.");
  if (typeof password !== "string" || password.length < 8 || password.length > 72) fail(400, "Password must be 8–72 characters.");
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail === process.env.ADMIN_EMAIL.trim().toLowerCase()) fail(409, "That email is reserved for the administrator.");
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: await bcrypt.hash(password, 12),
    role: "member",
  });
  res.cookie(cookieName, makeSession(user._id.toString()), cookieOptions);
  res.status(201).json({ user: publicUser(user) });
}));

app.post("/api/auth/login", asyncRoute(async (req, res) => {
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await bcrypt.compare(password, user.password))) fail(401, "Email or password is incorrect.");
  res.cookie(cookieName, makeSession(user._id.toString()), cookieOptions);
  res.json({ user: publicUser(user) });
}));

app.post("/api/auth/logout", (_req, res) => {
  res.clearCookie(cookieName, { ...cookieOptions, maxAge: undefined });
  res.json({ success: true });
});

app.get("/api/me", requireUser, (req, res) => res.json({ user: publicUser(req.user, true) }));

app.patch("/api/me", requireUser, asyncRoute(async (req, res) => {
  if (req.body?.name !== undefined) {
    const name = req.body.name;
    if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 100) fail(400, "Enter your name.");
    req.user.name = name.trim();
  }
  if (req.body?.profileImage !== undefined) {
    req.user.profileImage = req.body.profileImage === "" ? "" : validateProfileImage(req.body.profileImage);
  }
  await req.user.save();
  res.json({ user: publicUser(req.user, true) });
}));

app.patch("/api/me/password", requireUser, asyncRoute(async (req, res) => {
  const currentPassword = typeof req.body?.currentPassword === "string" ? req.body.currentPassword : "";
  const newPassword = typeof req.body?.newPassword === "string" ? req.body.newPassword : "";
  const confirmPassword = typeof req.body?.confirmPassword === "string" ? req.body.confirmPassword : "";
  if (!currentPassword) fail(400, "Enter your current password.");
  if (newPassword.length < 8 || newPassword.length > 72) fail(400, "New password must be 8–72 characters.");
  if (newPassword !== confirmPassword) fail(400, "New password and confirmation do not match.");
  const user = await User.findById(req.user._id).select("+password");
  if (!user || !(await bcrypt.compare(currentPassword, user.password))) fail(401, "Current password is incorrect.");
  user.password = await bcrypt.hash(newPassword, 12);
  await user.save();
  res.json({ success: true });
}));

app.get("/api/settings", requireUser, asyncRoute(async (_req, res) => {
  res.json({ teaPrice: await currentTeaPrice() });
}));

app.patch("/api/settings", requireUser, requireAdmin, asyncRoute(async (req, res) => {
  const teaPrice = Number(req.body?.teaPrice);
  if (!Number.isFinite(teaPrice) || teaPrice < 0.01 || teaPrice > 10000) fail(400, "Enter a valid tea price.");
  await Settings.findOneAndUpdate({ key: "charis" }, { $set: { teaPrice } }, { upsert: true, new: true, runValidators: true });
  res.json({ teaPrice });
}));

app.get("/api/sales", requireUser, asyncRoute(async (req, res) => {
  const filter = req.user.role === "admin" ? {} : { userId: req.user._id };
  const sales = await Sale.find(filter).populate("userId", "name").sort({ date: -1 }).limit(500);
  res.json({ sales: sales.map(publicSale) });
}));

app.post("/api/sales", requireUser, asyncRoute(async (req, res) => {
  const { date, cups, note = "" } = req.body || {};
  const familyEntries = cleanFamilyEntries(req.body?.familyEntries);
  if (!validDate(date) || !openDays.includes(weekday(date))) fail(400, "Choose an open CHARIS day: Monday, Tuesday, Thursday, Friday, or Saturday.");
  if (!familyEntries.length && (cups === "" || cups === null || !Number.isSafeInteger(Number(cups)) || Number(cups) < 0 || Number(cups) > 100000)) fail(400, "Enter a valid number of cups.");
  if (typeof note !== "string" || note.length > 500) fail(400, "Notes must be 500 characters or fewer.");
  const pricePerCup = await currentTeaPrice();
  const totalCups = familyEntries.length ? familyEntries.reduce((sum, entry) => sum + entry.cups, 0) : Number(cups);
  const sale = await Sale.create({
    userId: req.user._id,
    date,
    day: weekday(date),
    cups: totalCups,
    pricePerCup,
    total: totalCups * pricePerCup,
    note: note.trim(),
    familyEntries,
  });
  await sale.populate("userId", "name");
  res.status(201).json({ sale: publicSale(sale) });
}));

app.patch("/api/sales/:id", requireUser, asyncRoute(async (req, res) => {
  const { date, cups, note = "" } = req.body || {};
  const familyEntries = cleanFamilyEntries(req.body?.familyEntries);
  if (!validDate(date) || !openDays.includes(weekday(date))) fail(400, "Choose an open CHARIS day.");
  if (!familyEntries.length && (cups === "" || cups === null || !Number.isSafeInteger(Number(cups)) || Number(cups) < 0 || Number(cups) > 100000)) fail(400, "Enter a valid number of cups.");
  if (typeof note !== "string" || note.length > 500) fail(400, "Notes must be 500 characters or fewer.");
  const sale = await Sale.findOne({ _id: req.params.id, ...(req.user.role === "admin" ? {} : { userId: req.user._id }) });
  if (!sale) fail(404, "Sales entry not found.");
  sale.date = date;
  sale.day = weekday(date);
  sale.cups = familyEntries.length ? familyEntries.reduce((sum, entry) => sum + entry.cups, 0) : Number(cups);
  sale.total = sale.cups * sale.pricePerCup;
  sale.note = note.trim();
  sale.familyEntries = familyEntries;
  await sale.save();
  await sale.populate("userId", "name");
  res.json({ sale: publicSale(sale) });
}));

app.patch("/api/admin/sales/:id/family/:index/paid", requireUser, requireAdmin, asyncRoute(async (req, res) => {
  const index = Number(req.params.index);
  if (!Number.isInteger(index) || index < 0) fail(400, "Choose a valid family entry.");
  const sale = await Sale.findById(req.params.id);
  if (!sale || !sale.familyEntries[index]) fail(404, "Family tea entry not found.");
  sale.familyEntries[index].paymentStatus = "paid";
  sale.familyEntries[index].loanPaid = true;
  await sale.save();
  await sale.populate("userId", "name");
  res.json({ sale: publicSale(sale) });
}));

app.get("/api/issues", requireUser, asyncRoute(async (req, res) => {
  if (req.user.role === "admin") {
    // Keep adminSeenAt unchanged here so the dashboard can show true unread counts.
  }
  const filter = req.user.role === "admin"
    ? {}
    : { userId: req.user._id, hiddenFor: { $ne: req.user._id } };
  const issues = await Issue.find(filter).populate("userId", "name").sort({ createdAt: -1 }).limit(200);
  res.json({ issues: issues.map(publicIssue) });
}));

app.patch("/api/admin/issues/:id/seen", requireUser, requireAdmin, asyncRoute(async (req, res) => {
  const issue = await Issue.findByIdAndUpdate(req.params.id, { $set: { adminSeenAt: new Date() } }, { new: true });
  if (!issue) fail(404, "Message not found.");
  await issue.populate("userId", "name");
  res.json({ issue: publicIssue(issue) });
}));

app.post("/api/issues", requireUser, asyncRoute(async (req, res) => {
  const message = req.body?.message;
  const attachment = validateIssueAttachment(req.body?.attachment);
  if (typeof message !== "string" || message.trim().length > 2000) fail(400, "Messages must be 2,000 characters or fewer.");
  if (message.trim().length > 0 && message.trim().length < 3 && !attachment) fail(400, "Write at least three characters or send an attachment.");
  if (!message.trim() && !attachment) fail(400, "Write a message or attach a file.");
  const issue = await Issue.create({ userId: req.user._id, message: message.trim(), attachment, senderRole: "member", adminSeenAt: null });
  await issue.populate("userId", "name");
  res.status(201).json({ issue: publicIssue(issue) });
}));

app.get("/api/issues/:id/attachment", requireUser, asyncRoute(async (req, res) => {
  const filter = req.user.role === "admin"
    ? { _id: req.params.id }
    : { _id: req.params.id, userId: req.user._id, hiddenFor: { $ne: req.user._id } };
  const issue = await Issue.findOne(filter).select("attachment");
  if (!issue?.attachment) fail(404, "Attachment not found.");
  res.json({
    attachment: {
      fileName: issue.attachment.fileName,
      mimeType: issue.attachment.mimeType,
      sizeBytes: issue.attachment.sizeBytes,
      dataUrl: issue.attachment.dataUrl,
    },
  });
}));

app.patch("/api/issues/:id", requireUser, asyncRoute(async (req, res) => {
  let issue;
  if (req.user.role === "admin") {
    const reply = req.body?.reply;
    if (typeof reply !== "string" || reply.trim().length < 2 || reply.length > 2000) fail(400, "Write a reply of at least two characters.");
    issue = await Issue.findByIdAndUpdate(
      req.params.id,
      { $set: { reply: reply.trim(), status: "Replied" } },
      { new: true, runValidators: true },
    );
  } else {
    const message = req.body?.message;
    if (typeof message !== "string" || message.trim().length < 3 || message.trim().length > 2000) fail(400, "Message must be 3–2,000 characters.");
    issue = await Issue.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id, hiddenFor: { $ne: req.user._id } },
      { $set: { message: message.trim() } },
      { new: true, runValidators: true },
    );
  }
  if (!issue) fail(404, "Issue not found.");
  await issue.populate("userId", "name");
  res.json({ issue: publicIssue(issue) });
}));

app.post("/api/admin/messages", requireUser, requireAdmin, asyncRoute(async (req, res) => {
  const memberId = typeof req.body?.memberId === "string" ? req.body.memberId : "";
  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  if (!memberId || !mongoose.isValidObjectId(memberId)) fail(400, "Choose a valid member.");
  if (message.length < 1 || message.length > 2000) fail(400, "Message must be 1–2,000 characters.");
  const member = await User.findOne({ _id: memberId, role: "member" });
  if (!member) fail(404, "Member not found.");
  const issue = await Issue.create({ userId: member._id, message, senderRole: "admin", status: "Replied", adminSeenAt: new Date() });
  await issue.populate("userId", "name");
  res.status(201).json({ issue: publicIssue(issue) });
}));

app.delete("/api/issues/:id", requireUser, asyncRoute(async (req, res) => {
  if (req.user.role !== "member") fail(403, "Only the issue sender can delete this message.");
  const filter = { _id: req.params.id, userId: req.user._id };
  if (req.query.scope === "me") {
    const issue = await Issue.findOneAndUpdate(
      { ...filter, hiddenFor: { $ne: req.user._id } },
      { $addToSet: { hiddenFor: req.user._id } },
      { new: true },
    );
    if (!issue) fail(404, "Issue not found.");
    return res.json({ success: true, scope: "me" });
  }
  if (req.query.scope === "everyone") {
    const issue = await Issue.findOneAndDelete(filter);
    if (!issue) fail(404, "Issue not found.");
    return res.json({ success: true, scope: "everyone" });
  }
  fail(400, "Choose whether to delete this message for you or for everyone.");
}));

app.get("/api/admin/weekly", requireUser, requireAdmin, asyncRoute(async (req, res) => {
  const range = typeof req.query.range === "string" ? req.query.range : "week";
  const [week, members, teaPrice] = await Promise.all([
    weeklyData(req.query.date, range),
    User.find().select("name email role createdAt").sort({ name: 1 }).lean(),
    currentTeaPrice(),
  ]);
  res.json({
    week: { ...week, range },
    teaPrice,
    members: members.map((member) => ({
      id: member._id.toString(),
      name: member.name,
      email: member.email,
      role: member.role,
      createdAt: member.createdAt,
    })),
  });
}));

app.patch("/api/admin/members/:id", requireUser, requireAdmin, asyncRoute(async (req, res) => {
  const role = req.body?.role;
  if (!["member", "admin"].includes(role)) fail(400, "Choose member or admin.");
  if (req.params.id === req.user._id.toString() && role !== "admin") fail(400, "You cannot remove your own administrator access.");
  const updates = { role };
  if (req.body?.name !== undefined) {
    if (typeof req.body.name !== "string" || req.body.name.trim().length < 2 || req.body.name.trim().length > 100) fail(400, "Enter a valid member name.");
    updates.name = req.body.name.trim();
  }
  if (req.body?.email !== undefined) {
    if (typeof req.body.email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(req.body.email.trim())) fail(400, "Enter a valid member email.");
    updates.email = req.body.email.trim().toLowerCase();
  }
  const member = await User.findByIdAndUpdate(req.params.id, { $set: updates }, { new: true, runValidators: true });
  if (!member) fail(404, "Member not found.");
  res.json({ user: publicUser(member) });
}));

app.delete("/api/admin/members/:id", requireUser, requireAdmin, asyncRoute(async (req, res) => {
  if (req.params.id === req.user._id.toString()) fail(400, "You cannot remove your own administrator account.");
  const member = await User.findById(req.params.id);
  if (!member) fail(404, "Member not found.");
  if (member.role === "admin") fail(400, "Change this account to a member before removing it.");
  await Promise.all([User.deleteOne({ _id: member._id }), Sale.deleteMany({ userId: member._id }), Issue.deleteMany({ userId: member._id })]);
  res.json({ success: true });
}));

app.get("/api/admin/report.pdf", requireUser, requireAdmin, asyncRoute(async (req, res) => {
  const range = typeof req.query.range === "string" ? req.query.range : "week";
  const week = await weeklyData(req.query.date, range);
  const document = new PDFDocument({ margin: 48, size: "A4" });
  const chunks = [];
  document.on("data", (chunk) => chunks.push(chunk));
  document.on("error", (error) => res.destroy(error));
  document.on("end", () => {
    const pdf = Buffer.concat(chunks);
    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="charis-${range}-${week.from}.pdf"`,
      "Content-Length": pdf.length,
    });
    res.send(pdf);
  });
  document.fontSize(22).fillColor("#603b1d").text(`CHARIS ${range === "week" || range === "lastWeek" ? "Weekly" : "Period"} Tea Report`);
  document.moveDown(0.3).fontSize(10).fillColor("#475569").text("FOCUS Fellowship · Jimma University Institute of Technology");
  document.text(`Week: ${week.from} to ${week.to}`);
  document.moveDown().fontSize(12).fillColor("#111827").text(`Tea cups sold: ${week.cups.toLocaleString()}`);
  document.text(`Tea revenue: ETB ${week.revenue.toLocaleString()}`);
  document.text(`Tea price: ETB ${(week.sales[0]?.pricePerCup ?? await currentTeaPrice()).toLocaleString()} per cup`);
  document.moveDown().fontSize(14).text("Sales by service day");
  for (const day of week.days) document.fontSize(10).text(`${day.day}: ${day.cups} cups · ETB ${day.revenue.toLocaleString()}`);
  document.moveDown().fontSize(14).text("Member sales");
  if (week.sales.length === 0) document.fontSize(10).text("No sales have been submitted for this week.");
  for (const sale of week.sales) {
    if (document.y > 740) document.addPage();
    document.fontSize(10).text(`${sale.date} · ${sale.day} · ${sale.userName} · ${sale.cups} cups × ETB ${sale.pricePerCup} = ETB ${sale.total.toLocaleString()}${sale.note ? ` · ${sale.note}` : ""}`);
    for (const entry of sale.familyEntries || []) document.fontSize(9).fillColor(entry.paymentStatus === "loan" ? "#b45309" : "#166534").text(`   Family: ${entry.familyName} · ${entry.cups} cups · ${entry.paymentStatus === "loan" ? "LOAN / UNPAID" : "PAID"}`);
  }
  document.end();
}));

app.use((error, _req, res, next) => {
  if (res.headersSent) return next(error);
  if (error?.type === "entity.too.large") return res.status(413).json({ error: "The upload is too large. Attachments must be 3 MB or smaller." });
  if (error?.code === 11000) return res.status(409).json({ error: "This member already has a sales entry for that day." });
  if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
    return res.status(400).json({ error: "The submitted information is invalid." });
  }
  if (error.status) return res.status(error.status).json({ error: error.message });
  console.error("CHARIS API error:", error);
  res.status(500).json({ error: "The server could not complete this request." });
});

async function start() {
  await mongoose.connect(process.env.MONGODB_URI);
  const adminEmail = process.env.ADMIN_EMAIL.trim().toLowerCase();
  const existingAdmin = await User.findOne({ role: "admin" });
  const existingAccount = await User.findOne({ email: adminEmail });
  if (!existingAdmin && existingAccount) throw new Error("ADMIN_EMAIL already belongs to a member. Set it to a new email.");
  if (!existingAdmin) {
    await User.create({
      name: process.env.ADMIN_NAME.trim(),
      email: adminEmail,
      password: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12),
      role: "admin",
    });
    console.info(`Created CHARIS administrator: ${adminEmail}`);
  }
  await currentTeaPrice();
  await seedManagedContent();
  app.listen(port, () => console.info(`CHARIS API listening on http://localhost:${port}`));
}

start().catch((error) => {
  console.error("Unable to start CHARIS API:", error.message);
  process.exitCode = 1;
});
