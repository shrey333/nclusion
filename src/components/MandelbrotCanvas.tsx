"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { type MandelbrotResult } from "@/lib/mandelbrot";

interface MandelbrotCanvasProps {
  width?: number;
  height?: number;
  maxIterations?: number;
  centerX?: number;
  centerY?: number;
  zoom?: number;
}

export default function MandelbrotCanvas({
  width = 800,
  height = 600,
  maxIterations = 500,
  centerX = -0.5,
  centerY = 0,
  zoom = 1,
}: MandelbrotCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [data, setData] = useState<MandelbrotResult | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchMandelbrotData = useCallback(async () => {
    setLoading(true);

    try {
      const params = new URLSearchParams({
        width: width.toString(),
        height: height.toString(),
        maxIterations: maxIterations.toString(),
        centerX: centerX.toString(),
        centerY: centerY.toString(),
        zoom: zoom.toString(),
      });

      const response = await fetch(`/api/mandelbrot?${params}`);
      if (!response.ok) {
        throw new Error("Failed to fetch Mandelbrot data");
      }

      const mandelbrotData: MandelbrotResult = await response.json();
      setData(mandelbrotData);
    } catch (err) {
      console.error("Failed to fetch Mandelbrot data:", err);
    } finally {
      setLoading(false);
    }
  }, [width, height, maxIterations, centerX, centerY, zoom]);

  useEffect(() => {
    fetchMandelbrotData();
  }, [fetchMandelbrotData]);

  useEffect(() => {
    if (!data || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = width;
    canvas.height = height;

    const imageData = ctx.createImageData(width, height);
    const pixels = imageData.data;

    const palette = [
      [43, 43, 43],
      [222, 222, 222],
    ] as const;

    for (let i = 0; i < data.data.length; i++) {
      const iteration = data.data[i];
      const isInside = iteration === data.params.maxIterations;
      const colorIndex = isInside ? 1 : 0;
      const color = palette[colorIndex];

      const pixelIndex = i * 4;
      pixels[pixelIndex] = color[0];
      pixels[pixelIndex + 1] = color[1];
      pixels[pixelIndex + 2] = color[2];
      pixels[pixelIndex + 3] = 255;
    }

    ctx.putImageData(imageData, 0, 0);
  }, [data, width, height]);

  if (loading || !data) {
    return (
      <div
        className="w-full h-full flex items-center justify-center"
        style={{ backgroundColor: "#2b2b2b" }}
      >
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex items-center justify-center">
      <canvas ref={canvasRef} className="max-w-full max-h-full" />
    </div>
  );
}
