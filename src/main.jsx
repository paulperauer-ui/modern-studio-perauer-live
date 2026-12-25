import React from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import { updateMetadata } from "./metadata";
import "./styles.css";

const root = document.getElementById("root");
const lang = /^\/en(?:\/|$)/.test(window.location.pathname) ? "en" : document.documentElement.lang;
updateMetadata(document, lang);
const app = <React.StrictMode><App initialLang={lang} /></React.StrictMode>;
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
