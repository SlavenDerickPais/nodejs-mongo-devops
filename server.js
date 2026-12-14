const mongoose = require("mongoose");
const { createApp } = require("./app");

const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://mongodb:27017/devopsdb";

const app = createApp();

async function connectWithRetry() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB:", MONGO_URI);
  } catch (err) {
    console.error("MongoDB connection failed, retrying in 3s...", err.message);
    setTimeout(connectWithRetry, 3000);
  }
}

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Node.js app listening on port ${PORT}`);
  connectWithRetry();
});
