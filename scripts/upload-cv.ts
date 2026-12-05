/**
 * Upload the latest CV PDF to Cloudinary and point the profile's "Download CV"
 * (Profile.resumeUrl) at it. Re-run after every CV rebuild.
 *
 *   npm run upload:cv
 *   npm run upload:cv -- --file <path-to-pdf> [--user emmanuel]
 *
 * The Cloudinary public_id is fixed (the PDF's file name), so each run
 * overwrites the previous upload instead of piling up copies. The URL's
 * version segment changes, so resumeUrl is updated every time.
 *
 * The site picks up the new resumeUrl within the 60s cache window; no
 * commit or redeploy is needed for the CV file itself.
 */

import path from "path";
import { existsSync } from "fs";
import { PrismaClient } from "@prisma/client";
import { v2 as cloudinary } from "cloudinary";

process.loadEnvFile(".env");
const prisma = new PrismaClient();

const DEFAULT_FILE =
  "C:\\Users\\user\\OneDrive\\Desktop\\Emmanuel-Faniyi-CV\\output\\Abeokuta\\Emmanuel_Faniyi_Full-Stack_Developer_CV.pdf";

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

async function main() {
  const file = arg("file") ?? DEFAULT_FILE;
  const username = arg("user") ?? "emmanuel";
  if (!existsSync(file)) throw new Error(`CV not found: ${file}`);

  const user = await prisma.user.findUnique({ where: { username } });
  if (!user) throw new Error(`No user "${username}"`);

  cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });

  // Same folder + resource type the admin "Résumé / CV" uploader uses.
  const publicId = path.basename(file, path.extname(file));
  const res = await cloudinary.uploader.upload(file, {
    folder: "portfolio/resume",
    public_id: publicId,
    resource_type: "image",
    overwrite: true,
    invalidate: true,
  });

  await prisma.profile.update({
    where: { userId: user.id },
    data: { resumeUrl: res.secure_url },
  });

  console.log(`[upload-cv] ${path.basename(file)} -> ${res.secure_url}`);
  console.log(`[upload-cv] resumeUrl updated for ${username}.`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (err) => {
    console.error(err);
    await prisma.$disconnect();
    process.exit(1);
  });
