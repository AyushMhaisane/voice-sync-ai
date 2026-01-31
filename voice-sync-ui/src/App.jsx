import { useEffect, useRef } from "react";
import { useAudioAnalyzer } from "./hooks/useAudioAnalyzer";
import { CircularVisualizer } from "./components/CircularVisualizer";

function App() {
  const { audioData, transcript, isListening, startAudio, stopAudio } = useAudioAnalyzer();

  const endOfTextRef = useRef(null);
  useEffect(() => {
    endOfTextRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [transcript]);

  return (
    // 1. BACKGROUND UPGRADE: Radial Gradient "Spotlight"
    <div className="w-full h-screen bg-slate-950 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black text-white overflow-hidden flex flex-col font-sans">

      {/* HEADER */}
      <div className="w-full flex justify-center pt-10 z-30">
        <h1 className="text-6xl font-black tracking-tight bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(34,211,238,0.4)]">
          VOICE SYNC <span className="text-white/90 font-thin">AI</span>
        </h1>
      </div>

      {/* MAIN GRID */}
      <div className="flex-1 w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-0 items-center px-6 relative z-10">

        {/* LEFT: VISUALIZER */}
        <div className="w-full h-full flex items-center justify-center min-h-[400px]">
          {/* Added animation to the container */}
          <div className={`transition-all duration-700 ${isListening ? "scale-110 drop-shadow-[0_0_50px_rgba(59,130,246,0.5)]" : "scale-100 opacity-80"}`}>
            <CircularVisualizer audioData={audioData} />
          </div>
        </div>

        {/* RIGHT: GLASS BOX & CONTROLS */}
        <div className="w-full h-full flex flex-col justify-center gap-10 px-4 md:px-12">

          {/* GLASS CARD */}
          <div className="relative group w-full max-w-lg h-[450px]">
            {/* Animated Border Gradient */}
            <div className={`absolute -inset-[2px] bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 rounded-3xl opacity-30 blur-md transition duration-1000 ${isListening ? "opacity-70" : "opacity-30"}`}></div>

            {/* The Actual Box */}
            <div className="relative w-full h-full bg-slate-900/60 backdrop-blur-2xl rounded-3xl border border-white/10 p-8 shadow-2xl overflow-y-auto custom-scrollbar">

              {transcript ? (
                <p className="text-xl text-slate-100 leading-8 font-light tracking-wide whitespace-pre-wrap">
                  {transcript}
                  <span className="inline-block w-2 h-6 ml-1 bg-cyan-400 animate-pulse align-middle rounded-full" />
                </p>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-white/20 gap-4">
                  <div className="p-4 rounded-full bg-white/5 animate-pulse">
                    <span className="text-5xl">🎙️</span>
                  </div>
                  <p className="text-lg font-light tracking-wider">Waiting for voice input...</p>
                </div>
              )}
            </div>
          </div>

          {/* BUTTON */}
          <div className="flex justify-center md:justify-start pl-2">
            <button
              onClick={isListening ? stopAudio : startAudio}
              className={`
                relative px-10 py-4 rounded-full font-bold text-lg tracking-widest transition-all duration-500 transform hover:scale-105 active:scale-95 shadow-2xl border border-white/10
                ${isListening
                  ? "bg-gradient-to-r from-rose-600 to-pink-600 shadow-rose-500/40 text-white"
                  : "bg-gradient-to-r from-cyan-600 to-blue-600 shadow-cyan-500/40 text-white"
                }
              `}
            >
              {isListening ? "STOP SESSION" : "START LISTENING"}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}

export default App;