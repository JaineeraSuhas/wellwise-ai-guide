import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import "./i18n/config";
import { startTranslation } from "./lib/domTranslate";
import { useLanguage } from "./lib/i18n";

createRoot(document.getElementById("root")!).render(<App />);

startTranslation(useLanguage().language);
