/**
 * One image sequence: downloads compressed frames, and keeps only a small window of decoded
 * bitmaps around the frame on screen. A decoded 1600 x 900 frame weighs 5.8 MB, so decoding
 * all of them would take more than 800 MB per car.
 */

export type Variant = "desktop" | "mobile";

export interface VariantInfo {
  path: string;
  frames: number;
  width: number;
  height: number;
  edges: { top: string; right: string; bottom: string; left: string };
}

export type SequenceManifest = { name: string } & Record<Variant, VariantInfo>;

export type Drawable = ImageBitmap | HTMLImageElement;

const DECODE_CONCURRENCY = 4;
/** Every n-th frame stays decoded, so a fast scroll always has something close to draw. */
const PINNED_EVERY = 16;
const COARSE_STRIDE = 8;
const HALF_STRIDE = 2;

export async function loadManifest(base: string, signal: AbortSignal): Promise<SequenceManifest> {
  const response = await fetch(`${base}/manifest.json`, { signal });
  if (!response.ok) throw new Error(`Manifest ${base}: HTTP ${response.status}`);
  return (await response.json()) as SequenceManifest;
}

export class FrameSequence {
  readonly info: VariantInfo;
  readonly count: number;
  private readonly base: string;
  private readonly signal: AbortSignal;
  private readonly onFrame: () => void;
  private readonly windowSize: number;
  private queue: number[] = [];
  private coarseLeft = 0;
  private halfLeft = 0;
  private sources = new Map<number, Blob | HTMLImageElement>();
  private decoded = new Map<number, Drawable>();
  private decoding = new Set<number>();
  private broken = new Set<number>();
  private target = 0;
  private active = false;
  private generation = 0;

  constructor(
    base: string,
    manifest: SequenceManifest,
    variant: Variant,
    signal: AbortSignal,
    onFrame: () => void,
  ) {
    this.info = manifest[variant];
    this.count = this.info.frames;
    this.base = `${base}/${this.info.path}`;
    this.signal = signal;
    this.onFrame = onFrame;
    this.windowSize = variant === "desktop" ? 22 : 18;
    this.fillQueue();
  }

  /** Coarse frames first, then every second one, then the rest. */
  private fillQueue() {
    const seen = new Set<number>();
    const add = (stride: number) => {
      for (let i = 0; i < this.count; i += stride) seen.add(i);
    };
    add(COARSE_STRIDE);
    seen.add(this.count - 1);
    this.coarseLeft = seen.size;
    add(HALF_STRIDE);
    this.halfLeft = seen.size;
    add(1);
    this.queue = [...seen];
  }

  get coarseReady() {
    return this.coarseLeft <= 0;
  }
  get halfReady() {
    return this.halfLeft <= 0;
  }
  get finished() {
    return this.queue.length === 0;
  }
  get loaded() {
    return this.sources.size;
  }

  private url(index: number) {
    return `${this.base}/${String(index + 1).padStart(3, "0")}.webp`;
  }

  /** Downloads the next frame of the queue. Rejects when the file cannot be read. */
  async loadNext(): Promise<void> {
    const index = this.queue.shift();
    if (index === undefined) return;
    this.coarseLeft--;
    this.halfLeft--;
    if (this.sources.has(index)) return;
    const generation = this.generation;
    let source: Blob | HTMLImageElement;
    if (typeof createImageBitmap === "function") {
      const response = await fetch(this.url(index), { signal: this.signal });
      if (!response.ok) throw new Error(`${this.url(index)}: HTTP ${response.status}`);
      source = await response.blob();
    } else {
      source = new Image();
      source.src = this.url(index);
      await source.decode();
    }
    if (generation !== this.generation) return;
    this.sources.set(index, source);
    this.pump();
  }

  /** Moves the decoding window. An inactive sequence keeps its bitmaps but decodes nothing new. */
  focus(index: number, active: boolean) {
    if (index === this.target && active === this.active) return;
    this.target = index;
    this.active = active;
    this.pump();
  }

  private isPinned(index: number) {
    return index === 0 || index === this.count - 1 || index % PINNED_EVERY === 0;
  }

  private pickNext(): number | undefined {
    let best: number | undefined;
    let bestDistance = Infinity;
    for (const index of this.sources.keys()) {
      if (this.decoded.has(index) || this.decoding.has(index) || this.broken.has(index)) continue;
      const distance = Math.abs(index - this.target);
      const wanted = this.isPinned(index) || (this.active && distance <= this.windowSize / 2);
      if (wanted && distance < bestDistance) {
        best = index;
        bestDistance = distance;
      }
    }
    return best;
  }

  private pump() {
    while (this.decoding.size < DECODE_CONCURRENCY && !this.signal.aborted) {
      const index = this.pickNext();
      if (index === undefined) return;
      void this.decode(index);
    }
  }

  private async decode(index: number) {
    const source = this.sources.get(index);
    if (!source) return;
    const generation = this.generation;
    this.decoding.add(index);
    try {
      const drawable = source instanceof Blob ? await createImageBitmap(source) : source;
      if (generation !== this.generation || this.signal.aborted) {
        close(drawable);
        return;
      }
      this.decoded.set(index, drawable);
      this.evict();
      this.onFrame();
    } catch {
      this.broken.add(index);
    } finally {
      if (generation === this.generation) this.decoding.delete(index);
    }
    this.pump();
  }

  /** Drops the decoded frames that left the window. */
  private evict() {
    for (const [index, drawable] of this.decoded) {
      if (this.isPinned(index)) continue;
      if (Math.abs(index - this.target) > this.windowSize) {
        this.decoded.delete(index);
        close(drawable);
      }
    }
  }

  /** The decoded frame closest to `index`. */
  nearest(index: number): { index: number; image: Drawable } | undefined {
    for (let d = 0; d < this.count; d++) {
      for (const candidate of [index - d, index + d]) {
        const image = this.decoded.get(candidate);
        if (image) return { index: candidate, image };
      }
    }
    return undefined;
  }

  /** Frees everything except the last frame, the one needed first when scrolling back. */
  release(keepLast: boolean) {
    this.generation++;
    this.decoding.clear();
    this.broken.clear();
    const last = this.count - 1;
    for (const [index, drawable] of this.decoded) {
      if (keepLast && index === last) continue;
      close(drawable);
      this.decoded.delete(index);
    }
    this.sources.clear();
    this.fillQueue();
  }
}

function close(drawable: Drawable) {
  if ("close" in drawable) drawable.close();
}
