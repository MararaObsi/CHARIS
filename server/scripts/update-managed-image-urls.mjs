import mongoose from "mongoose";
import cloudinary from "../config/cloudinary.mjs";
import { Leader, Testimonial } from "../models.mjs";
import dotenv from "dotenv";

dotenv.config({ path: new URL("../../.env.local", import.meta.url) });

const leaderImages = {
  "Marara Obsi": ["https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548154/charis/migrated/leaders/marara.jpg", "charis/migrated/leaders/marara"],
  "Hiskel Dhibera": ["https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548148/charis/migrated/leaders/hiskel.jpg", "charis/migrated/leaders/hiskel"],
  "Lense Gudisa": ["https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548153/charis/migrated/leaders/lense.jpg", "charis/migrated/leaders/lense"],
  "Galana Mazgabu": ["https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548146/charis/migrated/leaders/gelana.png", "charis/migrated/leaders/gelana"],
  "Sena Tsion": ["https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548157/charis/migrated/leaders/sena.png", "charis/migrated/leaders/sena"],
  Bontu: ["https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548145/charis/migrated/leaders/boni.png", "charis/migrated/leaders/boni"],
  "Lalisa Ragasa": ["https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548150/charis/migrated/leaders/lalisa.png", "charis/migrated/leaders/lalisa"],
  Kena: ["https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548149/charis/migrated/leaders/kena.png", "charis/migrated/leaders/kena"],
  Gemechis: ["https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548147/charis/migrated/leaders/gemechis.png", "charis/migrated/leaders/gemechis"],
  "Naife Shelema": ["https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548155/charis/migrated/leaders/naife.png", "charis/migrated/leaders/naife"],
  Abdisa: ["https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548143/charis/migrated/leaders/abdsia.png", "charis/migrated/leaders/abdsia"],
  Latu: ["https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548151/charis/migrated/leaders/latu.png", "charis/migrated/leaders/latu"],
  Samuel: ["https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548156/charis/migrated/leaders/sami.png", "charis/migrated/leaders/sami"],
  Ayantu: ["https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548144/charis/migrated/leaders/ayu.png", "charis/migrated/leaders/ayu"],
};

const testimonialImages = {
  "Samuel Gelalcha": ["https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548159/charis/migrated/sami.png", "charis/migrated/sami"],
  "Lalisa Fikadu": ["https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548142/charis/migrated/lalo.png", "charis/migrated/lalo"],
  "Bontu Desalegn": ["https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548141/charis/migrated/boni.png", "charis/migrated/boni"],
  "Bikila Getacho": ["https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548139/charis/migrated/biko.png", "charis/migrated/biko"],
};

await mongoose.connect(process.env.MONGODB_URI);
for (const [name, [imageUrl, imagePublicId]] of Object.entries(leaderImages)) {
  await Leader.updateMany({ name }, { $set: { imageUrl, imagePublicId } });
}
for (const [name, [imageUrl, imagePublicId]] of Object.entries(testimonialImages)) {
  await Testimonial.updateMany({ name }, { $set: { imageUrl, imagePublicId } });
}
await mongoose.disconnect();
console.log("Updated managed leader and testimonial image URLs.");
