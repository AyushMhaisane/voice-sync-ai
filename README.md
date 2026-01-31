# 🎙️ Voice Sync AI

A real-time, low-latency speech-to-text application powered by **Google Gemini 2.0 Flash**. 
This project features a dual-architecture with a React frontend (Vite) and a Node.js WebSocket backend.

![Project Demo](https://placehold.co/600x400?text=Insert+Demo+Screenshot+Here)

## 🚀 Features
- **Real-Time Transcription:** Sub-millisecond streaming using WebSockets.
- **Visualizer:** 60FPS circular audio visualizer using HTML5 Canvas API.
- **AI-Powered:** Uses Gemini 2.0 Flash for high-accuracy English transcription.
- **AudioWorklet:** Processes raw PCM audio chunks on a separate thread for performance.

## 🛠️ Tech Stack
- **Frontend:** React.js, Tailwind CSS, Lucide React, Vite
- **Backend:** Node.js, `ws` (WebSocket), Google Generative AI SDK
- **Audio:** Web Audio API, AudioWorklet, PCM Encoding

## 📦 Installation & Run Guide

### 1. Clone the Repository
```bash
git clone [https://github.com/AyushMhaisane/voice-sync-ai.git](https://github.com/AyushMhaisane/voice-sync-ai.git)
cd voice-sync-ai