// Entry point: connect to MongoDB first, then start listening.
import mongoose from "mongoose";
import { createApp } from "./app.js";
import { PORT, MONGODB_URI, getJwtSecret } from "./config.js";

async function start() {
  if (!MONGODB_URI) {
    console.error("MONGODB_URI is not set. Copy .env.example to .env and fill it in.");
    process.exit(1);
  }
  getJwtSecret(); // fail fast if the secret is missing

  try {
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB");
  } catch (error) {
    console.error("Unable to connect to MongoDB:", error.message);
    process.exit(1);
  }

  const app = createApp();
  app.listen(PORT, () => console.log(`API listening at http://localhost:${PORT}`));
}

process.on("SIGINT", async () => {
  await mongoose.connection.close();
  console.log("MongoDB connection closed");
  process.exit(0);
});

start();
