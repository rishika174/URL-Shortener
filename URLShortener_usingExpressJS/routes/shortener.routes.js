// import express from "express";
// const router=express.Router();
import crypto from "crypto";
import path from "path";
import { Router } from "express";
import { readFile, writeFile } from "fs/promises";
import { fileURLToPath } from "url";

// Polyfill __dirname in module scope
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = Router();
// Correct: both data and views are in project root, so use "../" from routes directory!
const DATA_FILE = path.join(__dirname, "../data/links.json");

const loadLink = async () => {
    try {
        const data = await readFile(DATA_FILE, "utf-8");
        return JSON.parse(data);
    } catch (error) {
        if (error.code === "ENOENT") {
            await writeFile(DATA_FILE, JSON.stringify({}));
            return {};
        }
        throw error;
    }
};

const saveLinks = async (links) => {
    await writeFile(DATA_FILE, JSON.stringify(links, null, 2));
};

// app.get("/", async (req, res) => {
router.get("/", async (req, res) => {
    try {
        // Correct path: views is one directory up from routes/
        const file = await readFile(path.join(__dirname, "../views", "index.html"));
        const links = await loadLink();
        const content = file.toString().replace(
            "{{shortened_urls}}",
            Object.entries(links)
                .map(
                    ([shortCode, url]) =>
                        `<li><a href="/${shortCode}" target="_blank">${req.hostname}/${shortCode}</a> - ${url}</li>`
                )
                .join("")
        );
        return res.send(content);
    } catch (error) {
        console.error("GET / error:", error);
        return res.status(500).send("Internal Server Error");
    }
});

// app.post("/", async (req, res) => {
router.post("/", async (req, res) => {
    try {
        const { url, shortCode } = req.body;
        if (!url) return res.status(400).send("URL is required");
        const finalShortCode = shortCode || crypto.randomBytes(4).toString("hex");
        const links = await loadLink();
        if (links[finalShortCode]) {
            return res.status(400).send("Already Exists. Choose Another ");
        }
        links[finalShortCode] = url;
        await saveLinks(links);
        return res.redirect("/");
    } catch (error) {
        console.error("POST / error:", error);
        return res.status(500).send("Internal server error");
    }
});

// app.get("/:shortCode", async (req, res) => {
router.get("/:shortCode", async (req, res) => {
    try {
        const { shortCode } = req.params;
        const links = await loadLink();
        if (!links[shortCode]) return res.status(404).send("404 error occurred");
        return res.redirect(links[shortCode]);
    } catch (err) {
        console.error("/:shortCode error:", err);
        return res.status(500).send("internal server error");
    }
});

// default
export default router;

//named exports
// export const shortenerRoutes=router;
