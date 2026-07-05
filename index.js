import { GoogleGenAI } from "@google/genai";
import "dotenv/config";
import express from "express";
import multer from "multer";
import cors from "cors";
import fs from "fs/promises";

const model = process.env.MODEL || "gemini-2.5-flash";
const key = process.env.GEMINI_API_KEY;

const ai = new GoogleGenAI({
  apiKey: key,
});

const app = express();
const upload = multer();

const port = 8000;

app.use(cors());
app.use(express.json());

// app.post("/generate-from-audio", upload.single("audio"), //ini audio
// app.post("/generate-from-document", upload.single("document"), //ini document
// app.post("/generate-from-image", upload.single("image"), //ini iamge

// app.post("/generate-from-multimodal", upload.single("file"),
//   async (req, res) => {
//     const { prompt } = req.body;

//     // Proteksi agar tidak crash jika file document kosong
//     if (!req.file) {
//       return res.status(400).json({ error: "audio file is required." });
//     }

//     try {
//       const base64document = req.file.buffer.toString("base64");

//       const response = await ai.models.generateContent({
//         model: process.env.MODEL || "gemini-2.5-flash",
//         contents: [
//           prompt || "anaylze the file.", // Teks langsung tanpa objek rumit
//           {
//             inlineData: {
//               data: base64document,
//               mimeType: req.file.mimetype, // Menggunakan mimetype bawaan file
//             },
//           },
//         ],
//       });

//       res.status(200).json({ output: response.text });
//     } catch (error) {
//       console.error("Error Detail dari Gemini:", error);
//       res.status(500).json({
//         error: "An error occurred while generating from the audio.",
//       });
//     }
//   }
// );

app.post("/api/chat", async (req, res) => {
  const { conversation } = req.body;
  try {
    if (!Array.isArray(conversation)) {
      throw new Error("Conversation must be an array of messages.");
    }

    const contents = conversation.map(({ role, text }) => ({
      role,
      parts: [{ text }],
    }));

    // 1. Memanggil API Gemini
    const response = await ai.models.generateContent({
      model: process.env.MODEL || "gemini-2.5-flash",
      contents,
      config: {
        temperature: 0.9,
        systemInstruction: "jawab hanya dengan menggunakan bahasa indonesia, tanpa menggunakan markdown",
      },
    }); 

    // 2. Mengirim respons sukses (Harus di dalam blok try)
    res.status(200).json({ output: response.text });

  } catch (error) {
    console.error("Error Detail dari Gemini:", error);
    // 3. Mengirim respons error ke client agar server tidak gantung
    res.status(500).json({ error: "Internal Server Error" });
  }
}); 
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
