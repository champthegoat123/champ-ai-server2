
import express from "express";
import cors from "cors";
import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Allow your Neocities website to contact this server.
app.use(cors({
  origin: [
    "https://champthegoat.neocities.org",
    "http://localhost:3000"
  ]
}));

app.use(express.json({ limit: "15mb" }));

const modes = {
  general: "You are Champ AI, a helpful all-in-one AI assistant.",
  coding: "You are Champ AI, an expert coding assistant. Give complete working code and explain it simply.",
  creative: "You are Champ AI, a creative assistant who helps with stories, music, games, and ideas.",
  tutor: "You are Champ AI, a friendly tutor. Explain things step by step in beginner-friendly language."
};

app.get("/", (req, res) => {
  res.json({
    name: "Champ AI Server",
    status: "online"
  });
});

app.post("/api/chat", async (req, res) => {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({
        error: "The server API key has not been configured."
      });
    }

    const { message, mode = "general", image } = req.body || {};

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        error: "Please provide a message."
      });
    }

    if (message.length > 20000) {
      return res.status(400).json({
        error: "Your message is too long."
      });
    }

    const instructions = modes[mode] || modes.general;

    let input = message;

    if (image && typeof image === "string" &&
        image.startsWith("data:image/")) {
      input = [{
        role: "user",
        content: [
          { type: "input_text", text: message },
          { type: "input_image", image_url: image }
        ]
      }];
    }

    const response = await openai.responses.create({
      model: "gpt-5.5",
      instructions,
      input
    });

    res.json({
      reply: response.output_text || "I couldn't generate a response."
    });

  } catch (error) {
    console.error("Champ AI error:", error);

    res.status(500).json({
      error: "Champ AI couldn't respond. Please try again."
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Champ AI server running on port ${PORT}`);
});
