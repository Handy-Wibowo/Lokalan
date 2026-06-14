import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const host = "127.0.0.1";
const preferredPorts = [3010, 3001];

function findLocalBrowser() {
  const candidates = [
    process.env.PLAYWRIGHT_EXECUTABLE_PATH,
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  ].filter(Boolean);
  return candidates.find((candidate) => fs.existsSync(candidate));
}

function portIsAvailable(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once("error", () => resolve(false));
    server.once("listening", () => server.close(() => resolve(true)));
    server.listen(port, host);
  });
}

function run(command, args, env) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: projectRoot,
      env,
      stdio: "inherit",
    });
    child.once("error", reject);
    child.once("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${path.basename(command)} exited with code ${code ?? 1}.`));
    });
  });
}

async function waitForServer(url) {
  const deadline = Date.now() + 60_000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url, { redirect: "manual" });
      if (response.status > 0) return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
  throw new Error(`Lokalan test server did not become ready at ${url}.`);
}

async function main() {
  let port;
  for (const candidate of preferredPorts) {
    if (await portIsAvailable(candidate)) {
      port = candidate;
      break;
    }
  }
  if (!port) {
    throw new Error("Playwright could not start because ports 3010 and 3001 are both in use.");
  }

  await run(process.execPath, [path.join(projectRoot, "scripts", "reset-test-db.mjs")], process.env);
  fs.rmSync(path.join(projectRoot, ".next", "dev"), {
    recursive: true,
    force: true,
  });

  const appUrl = `http://${host}:${port}`;
  const browserExecutable = findLocalBrowser();
  const env = {
    ...process.env,
    DATABASE_URL: "file:./test.db",
    NEXTAUTH_URL: appUrl,
    AUTH_TRUST_HOST: "true",
    PLAYWRIGHT_BASE_URL: appUrl,
    ...(browserExecutable
      ? { PLAYWRIGHT_EXECUTABLE_PATH: browserExecutable }
      : {}),
  };
  const nextProcess = spawn(
    process.execPath,
    [
      path.join(projectRoot, "node_modules", "next", "dist", "bin", "next"),
      "dev",
      "--webpack",
      "--hostname",
      host,
      "--port",
      String(port),
    ],
    {
      cwd: projectRoot,
      env,
      stdio: "inherit",
    },
  );

  const stopServer = () => {
    if (!nextProcess.killed) nextProcess.kill("SIGTERM");
  };
  process.once("SIGINT", stopServer);
  process.once("SIGTERM", stopServer);

  try {
    await waitForServer(`${appUrl}/id`);
    const args = [
      path.join(projectRoot, "node_modules", "@playwright", "test", "cli.js"),
      "test",
    ];
    if (process.argv.includes("--headed")) args.push("--headed");
    args.push(...process.argv.slice(2).filter((argument) => argument !== "--headed"));
    await run(process.execPath, args, env);
  } finally {
    stopServer();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
