const net = require("node:net");
const { spawn } = require("node:child_process");

const host = "127.0.0.1";
const preferredPorts = [3010, 3001];
const mode = process.argv[2] === "start" ? "start" : "dev";

function portIsAvailable(port) {
  return new Promise((resolve) => {
    const server = net.createServer();

    server.once("error", () => resolve(false));
    server.once("listening", () => {
      server.close(() => resolve(true));
    });
    server.listen(port, host);
  });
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
    console.error("Lokalan could not start: ports 3010 and 3001 are both in use.");
    process.exit(1);
  }

  const appUrl = `http://${host}:${port}`;
  const nextBin = require.resolve("next/dist/bin/next");

  console.log(`Lokalan will run at ${appUrl}`);
  if (port === 3001) {
    console.log("Port 3010 is unavailable; using fallback port 3001.");
  }

  const child = spawn(
    process.execPath,
    [nextBin, mode, "--hostname", host, "--port", String(port)],
    {
      stdio: "inherit",
      env: {
        ...process.env,
        NEXTAUTH_URL: appUrl,
        AUTH_TRUST_HOST: "true",
      },
    },
  );

  for (const signal of ["SIGINT", "SIGTERM"]) {
    process.on(signal, () => child.kill(signal));
  }

  child.on("exit", (code) => {
    process.exit(code ?? 0);
  });
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
