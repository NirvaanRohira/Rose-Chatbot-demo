import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const N8N_WEBHOOK = process.env.N8N_WEBHOOK; // e.g. https://<n8n-host>/webhook/chat
if (!N8N_WEBHOOK) console.warn("⚠️ Missing N8N_WEBHOOK in .env");

app.post("/api/chat", async (req, res) => {
  try {
    const r = await fetch(N8N_WEBHOOK, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body),
    });
    const data = await r.json().catch(() => ({ error: "bad_json" }));
    res.set("Cache-Control", "no-store");
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(502).json({ reply: "Backend unavailable.", error: "proxy_failed" });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`▶ http://localhost:${port}`));