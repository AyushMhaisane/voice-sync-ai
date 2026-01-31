import React, { useRef, useEffect } from "react";

export const CircularVisualizer = ({ audioData }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Fixed size for the container
    canvas.width = 500;
    canvas.height = 500;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 120; // Slightly larger radius
    const bars = 80;    // More bars for a smoother resolution

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Create a Gradient for the bars (Cyan -> Purple)
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, "#22d3ee"); // Cyan
    gradient.addColorStop(0.5, "#3b82f6"); // Blue
    gradient.addColorStop(1, "#a855f7"); // Purple

    // Handle "Idle" State
    const data = audioData && audioData.length > 0
      ? audioData
      : new Uint8Array(bars).fill(5); // Lower idle height for subtlety

    for (let i = 0; i < bars; i++) {
      // Map data to bars
      const dataIndex = Math.floor((i / bars) * data.length);
      const value = data[dataIndex] || 5;

      const angle = (i / bars) * 2 * Math.PI;
      // Smoother height scaling
      const barHeight = (value / 255) * 100;

      const x1 = centerX + Math.cos(angle) * radius;
      const y1 = centerY + Math.sin(angle) * radius;
      const x2 = centerX + Math.cos(angle) * (radius + barHeight);
      const y2 = centerY + Math.sin(angle) * (radius + barHeight);

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);

      // Apply Professional Gradient
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 4;
      ctx.lineCap = "round";

      // Subtle Glow
      ctx.shadowBlur = 10;
      ctx.shadowColor = "#3b82f6"; // Blue glow

      ctx.stroke();
    }

  }, [audioData]);

  return <canvas ref={canvasRef} className="w-[500px] h-[500px]" />;
};