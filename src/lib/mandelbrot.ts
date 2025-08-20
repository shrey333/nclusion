export interface MandelbrotParams {
  width: number;
  height: number;
  maxIterations: number;
  centerX: number;
  centerY: number;
  zoom: number;
}

export interface MandelbrotResult {
  data: number[];
  params: MandelbrotParams;
  timestamp: number;
}

const cache = new Map<string, MandelbrotResult>();
const MAX_CACHE_SIZE = 50;

export function computeMandelbrot(params: MandelbrotParams): number[] {
  const { width, height, maxIterations, centerX, centerY, zoom } = params;
  const threshold = 4;
  const data: number[] = [];

  const aMin = -2;
  const aMax = 2;
  const bMin = -2;
  const bMax = 2;

  const ax = new Float64Array(width);
  const by = new Float64Array(height);

  for (let x = 0; x < width; x++) {
    ax[x] = aMin + (aMax - aMin) * (x / width);
  }
  for (let y = 0; y < height; y++) {
    by[y] = bMin + (bMax - bMin) * (y / height);
  }

  function isInCardioid(a: number, b: number): boolean {
    const q = (a - 0.25) * (a - 0.25) + b * b;
    return q * (q + (a - 0.25)) <= 0.25 * b * b;
  }

  function isInPeriod2Bulb(a: number, b: number): boolean {
    const x = a + 1;
    return x * x + b * b <= 0.0625;
  }

  for (let y = 0; y < height; y++) {
    const b0 = by[y]!;
    for (let x = 0; x < width; x++) {
      const a0 = ax[x]!;

      if (isInCardioid(a0, b0) || isInPeriod2Bulb(a0, b0)) {
        data.push(maxIterations);
        continue;
      }

      let a = a0;
      let b = b0;
      const ca = a0;
      const cb = b0;

      let n = 0;
      while (n < maxIterations) {
        const aa = a * a - b * b;
        const bb = 2 * a * b;
        a = aa + ca;
        b = bb + cb;
        if (a * a + b * b > threshold) break;
        n++;
      }

      data.push(n);
    }
  }

  return data;
}

export function getCachedMandelbrot(
  params: MandelbrotParams
): MandelbrotResult | null {
  const key = JSON.stringify(params);
  const cached = cache.get(key);

  if (cached && Date.now() - cached.timestamp < 300000) {
    return cached;
  }

  return null;
}

export function setCachedMandelbrot(
  params: MandelbrotParams,
  data: number[]
): MandelbrotResult {
  const key = JSON.stringify(params);
  const result: MandelbrotResult = {
    data,
    params,
    timestamp: Date.now(),
  };

  if (cache.size >= MAX_CACHE_SIZE) {
    cache.clear();
  }

  cache.set(key, result);
  return result;
}
