import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { Sequelize, DataTypes } from "sequelize";
import sequelize from "../../databases/mysql.database.js";

// Karena ESM tidak mendukung __dirname dan __filename secara default
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = {};

// Baca semua file model dengan ekstensi `.model.js`
const modelFiles = fs
    .readdirSync(__dirname)
    .filter(
        (file) =>
            file.indexOf(".") !== 0 &&
            file !== path.basename(__filename) &&
            file.endsWith(".model.js")
    );

// Import setiap model secara dinamis
for (const file of modelFiles) {
    const { default: modelDefiner } = await import(path.join(__dirname, file));
    const model = modelDefiner(sequelize, DataTypes);
    db[model.name] = model;
}

// Hubungkan asosiasi jika ada
for (const modelName of Object.keys(db)) {
    if (db[modelName].associate) {
        db[modelName].associate(db);
    }
}

db.sequelize = sequelize;
db.Sequelize = Sequelize;

export default db;
