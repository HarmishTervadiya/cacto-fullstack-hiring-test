import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import releaseRouter from "./routes/release.routes.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/releases", releaseRouter);

const clientDist = path.join(__dirname, "../../client/dist");
app.use(express.static(clientDist));
app.get("/{*splat}", (req, res) => {
  res.sendFile(path.join(clientDist, "index.html"));
});

export { app };
