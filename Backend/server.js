// src/server.js
import dotenv from "dotenv";
import colors from "colors";
import connectDB from "./src/config/db.js";
import app from "./app.js";

// ✅ ONLY load dotenv in local development
if (process.env.NODE_ENV !== "production") {
  dotenv.config();
}

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(
        `Server running in ${
          process.env.NODE_ENV || "development"
        } mode on port ${PORT}`.cyan
      );
    });
  })
  .catch((err) => {
    console.error("Failed to connect DB:", err);
    process.exit(1);
  });
