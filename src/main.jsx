import React from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { App } from "./App.jsx";
import { hashPage, href, release } from "./navigation.js";
import "./styles.css";

const root = document.getElementById("root");
const legacyPage = release && hashPage();
if (legacyPage) {
  location.replace(href(legacyPage));
} else if (root.dataset.page) {
  hydrateRoot(root, <App initialPage={root.dataset.page}/>);
} else {
  createRoot(root).render(<React.StrictMode><App/></React.StrictMode>);
}
