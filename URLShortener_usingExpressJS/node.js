import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import router from "./routes/shortener.routes.js";
// import {shortenerRoutes} from "./routes/shortener.routes.js"; //named exports

// Polyfill __dirname for ES modules (so we can join paths)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json()); // In case someone uses JSON requests
app.use(router);
// app.use(shortenerRoutes);//for named exports

app.listen(PORT, () => {
    console.log(`Running at http://localhost:${PORT}`);
});
