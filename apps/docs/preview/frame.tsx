import { createRoot } from "react-dom/client";
import "@/lib/engines";
import { FrameContent } from "@/components/frame";
import "@/styles/app.css";

const root = document.getElementById("root");
if (root) createRoot(root).render(<FrameContent />);
