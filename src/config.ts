import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.join(__dirname, "..", ".env") });

export const config = {
  port: parseInt(process.env.PORT || "3000", 10),
  jwtSecret: process.env.JWT_SECRET || "dev-secret-change-me",
  jwtExpiresIn: 86400, // 24 hours in seconds
  dbPath: process.env.DB_PATH || path.join(__dirname, "..", "data", "trimem.db"),
  bcryptRounds: 12,
};
