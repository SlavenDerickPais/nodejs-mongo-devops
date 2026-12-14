const express = require("express");
const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema({
  title: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const Item = mongoose.models.Item || mongoose.model("Item", itemSchema);

function getDbStatus() {
  const states = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };
  return states[mongoose.connection.readyState] || "unknown";
}

function createApp() {
  const app = express();
  app.use(express.json());

  app.get("/", (req, res) => {
    const dbStatus = getDbStatus();
    res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Node.js + MongoDB DevOps App</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #f8fafc; margin: 40px; color: #0f172a; }
    .box { max-width: 600px; margin: auto; background: #fff; padding: 28px; border-radius: 12px; box-shadow: 0 6px 20px rgba(0,0,0,0.08); }
    .status { display: inline-block; padding: 4px 10px; border-radius: 999px; background: #dbeafe; color: #1d4ed8; font-weight: 600; font-size: 0.85rem; }
    form { display: flex; gap: 8px; margin: 20px 0; }
    input { flex: 1; padding: 10px; border: 1px solid #cbd5e1; border-radius: 8px; }
    button { padding: 10px 16px; border: none; border-radius: 8px; background: #2563eb; color: #fff; font-weight: 600; cursor: pointer; }
    ul { padding-left: 20px; }
  </style>
</head>
<body>
  <div class="box">
    <h1>Node.js + MongoDB Devops Portal</h1>
    <p>MongoDB Status: <span class="status">${dbStatus}</span></p>
    <form onsubmit="addItem(event)">
      <input id="title" type="text" placeholder="Enter an item to save in MongoDB..." required />
      <button type="submit">Save</button>
    </form>
    <h3>Saved Items (Persistent Volume)</h3>
    <ul id="items"></ul>
  </div>
  <script>
    async function loadItems() {
      const res = await fetch('/api/items');
      if (!res.ok) return;
      const items = await res.json();
      document.getElementById('items').innerHTML = items.map(i => '<li>' + i.title + '</li>').join('');
    }
    async function addItem(e) {
      e.preventDefault();
      const input = document.getElementById('title');
      await fetch('/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: input.value })
      });
      input.value = '';
      loadItems();
    }
    loadItems();
  </script>
</body>
</html>`);
  });

  app.get("/health", (req, res) => {
    res.json({
      status: "ok",
      app: "nodejs-mongo-app",
      database: getDbStatus(),
    });
  });

  app.get("/api/items", async (req, res) => {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: "MongoDB not connected" });
    }
    const items = await Item.find().sort({ createdAt: -1 }).limit(20);
    return res.json(items);
  });

  app.post("/api/items", async (req, res) => {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: "MongoDB not connected" });
    }
    const { title } = req.body || {};
    if (!title) {
      return res.status(400).json({ error: "title is required" });
    }
    const item = await Item.create({ title });
    return res.status(201).json(item);
  });

  return app;
}

module.exports = { createApp, Item };
