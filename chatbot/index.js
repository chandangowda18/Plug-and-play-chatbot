// index.js
import express from "express";
import cors from "cors";
import { chat } from "./chat.js";

const app = express();
app.use(cors({origin:"*"}));
app.use(express.json());

// streaming endpoint
app.post("/chat", async (req, res) => {
  const { query, userId = "salman" } = req.body;

  if (!query) {
    return res.status(400).json({ error: "Missing query in request body" });
  }

  // setup SSE headers
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  try {
    await chat(query, userId, (token) => {
      res.write(`data: ${token}\n\n`); // stream token
    });

    res.write("data: [DONE]\n\n");
    res.end();
  } catch (err) {
    console.error("Error in chat stream:", err);
    res.write(`data: [ERROR] ${err.message}\n\n`);
    res.end();
  }
});

app.get("/chat/stream", async (req, res) => {
  const { query, userId = "" } = req.query;
 
  if (!query) {
    res.writeHead(400, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Missing query in request" }));
    return;
  }
 
  // SSE headers
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
 
  try {
    await chat(query, userId, (token) => {
      // Proper SSE format
      res.write(`data: ${token.replace(/\n/g, '\\n')}\n\n`);
    });
 
    res.write("data: [DONE]\n\n");
    res.end();
  } catch (err) {
    console.error("Error in chat stream:", err);
    res.write(`data: [ERROR] ${err.message}\n\n`);
    res.end();
  }
});
app.listen(4000, () => {
  console.log("server is listening on port 4000");
});
