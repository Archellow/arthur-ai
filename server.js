
const express = require("express");
const OpenAI = require("openai");
require("dotenv").config();

const app = express();

/* ==============================
   ARTHUR AI CONFIGURATION
============================== */

const PORT = process.env.PORT || 3000;

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL:
    process.env.OPENAI_BASE_URL ||
    "https://router.bangunweb.com/v1"
});

/* ==============================
   MIDDLEWARE
============================== */

app.use(express.json({
  limit: "25mb"
}));

app.use(express.static(__dirname));

/* ==============================
   HOME PAGE
============================== */

app.get("/", (req, res) => {
  res.sendFile(__dirname + "/index.html");
});

/* ==============================
   HEALTH CHECK
============================== */

app.get("/health", (req, res) => {
  res.json({
    status: "online",
    name: "Arthur AI",
    version: "1.0.0"
  });
});

/* ==============================
   CHAT API
============================== */

app.post("/api/chat", async (req, res) => {
  try {
    const {
      message,
      image,
      history = []
    } = req.body;

    if (!message && !image) {
      return res.status(400).json({
        answer: "Silakan tulis pesan atau kirim gambar."
      });
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({
        answer: "API Key belum dikonfigurasi di Render."
      });
    }

    const messages = [
      {
        role: "system",
        content:
          "Kamu adalah Arthur AI, asisten AI yang ramah, " +
          "cerdas, dan membantu. Jawab menggunakan bahasa " +
          "pengguna. Berikan jawaban yang jelas, akurat, " +
          "dan mudah dipahami."
      }
    ];

    /* CHAT HISTORY */

    const previousHistory = Array.isArray(history)
      ? history.slice(-20, -1)
      : [];

    previousHistory.forEach(item => {
      if (
        item &&
        ["user", "assistant"].includes(item.role) &&
        typeof item.content === "string"
      ) {
        messages.push({
          role: item.role,
          content: item.content
        });
      }
    });

    /* USER MESSAGE */

    if (image) {
      messages.push({
        role: "user",
        content: [
          {
            type: "text",
            text: message || "Tolong periksa gambar ini."
          },
          {
            type: "image_url",
            image_url: {
              url: image
            }
          }
        ]
      });
    } else {
      messages.push({
        role: "user",
        content: message
      });
    }

    /* AI RESPONSE */

    const response = await client.chat.completions.create({
      model: process.env.AI_MODEL || "bw-swift",
      messages: messages
    });

    const answer =
      response.choices?.[0]?.message?.content ||
      "Maaf, Arthur belum mendapatkan jawaban.";

    return res.json({
      answer: answer
    });

  } catch (error) {
    console.error("ARTHUR AI ERROR:", error);

    return res.status(500).json({
      answer:
        "Maaf, Arthur AI gagal terhubung ke server AI. " +
        "Silakan periksa API Key, model, atau koneksi."
    });
  }
});

/* ==============================
   404 HANDLER
============================== */

app.use((req, res) => {
  res.status(404).json({
    error: "Halaman tidak ditemukan."
  });
});

/* ==============================
   START SERVER
============================== */

app.listen(PORT, "0.0.0.0", () => {
  console.log("----------------------------------");
  console.log("       ARTHUR AI SERVER");
  console.log("----------------------------------");
  console.log("Status : ONLINE");
  console.log("Port   : " + PORT);
  console.log("API    : /api/chat");
  console.log("Health : /health");
  console.log("----------------------------------");
});
