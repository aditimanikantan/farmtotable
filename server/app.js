// Builds the Express app without starting it, so tests can use it directly.
import express from "express";
import cors from "cors";
import router from "../router/router.js";
import { CLIENT_ORIGIN } from "./config.js";

export function createApp() {
  const app = express();
  app.use(cors({ origin: CLIENT_ORIGIN }));
  app.use(express.json());
  router(app);
  return app;
}
