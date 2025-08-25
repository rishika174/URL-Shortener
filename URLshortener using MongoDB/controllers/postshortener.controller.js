import crypto from "crypto";
import { loadLink, saveLinks, getLinkByShortCode } from "../models/shortener.model.js";

export const getShortenerPage = async (req, res) => {
    try {
        const links = await loadLink();
        return res.render("index", { links, host: req.headers.host });
    } catch (error) {
        console.error("GET / error:", error);
        return res.status(500).send("Internal Server Error");
    }
};

export const postURLShortener = async (req, res) => {
    try {
        const { url, shortCode } = req.body;
        if (!url) return res.status(400).send("URL is required");

        const finalShortCode = shortCode || crypto.randomBytes(4).toString("hex");
        const links = await loadLink();

        if (links[finalShortCode]) {
            return res.status(400).send("Already Exists. Choose Another");
        }

        // links[finalShortCode] = url;
        // await saveLinks(links);
        await saveLinks({url,shortCode});

        return res.redirect("/");
    } catch (error) {
        console.error("POST / error:", error);
        return res.status(500).send("Internal server error");
    }
};

export const redirectToShortLink = async (req, res) => {
    try {
        const { shortCode } = req.params;
        // const links = await loadLink();
        // if (!links[shortCode]) return res.status(404).send("404 error occurred");
        const link=await getLinkByShortCode(shortCode);
        if(!link) return res.redirect("/404");
        return res.redirect(links.url);
    } catch (err) {
        console.error("/:shortCode error:", err);
        return res.status(500).send("internal server error");
    }
};
