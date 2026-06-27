import { createRoot } from "react-dom/client";
import { initializeWebMCPPolyfill } from "@mcp-b/webmcp-polyfill";
import App from "./App";
import "./index.css";

initializeWebMCPPolyfill();

createRoot(document.getElementById("root")!).render(<App />);
