import fs from "fs";
import path from "path";
import express from "express";
import { fileURLToPath } from "url";

// Karena di ESM tidak ada __dirname, kita bikin manual
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Ambil semua file route kecuali index.js
const routeFiles = fs
    .readdirSync(__dirname)
    .filter((file) => file !== "index.js" && file.endsWith(".route.js"));

// Import semua file route
for (const file of routeFiles) {
    const { default: route } = await import(path.join(__dirname, file));
    router.use("/", route);
}

export default router;