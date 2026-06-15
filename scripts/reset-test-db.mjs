import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const databaseFiles = ["test.db", "test.db-journal", "test.db-wal", "test.db-shm"];
const env = {
  ...process.env,
  DATABASE_URL: "file:./test.db",
};

function run(command, args) {
  const result = spawnSync(command, args, {
    cwd: projectRoot,
    env,
    stdio: "inherit",
    shell: false,
  });

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

for (const file of databaseFiles) {
  const fullPath = path.join(projectRoot, "prisma", file);
  if (fs.existsSync(fullPath)) {
    fs.rmSync(fullPath);
  }
}

run(
  process.execPath,
  [
    path.join(projectRoot, "node_modules", "prisma", "build", "index.js"),
    "db",
    "execute",
    "--file",
    "prisma/init.sql",
    "--schema",
    "prisma/schema.prisma",
  ],
);
run(process.execPath, [path.join(projectRoot, "prisma", "seed.js")]);

console.log("Isolated Playwright database reset at prisma/test.db.");
