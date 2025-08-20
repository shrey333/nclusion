import { NextRequest, NextResponse } from "next/server";
import {
  computeMandelbrot,
  getCachedMandelbrot,
  setCachedMandelbrot,
  type MandelbrotParams,
} from "@/lib/mandelbrot";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const width = parseInt(searchParams.get("width") || "800");
  const height = parseInt(searchParams.get("height") || "600");
  const maxIterations = parseInt(searchParams.get("maxIterations") || "500");
  const centerX = parseFloat(searchParams.get("centerX") || "-0.5");
  const centerY = parseFloat(searchParams.get("centerY") || "0");
  const zoom = parseFloat(searchParams.get("zoom") || "1");

  if (width <= 0 || height <= 0 || maxIterations <= 0 || zoom <= 0) {
    return NextResponse.json(
      {
        error:
          "Invalid parameters: width, height, maxIterations, and zoom must be positive",
      },
      { status: 400 }
    );
  }

  if (width > 4000 || height > 4000) {
    return NextResponse.json(
      { error: "Dimensions too large: maximum 4000x4000" },
      { status: 400 }
    );
  }

  if (width < 500 || height < 500) {
    return NextResponse.json(
      { error: "Dimensions too small: minimum 500x500 required" },
      { status: 400 }
    );
  }

  if (maxIterations > 10000) {
    return NextResponse.json(
      { error: "maxIterations too high: maximum 10000" },
      { status: 400 }
    );
  }

  const params: MandelbrotParams = {
    width,
    height,
    maxIterations,
    centerX,
    centerY,
    zoom,
  };

  try {
    const cached = getCachedMandelbrot(params);
    if (cached) {
      return NextResponse.json(cached);
    }

    const mandelbrotData = computeMandelbrot(params);
    const result = setCachedMandelbrot(params, mandelbrotData);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Mandelbrot computation error:", error);
    return NextResponse.json(
      {
        error: "Failed to compute Mandelbrot set",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
