import { spawn } from "node:child_process";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
export const sites = [
  "flights",
  "trains",
  "buses",
  "ferries",
  "football",
  "basketball",
  "concerts",
  "cinema",
];
export async function startSite(name, test = false, dev = false) {
  if (!sites.includes(name)) throw new Error("Unknown site: " + name);
  const server = spawn(
    process.execPath,
    ["server.js", ...(dev ? ["--dev"] : [])],
    {
      cwd: fileURLToPath(new URL("../" + name + "/", import.meta.url)),
      env: test
        ? { ...process.env, DB_PATH: ":memory:", PORT: "0" }
        : process.env,
      stdio: ["ignore", "pipe", "inherit"],
      windowsHide: true,
    },
  );
  const ready = once(server.stdout, "data").then(([data]) =>
    String(data).trim().split(" ").pop(),
  );
  const exited = once(server, "exit").then(([code]) => {
    throw new Error(name + " stopped before startup (" + code + ")");
  });
  const url = await Promise.race([ready, exited]);
  return { server, url };
}
