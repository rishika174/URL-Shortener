import { writeFile, readFile } from "fs/promises";
import { createServer } from "http";
import path from "path";
import crypto from "crypto";

const PORT = 3000;
const DATA_FILE = path.join("data", "links.json"); // data ke ander links.json hoga

const serveFile = async (res, filePath, contentType) => {
    try {
        const data = await readFile(filePath);
        res.writeHead(200, { "Content-Type": contentType });
        res.end(data);
    } catch {
        res.writeHead(404, { "Content-Type": "text/plain" });
        res.end("404 Page not found");
    }
};

const loadLink = async () => {
    try {
        const data = await readFile(DATA_FILE, "utf-8");
        return JSON.parse(data); // Parses JSON correctly
    } catch (error) {
        if (error.code === "ENOENT") { // If file does not exist
            await writeFile(DATA_FILE, JSON.stringify({})); // Create new file with empty object
            return {};
        }
        throw error;
    }
};

const saveLinks = async (links) => {
    await writeFile(DATA_FILE, JSON.stringify(links));
};

const server = createServer(async (req, res) => {
    console.log(req.method, req.url);

    if (req.method === "GET") {
        if (req.url === "/") {
            return serveFile(res, path.join("public", "index.html"), "text/html");
        } else if (req.url === "/style.css") {
            return serveFile(res, path.join("public", "style.css"), "text/css");
        } else if (req.url === "/links") { // Serve JSON links
            const links = await loadLink();
            res.writeHead(200, { "Content-Type": "application/json" });
            return res.end(JSON.stringify(links));
        }
        else {
            const links=await loadLink();
            const shortCode=req.url.slice(1);
            console.log("link redirect",req.url);
            if(links[shortCode]){
                res.writeHead(302,{location:link[shortCode]});
                return res.end();
            }
            res.writeHead(400,{"Content-Type":"text/plain"});
            return res.end("Shortened url not found")
        }
    }

    if (req.method === "POST" && req.url === "/shorten") {
        const links = await loadLink();
        let body = "";

        req.on("data", (chunk) => (body += chunk)); // Receive data chunk

        req.on("end", async () => {
            console.log(body);
            try {
                const { url, shortCode } = JSON.parse(body);

                if (!url) {
                    res.writeHead(400, { "Content-Type": "text/plain" });
                    return res.end("URL is required");
                }

                const finalShortCode = shortCode || crypto.randomBytes(4).toString("hex");

                if (links[finalShortCode]) {
                    res.writeHead(400, { "Content-Type": "text/plain" });
                    return res.end("Short code already exists. please choose another");
                }

                links[finalShortCode] = url;
                await saveLinks(links);

                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ success: true, shortCode: finalShortCode }));
            } catch (error) {
                res.writeHead(400, { "Content-Type": "text/plain" });
                res.end("Invalid JSON data");
            }
        });
        return;
    }

    // 404 for all other requests
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("404 Page not found");
});

server.listen(PORT, () => {
    console.log(`Running at http://localhost:${PORT}`);
});
