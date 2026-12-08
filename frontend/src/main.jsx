import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

document.title = "Sign in · FitGenAI";

const rootEl = document.documentElement;
const prefersReduced =
  window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if ("animate" in rootEl && !prefersReduced) {
  rootEl.classList.add("is-entering");
  window.__entranceFailsafe = window.setTimeout(() => {
    rootEl.classList.remove("is-entering");
  }, 3000);
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);