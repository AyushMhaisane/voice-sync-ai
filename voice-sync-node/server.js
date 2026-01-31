// server.js
require('dotenv').config();
const WebSocket = require('ws');
const http = require('http');

const PORT = 8080;
// Make sure to create a .env file with your key!
const API_KEY = process.env.GEMINI_API_KEY; 

if (!API_KEY) {
    console.error("❌ Error: GEMINI_API_KEY is missing in .env file");
    process.exit(1);
}

// 1. Create a basic HTTP server
const server = http.createServer((req, res) => {
    res.writeHead(200);
    res.end('Voice Sync AI (Node.js) is Running!');
});

// 2. Create the WebSocket Server (Listens for React Frontend)
const wss = new WebSocket.Server({ server, path: '/listen' });

wss.on('connection', (clientSocket) => {
    console.log("✅ Frontend Connected");

    // 3. Connect to Google Gemini 2.0 Flash
    const geminiUrl = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContent?key=${API_KEY}`;
    
    const geminiSocket = new WebSocket(geminiUrl);

    geminiSocket.on('open', () => {
        console.log("🔌 Connected to Gemini");

        // 4. Send the Setup Message (Handshake)
        // We use the same "Transcriber" instructions from your Java project
        const setupMsg = {
            setup: {
                model: "models/gemini-2.0-flash-exp",
                generationConfig: { 
                    responseModalities: ["TEXT"] // We only want Text back
                },
                systemInstruction: {
                    parts: [{ 
                        text: "You are a real-time translator and transcriber. Listen to the user's audio. If they speak English, transcribe it. If they speak any other language, translate it immediately into English. Output ONLY the final English text in the Latin alphabet. Do not add conversational filler."
                    }]
                }
            }
        };
        geminiSocket.send(JSON.stringify(setupMsg));
    });

    // 5. Handle Messages from Gemini
    geminiSocket.on('message', (data) => {
        const msg = data.toString();
        // Forward the text JSON straight back to React
        clientSocket.send(msg);
    });

    geminiSocket.on('error', (err) => console.error("❌ Gemini Error:", err));
    geminiSocket.on('close', () => console.log("⚠️ Gemini Disconnected"));

    // 6. Handle Audio from React Frontend
    clientSocket.on('message', (data) => {
        // 'data' is the raw binary PCM audio from your browser
        if (geminiSocket.readyState === WebSocket.OPEN) {
            
            // Convert binary -> Base64 for Google
            const base64Audio = data.toString('base64');
            
            const audioMessage = {
                realtime_input: {
                    media_chunks: [{
                        // ⚠️ CRITICAL: Must match your browser rate (48000)
                        mime_type: "audio/pcm;rate=48000",
                        data: base64Audio
                    }]
                }
            };
            geminiSocket.send(JSON.stringify(audioMessage));
        }
    });

    clientSocket.on('close', () => {
        console.log("Frontend Disconnected");
        if (geminiSocket.readyState === WebSocket.OPEN) {
            geminiSocket.close();
        }
    });
});

server.listen(PORT, () => {
    console.log(`🚀 Node.js Server running on ws://localhost:${PORT}/listen`);
});