import {pages} from "./pages.js";

// Local and portable reviews work with a single HTML file.
export const release = import.meta.env.MODE === "release";
export const href = id => release ? pages[id].path : "#" + id;
export const media = filename => (release ? "/media/" : "./media/") + filename;

export function hashPage() {
  const id = location.hash.slice(1);
  if (id === "projects") return "research";
  if (id === "alumni") return "team";
  return Object.hasOwn(pages, id) ? id : null;
}
