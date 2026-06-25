const fs = require("node:fs");
const path = require("node:path");

const dbFiles = ["dev.db", "dev.db-journal", "dev.db-wal", "dev.db-shm"];

for (const file of dbFiles) {
  const fullPath = path.join(__dirname, "..", "prisma", file);
  if (fs.existsSync(fullPath)) {
    fs.rmSync(fullPath);
  }
}

const productUploadDirectory = path.join(
  __dirname,
  "..",
  "public",
  "uploads",
  "products",
);
if (fs.existsSync(productUploadDirectory)) {
  for (const entry of fs.readdirSync(productUploadDirectory)) {
    if (entry !== ".gitkeep") {
      fs.rmSync(path.join(productUploadDirectory, entry), {
        recursive: true,
        force: true,
      });
    }
  }
}

console.log("Local SQLite database and product uploads reset.");
