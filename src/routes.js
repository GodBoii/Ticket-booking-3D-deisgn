import { types, services } from "./data.js";

const categories = types.map((name) => name.toLowerCase());
const vehicle = (type, section) => {
  const item = services[type]?.[section];
  return item?.model || item?.title.toLowerCase().replaceAll(" ", "-");
};
export const categoryPath = (type) => "/" + categories[type];
export function bookingPath(type, section = 0) {
  const slug = vehicle(type, section);
  return categoryPath(type) + (slug ? "/" + slug : "");
}

export function parseRoute(hash) {
  const path = hash.replace(/^#/, "") || "/";
  if (path === "/help" || path === "/tickets") return { page: path.slice(1) };
  if (/^\/tickets\/[a-z0-9-]+$/i.test(path))
    return { page: "ticket", id: path.split("/")[2] };
  const [, name, ...rest] = path.split("/");
  const type = categories.indexOf(name);
  if (type < 0) return { page: "home" };
  const fleet = services[type];
  if (fleet && !rest.length) return { page: "fleet", type };
  const slug = fleet ? rest.shift() : null;
  const section = fleet
    ? fleet.findIndex((_, i) => vehicle(type, i) === slug)
    : 0;
  if (section < 0) return { page: "fleet", type };
  const page =
    rest.length === 1 && ["details", "review"].includes(rest[0])
      ? rest[0]
      : "scene";
  return { page, type, section };
}

// Hash paths work from a static build, including a refreshed deep link.
export function navigate(path, { replace = false, ...state } = {}) {
  const hash = "#" + path;
  if (location.hash === hash && !replace) return;
  const from = replace ? history.state?.from : location.hash || "#/";
  history[replace ? "replaceState" : "pushState"]({ ...state, from }, "", hash);
  window.dispatchEvent(new Event("seatly-route"));
}
export function returnTo(fallback = "/") {
  if (history.state?.from) history.back();
  else navigate(fallback, { replace: true });
}
