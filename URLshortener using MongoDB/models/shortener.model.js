import { readFile, writeFile } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

// Polyfill __dirname in module scope
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// const DATA_FILE = path.join(__dirname, "../data/links.json");

// export const loadLink = async () => {
//     try {
//         const data = await readFile(DATA_FILE, "utf-8");
//         return JSON.parse(data);
//     } catch (error) {
//         if (error.code === "ENOENT") {
//             await writeFile(DATA_FILE, JSON.stringify({}));
//             return {};
//         }
//         throw error;
//     }
// };

// export const saveLinks = async (links) => {
//     await writeFile(DATA_FILE, JSON.stringify(links, null, 2));
// };

import { dbClient } from "../config/db-client.js";   // ✅ fixed: named import
import { env } from "../config/env.js";

// ✅ get database from MongoClient
const db = dbClient.db(env.MONGODB_DATABASE_NAME);
const shortenerCollection = db.collection("shorteners");

export const loadLink = async () => {
    return shortenerCollection.find().toArray();
};

export const saveLinks = async (link) => {   // ✅ take link as parameter
    return shortenerCollection.insertOne(link);
};

export const getLinkByShortCode = async (shortCode) => {
    return await shortenerCollection.findOne({ shortCode });   // ✅ findOne instead of find()
};
