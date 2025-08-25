import path from "path";
import { Router } from "express";
import { fileURLToPath } from "url";
import { postURLShortener, getShortenerPage, redirectToShortLink } from "../controllers/postshortener.controller.js";

// Polyfill __dirname in module scope
const __filename = fileURLToPath(import.meta.url);
export const __dirname = path.dirname(__filename);

const router = Router();

router.get("/", getShortenerPage);
router.post("/", postURLShortener);
router.get("/:shortCode", redirectToShortLink);

export default router;
