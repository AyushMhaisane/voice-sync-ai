import { useState, useRef } from "react";

export const useAudioAnalyzer = () => {
  const [audioData, setAudioData] = useState(null);
  const [transcript, setTranscript] = useState("");
  const [isListening, setIsListening] = useState(false);

  const audioContextRef = useRef(null);
  const socketRef = useRef(null);
  const workletNodeRef = useRef(null);
  const inputRef = useRef(null);
  const analyserRef = useRef(null);
  const animationFrameRef = useRef(null);

  const startAudio = async () => {
    try {
      setIsListening(true);
      const socket = new WebSocket("ws://localhost:8080/listen");
      socket.binaryType = "arraybuffer";
      
      socket.onopen = () => {
        console.log("✅ WebSocket Connected");
        socketRef.current = socket;
      };

      socket.onmessage = (event) => {
        try {
          const response = JSON.parse(event.data);
          const text = response?.serverContent?.modelTurn?.parts?.[0]?.text;
          if (text) {
            setTranscript((prev) => prev + text);
          }
        } catch (e) {
          console.error("Error parsing JSON:", e);
        }
      };

      // 1. Get Microphone Stream
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: { channelCount: 1 } 
      });

      // 2. Setup Audio Context
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      const audioContext = new AudioContextClass();
      audioContextRef.current = audioContext;

      // 3. Load the AudioWorklet Module
      // This path must match where you created the file in 'public'
      await audioContext.audioWorklet.addModule("/audio-processor.js");

      // 4. Create Nodes
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      analyserRef.current = analyser;

      const source = audioContext.createMediaStreamSource(stream);
      
      // Create the Worklet Node using the name registered in the file
      const workletNode = new AudioWorkletNode(audioContext, "audio-processor");

      // 5. Connect the Graph: Source -> Analyser -> Worklet -> Destination
      source.connect(analyser);
      analyser.connect(workletNode);
      workletNode.connect(audioContext.destination);

      inputRef.current = source;
      workletNodeRef.current = workletNode;

      // 6. Handle Audio Data from Worklet
      workletNode.port.onmessage = (event) => {
        if (socket.readyState === WebSocket.OPEN) {
          // event.data is Float32Array from the processor
          const pcmData = convertFloat32ToInt16(event.data);
          socket.send(pcmData);
        }
      };

      // 7. Visualizer Loop
      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const updateVisualizer = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);
        setAudioData(new Uint8Array(dataArray));
        animationFrameRef.current = requestAnimationFrame(updateVisualizer);
      };
      updateVisualizer();

    } catch (error) {
      console.error("Error starting audio:", error);
      setIsListening(false);
    }
  };

  const stopAudio = () => {
    if (socketRef.current) socketRef.current.close();
    if (audioContextRef.current) audioContextRef.current.close();
    if (workletNodeRef.current) workletNodeRef.current.disconnect();
    if (inputRef.current) inputRef.current.disconnect();
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    
    setAudioData(null);
    setIsListening(false);
  };

  return { audioData, transcript, isListening, startAudio, stopAudio };
};

const convertFloat32ToInt16 = (buffer) => {
  let l = buffer.length;
  const buf = new Int16Array(l);
  while (l--) {
    buf[l] = Math.min(1, Math.max(-1, buffer[l])) * 0x7FFF;
  }
  return buf.buffer;
};