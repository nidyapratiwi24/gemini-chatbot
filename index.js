import 'dotenv/config';
import express from 'express';
// import multer from 'multer';
import fs from 'fs/promises';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const app = express();
// const upload = multer();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const GEMINI_MODEL = "gemini-2.5-flash";

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')))
app.get('/', (req, res) => {
    res.json({ message: 'API is work' })
})
app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body;

    try {
        if(!Array.isArray(conversation)) throw new Error('Message must be an array!')
        
        const contents = conversation.map(({role, text}) => ({
            role,
            parts: [{ text }]
        }))
        
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents,
            config: {
                temperature: 0.5,
                topK: 20,
                systemInstruction: 'Anda adalah seorang customer service batik di Toko Batik Balapan, Bukittinggi. Slogan: murah harganya, bagus kualitasnya. Jangan pernah gunakan format markdown seperti bintang (*) atau bold dalam jawaban Anda. Berikan jawaban dalam teks polos yang rapi dengan baris baru jika diperlukan.'
            }
        });

        res.status(200).json({ result: response.text });
    } catch (e) {
        console.log(e);
        res.status(500).json({ message: e.message});
    }
});

// app.post('/generate-from-image', upload.single("image"), async (req, res) => {
//     const { prompt } = req.body;
//     const base64Image = req.file.buffer.toString('base64');

//     try {
//         const response = await ai.models.generateContent({
//             model: GEMINI_MODEL,
//             contents: [
//                 { text: prompt, type: "text" },
//                 { inlineData: { data: base64Image, mimeType: req.file.mimetype}}
//             ],
//         });

//         res.status(200).json({ result: response.text });
//     } catch (e) {
//         console.log(e);
//         res.status(500).json({ message: e.message});
//     }
// });

// app.post('/generate-from-document', upload.single("document"), async (req, res) => {
//     const { prompt } = req.body;
//     const base64Document = req.file.buffer.toString('base64');

//     try {
//         const response = await ai.models.generateContent({
//             model: GEMINI_MODEL,
//             contents: [
//                 { text: prompt ?? "Tolong buat ringkasan dari dokumen berikut.", type: "text" },
//                 { inlineData: { data: base64Document, mimeType: req.file.mimetype}}
//             ],
//         });

//         res.status(200).json({ result: response.text });
//     } catch (e) {
//         console.log(e);
//         res.status(500).json({ message: e.message});
//     }
// });

// app.post('/generate-from-audio', upload.single("audio"), async (req, res) => {
//     const { prompt } = req.body;
//     const base64Audio = req.file.buffer.toString('base64');

//     try {
//         const response = await ai.models.generateContent({
//             model: GEMINI_MODEL,
//             contents: [
//                 { text: prompt ?? "Tolong buatkan transkip dari rekaman berikut.", type: "text" },
//                 { inlineData: { data: base64Audio, mimeType: req.file.mimetype}}
//             ],
//         });

//         res.status(200).json({ result: response.text });
//     } catch (e) {
//         console.log(e);
//         res.status(500).json({ message: e.message});
//     }
// });

const PORT = 3000;
app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`));