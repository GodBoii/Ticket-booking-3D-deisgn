import { sites, startSite } from "./projects.mjs";
import { build } from "vite";
const [action, ...selected] = process.argv.slice(2);
const names = selected.length ? selected : sites;
if (names.some((n) => !sites.includes(n)))
  throw new Error("Choose from " + sites.join(", "));
if (action === "build") {
  for (const name of names) {
    await build({ root: name, logLevel: "error" });
    console.log("Built " + name);
  }
} else {
  const servers = [];
  const stop = () => servers.forEach((server) => server.kill());
  process.on("exit", stop);
  process.once("SIGINT", () => process.exit());
  process.once("SIGTERM", () => process.exit());
  try {
    for (const name of names) {
      const { server, url } = await startSite(name, false, action === "dev");
      servers.push(server);
      console.log(name, url);
    }
  } catch (error) {
    stop();
    throw error;
  }
}
