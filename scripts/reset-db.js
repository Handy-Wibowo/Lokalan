const fs = require("node:fs");
const path = require("node:path");

const dbFiles = ["dev.db", "dev.db-journal", "dev.db-wal", "dev.db-shm"];

for (const file of dbFiles) {
  const fullPath = path.join(__dirname, "..", "prisma", file);
  if (fs.existsSync(fullPath)) {
    fs.rmSync(fullPath);
  }
}

console.log("Local SQLite database reset.");
