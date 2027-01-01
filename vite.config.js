import { defineConfig } from "vite";
import { types } from "./src/data.js";

export default defineConfig({
  appType: "mpa",
  build: {
    rolldownOptions: {
      input: [
        "index.html",
        ...types.map((name) => name.toLowerCase() + "/index.html"),
      ],
    },
  },
});
