import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import cloudinary from "../config/cloudinary.mjs";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDir, "../..");
const publicRoot = path.join(projectRoot, "client", "public");
const imageExtensions = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".avif"]);

async function filesIn(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await filesIn(absolute));
    else if (imageExtensions.has(path.extname(entry.name).toLowerCase())) files.push(absolute);
  }
  return files;
}

function publicIdFor(relativePath) {
  const withoutExtension = relativePath.replace(/\\/g, "/").replace(/\.[^.]+$/, "");
  return `charis/migrated/${withoutExtension.replace(/[^a-zA-Z0-9/_-]+/g, "-")}`;
}

const files = await filesIn(publicRoot);
const assets = {};
for (const absolutePath of files) {
  const relativePath = path.relative(publicRoot, absolutePath).replace(/\\/g, "/");
  const upload = await cloudinary.uploader.upload(absolutePath, {
    folder: "charis/migrated",
    public_id: publicIdFor(relativePath).replace(/^charis\/migrated\//, ""),
    overwrite: true,
    resource_type: "image",
    invalidate: true,
  });
  assets[`/${relativePath}`] = { secureUrl: upload.secure_url, publicId: upload.public_id };
  console.error(`Uploaded ${relativePath}`);
}

console.log(JSON.stringify({ generatedAt: new Date().toISOString(), assets }, null, 2));
