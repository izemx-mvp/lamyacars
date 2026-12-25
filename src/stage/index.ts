/**
 * The Lamyacars scroll stage: four photographed cars, one after the other, on a 2D canvas.
 *
 * Framework-free on purpose. The same module is mounted by React here and can be embedded in a
 * WordPress page as a single file (`npm run build:stage`). It must not import React, Tailwind
 * or application code.
 *
 *   const stage = createStage(element, { baseUrl: "/sequence" });
 *   stage.setProgress(0.42);
 */
import { FrameSequence, loadManifest, type SequenceManifest, type Variant } from "./frames";

export { createTurntable } from "./turntable";

/**
 * The story, in order. `enter` is when the light sweeps the car onto the screen, `frames` is
 * when its images play. Both are positions in the scroll, from 0 to 1. Text beats live in the
 * page. To add or remove a car, edit this list and the texts of `HomeStory.tsx`.
 */
export const SCENES = [
  { id: "range-rover", tone: "dark", enter: [0, 0], frames: [0.015, 0.175] },
  {
    id: "cupra-formentor",
    tone: "light",
    enter: [0.185, 0.22],
    frames: [0.21, 0.455],
    inside: [0.355, 0.4],
    zoom: 1.38,
  },
  {
    id: "fiat-scudo",
    tone: "dark",
    enter: [0.485, 0.52],
    frames: [0.505, 0.77],
    inside: [0.63, 0.685],
    zoom: 1.2,
  },
  { id: "clio", tone: "light", enter: [0.8, 0.835], frames: [0.81, 0.945] },
] as const satisfies readonly Scene[];

/** When the last car moves aside for the booking form. */
export const PANEL = [0.945, 0.982] as const;

interface Scene {
  id: string;
  tone: "dark" | "light";
  enter: readonly [number, number];
  frames: readonly [number, number];
  /** When the camera enters the car. Phones enlarge the picture, over a dark background. */
  inside?: readonly [number, number];
  /** How much larger the picture gets on phones once inside. */
  zoom?: number;
}

/** The camera is inside this car: the picture is dark, whatever the studio. */
export function isInside(progress: number) {
  const scene: Scene = SCENES[sceneAt(progress)]!;
  return scene.inside !== undefined && progress > (scene.inside[0] + scene.inside[1]) / 2;
}

/** Index of the car that is on screen, or coming onto it. */
export function sceneAt(progress: number) {
  let index = 0;
  SCENES.forEach((scene, i) => {
    if (progress >= scene.enter[0]) index = i;
  });
  return index;
}

export interface Beat {
  element: HTMLElement;
  from: number;
  to: number;
}

export interface StageOptions {
  /** Folder holding one folder per car. */
  baseUrl?: string;
  /** Text blocks to show and hide with the progress. */
  beats?: Beat[];
  /** Moves the cars to the right, to leave room for the text on the left (landscape). */
  makeRoom?: boolean;
  onProgress?: (progress: number) => void;
  /** Called once when the frames cannot be loaded. The page should show its static version. */
  onError?: (error: unknown) => void;
}

export interface Stage {
  setProgress(progress: number): void;
  resize(): void;
  dispose(): void;
}

/**
 * On wide screens the cars stand a little further right, which leaves a column for the text.
 * Each point is a position in the scroll and a share of the screen width.
 */
const ASIDE = [
  [0.012, 0],
  [0.05, 0.07],
  [0.185, 0.07],
  [0.2, 0],
  [0.262, 0],
  [0.3, 0.06],
  [0.335, 0.06],
  [0.365, 0],
  [0.485, 0],
  [0.4851, 0.08],
  [0.575, 0.08],
  [0.6, 0.045],
  [0.64, 0.045],
  [0.67, 0],
  [0.8, 0],
  [0.8001, 0.07],
  [PANEL[0], 0.07],
  [PANEL[1], 0.09],
] as const;

const LOAD_CONCURRENCY = 6;
const FADE = 0.016;
const DRIFT = 18;
const INSIDE = "#0b0d0f";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const within = (p: number, [from, to]: readonly [number, number]) =>
  clamp((p - from) / (to - from));
const easeInOut = (t: number) => t * t * (3 - 2 * t);

function asideAt(progress: number) {
  const next = ASIDE.findIndex(([at]) => at > progress);
  if (next === 0) return ASIDE[0][1];
  if (next < 0) return ASIDE[ASIDE.length - 1]![1];
  const [from, a] = ASIDE[next - 1]!;
  const [to, b] = ASIDE[next]!;
  return a + (b - a) * easeInOut(within(progress, [from, to]));
}

/**
 * Image box on portrait screens. The page's CSS uses the same two formulas for the poster, so
 * the first canvas frame lands exactly on it.
 */
export function portraitBox(width: number, height: number) {
  const size = Math.min(width, height * 0.6);
  return { size, top: height * 0.13, left: (width - size) / 2 };
}

export function createStage(container: HTMLElement, options: StageOptions = {}): Stage {
  const base = options.baseUrl ?? "/sequence";
  const beats = options.beats ?? [];

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  const context = canvas.getContext("2d");
  const trail = createTrail();
  container.append(canvas, trail);

  // Portrait frames are faded into the background on a separate layer.
  const layer = document.createElement("canvas");
  const layerContext = layer.getContext("2d");

  let manifests: SequenceManifest[] | undefined;
  let sequences: FrameSequence[] = [];
  /** Cars whose images were dropped from the memory because they are far from the screen. */
  const released = new Set<number>();
  let variant: Variant | undefined;
  let controller = new AbortController();
  let progress = 0;
  let width = 0;
  let height = 0;
  let ratio = 1;
  let drawnKey = "";
  let frameRequest = 0;
  let loading = 0;
  let failed = false;
  let disposed = false;

  const fail = (error: unknown) => {
    if (disposed || failed || controller.signal.aborted) return;
    failed = true;
    options.onError?.(error);
  };

  // ---------------------------------------------------------------- loading

  /**
   * The car on screen first, then the start of the next one. Nothing further is downloaded, so a
   * visitor only pays for the cars they scroll to.
   */
  function pickSequence(): FrameSequence | undefined {
    const index = sceneAt(progress);
    const current = sequences[index];
    const next = sequences[index + 1];
    if (!current) return undefined;
    const { frames } = SCENES[index]!;
    const leaving = progress > (frames[0] + frames[1]) / 2;
    if (!current.coarseReady) return current;
    if (leaving && next && !next.coarseReady) return next;
    if (!current.halfReady) return current;
    if (next && !next.coarseReady) return next;
    if (!current.finished) return current;
    if (next && !next.finished && progress > 0) return next;
    return undefined;
  }

  function load() {
    const { signal } = controller;
    while (loading < LOAD_CONCURRENCY && !signal.aborted && !failed) {
      const sequence = pickSequence();
      if (!sequence) return;
      loading++;
      sequence
        .loadNext()
        .catch((error: unknown) => {
          // One missing frame is hidden by its neighbours. No frame at all is a failure.
          if (!signal.aborted && sequence.loaded === 0) fail(error);
        })
        .finally(() => {
          if (signal !== controller.signal) return;
          loading--;
          load();
        });
    }
  }

  function selectVariant() {
    const next: Variant = width / height <= 1 ? "mobile" : "desktop";
    if (!manifests || next === variant) return;
    controller.abort();
    controller = new AbortController();
    for (const sequence of sequences) sequence.release(false);
    variant = next;
    loading = 0;
    released.clear();
    const { signal } = controller;
    sequences = manifests.map(
      (manifest, i) =>
        new FrameSequence(`${base}/${SCENES[i]!.id}`, manifest, next, signal, requestDraw),
    );
    load();
  }

  /** Keeps the car on screen and its neighbours. On phones, the previous one leaves earlier. */
  function manageMemory() {
    const index = sceneAt(progress);
    const settled = progress > SCENES[index]!.enter[1] + 0.05;
    sequences.forEach((sequence, i) => {
      const far =
        i < index - 1 || i > index + 1 || (variant === "mobile" && settled && i === index - 1);
      if (far && !released.has(i) && sequence.loaded > 0) {
        released.add(i);
        // Keep the image that is needed first when the visitor scrolls back.
        sequence.release(i < index);
      } else if (!far) {
        released.delete(i);
      }
    });
    load();
  }

  // ---------------------------------------------------------------- drawing

  function measure() {
    width = container.clientWidth;
    height = container.clientHeight;
    if (!width || !height) return;
    selectVariant();
    const info = sequences[0]?.info;
    // Never more pixels than the frame really has.
    let real = 2;
    if (info) {
      real =
        variant === "desktop"
          ? 1 / Math.max(width / info.width, height / info.height)
          : info.width / portraitBox(width, height).size;
    }
    ratio = Math.min(window.devicePixelRatio || 1, 2, Math.max(real, 0.5));
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    drawnKey = "";
  }

  function drawLandscape(sequence: FrameSequence, index: number, shift: number) {
    if (!context) return;
    const frame = sequence.nearest(index);
    const { edges } = sequence.info;
    const W = canvas.width;
    const H = canvas.height;
    if (!frame) {
      fillStudio(edges, 0, H);
      return;
    }
    const scale = Math.max(W / frame.image.width, H / frame.image.height);
    const w = frame.image.width * scale;
    const h = frame.image.height * scale;
    // The car sits right of centre in the frame: same anchor as the poster (72% 70%).
    const x = (W - w) * 0.72 + shift * W;
    const y = (H - h) * 0.7;
    context.drawImage(frame.image, x, y, w, h);
    if (x > 0) {
      // Continue the studio wall by stretching the first pixels of the frame.
      context.drawImage(frame.image, 0, 0, 2, frame.image.height, 0, y, x + 1, h);
    }
  }

  function drawPortrait(sequence: FrameSequence, index: number, scene: Scene) {
    if (!context || !layerContext) return;
    const frame = sequence.nearest(index);
    const box = portraitBox(canvas.width, canvas.height);
    const inside = scene.inside ? easeInOut(within(progress, scene.inside)) : 0;
    const size = Math.round(box.size * (1 + ((scene.zoom ?? 1) - 1) * inside));
    // Inside, the middle of the picture (at 43% of its height) moves to the middle of the screen.
    const top = box.top + (canvas.height * 0.47 - size * 0.43 - box.top) * inside;
    const left = (canvas.width - size) / 2;
    fillStudio(sequence.info.edges, top, size);
    if (inside) {
      context.globalAlpha = inside;
      context.fillStyle = INSIDE;
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.globalAlpha = 1;
    }
    if (!frame) return;
    if (layer.width !== size) layer.width = layer.height = size;
    layerContext.globalCompositeOperation = "source-over";
    layerContext.clearRect(0, 0, size, size);
    layerContext.drawImage(frame.image, 0, 0, size, size);
    layerContext.globalCompositeOperation = "destination-in";
    mask(layerContext, size, 0, [0, 0.18, 0.76, 1]);
    if (size < canvas.width - 1) mask(layerContext, size, 1, [0, 0.03, 0.97, 1]);
    context.drawImage(layer, Math.round(left), Math.round(top));
  }

  /** Empty studio: the edge colours of the clip, from the ceiling down to the floor. */
  function fillStudio(
    edges: { top: string; left: string; bottom: string },
    top: number,
    h: number,
  ) {
    if (!context) return;
    const gradient = context.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(clamp(top / canvas.height), edges.top);
    gradient.addColorStop(clamp((top + h * 0.5) / canvas.height), edges.left);
    gradient.addColorStop(clamp((top + h) / canvas.height), edges.bottom);
    context.fillStyle = gradient;
    context.fillRect(0, 0, canvas.width, canvas.height);
  }

  function draw() {
    frameRequest = 0;
    if (!context || !sequences.length || !canvas.width) return;
    const landscape = variant === "desktop";
    const index = sceneAt(progress);
    const wipe = index ? within(progress, SCENES[index]!.enter) : 1;
    const frameOf = (i: number) =>
      Math.round(within(progress, SCENES[i]!.frames) * (sequences[i]!.count - 1));
    const wide = landscape && options.makeRoom;
    // Squarer screens have their text above the car: only the booking form needs room.
    const column = width / height > 1.5;
    const shift = !wide
      ? 0
      : column
        ? asideAt(progress)
        : index === sequences.length - 1
          ? easeInOut(within(progress, PANEL)) * 0.09
          : 0;
    // The car that is leaving stays where it was when the next one came in.
    const shiftUnder = wide && column && index ? asideAt(SCENES[index]!.enter[0] - 0.0001) : 0;

    sequences.forEach((sequence, i) => {
      const soon = i === index + 1 && progress > SCENES[i]!.enter[0] - 0.05;
      sequence.focus(frameOf(i), i === index || soon || (i === index - 1 && wipe < 1));
    });

    const under = wipe < 1 ? sequences[index - 1] : undefined;
    const current = sequences[index]!;
    const a = under?.nearest(frameOf(index - 1));
    const b = current.nearest(frameOf(index));
    // Until the very first frame arrives the canvas stays transparent, over the poster.
    if (index === 0 && !b) return;
    const { inside }: Scene = SCENES[index]!;
    const zoom = inside && !landscape ? within(progress, inside) : 0;
    const key = `${zoom.toFixed(3)}|${index}|${a?.index}|${b?.index}|${wipe.toFixed(4)}|${shift.toFixed(4)}`;
    if (key === drawnKey) return;
    drawnKey = key;

    context.imageSmoothingQuality = "high";
    const paint = (i: number, offset: number) =>
      landscape
        ? drawLandscape(sequences[i]!, frameOf(i), offset)
        : drawPortrait(sequences[i]!, frameOf(i), SCENES[i]!);
    if (under) paint(index - 1, shiftUnder);
    if (wipe === 1) {
      paint(index, shift);
    } else if (wipe > 0) {
      context.save();
      context.beginPath();
      context.rect(0, 0, canvas.width * wipe, canvas.height);
      context.clip();
      paint(index, shift);
      context.restore();
    }
    trail.style.opacity = String(
      wipe > 0 && wipe < 1 ? Math.min(1, wipe * 14, (1 - wipe) * 14) : 0,
    );
    trail.style.transform = `translate3d(${wipe * width}px,0,0)`;
  }

  function requestDraw() {
    if (!frameRequest && !disposed) frameRequest = requestAnimationFrame(draw);
  }

  function updateBeats() {
    for (const { element, from, to } of beats) {
      const visible = Math.min(clamp((progress - from) / FADE), clamp((to - progress) / FADE));
      const side = progress < (from + to) / 2 ? 1 : -1;
      element.style.opacity = String(visible);
      element.style.visibility = visible ? "visible" : "hidden";
      element.style.transform = visible < 1 ? `translateY(${(1 - visible) * DRIFT * side}px)` : "";
    }
  }

  // ---------------------------------------------------------------- public

  const stage: Stage = {
    setProgress(next) {
      progress = clamp(next);
      updateBeats();
      manageMemory();
      draw();
      options.onProgress?.(progress);
    },
    resize() {
      if (container.clientWidth === width && container.clientHeight === height) return;
      measure();
      draw();
    },
    dispose() {
      disposed = true;
      controller.abort();
      cancelAnimationFrame(frameRequest);
      observer.disconnect();
      for (const sequence of sequences) sequence.release(false);
      canvas.remove();
      trail.remove();
      for (const { element } of beats) element.removeAttribute("style");
    },
  };

  const observer = new ResizeObserver(() => stage.resize());
  observer.observe(container);
  updateBeats();

  const { signal } = controller;
  Promise.all(SCENES.map((scene) => loadManifest(`${base}/${scene.id}`, signal)))
    .then((result) => {
      if (disposed) return;
      manifests = result;
      measure();
      draw();
    })
    .catch(fail);

  return stage;
}

/** Thin blue light with a short glow behind it. Its right edge is the wipe line. */
function createTrail() {
  const trail = document.createElement("div");
  trail.setAttribute("aria-hidden", "true");
  trail.style.cssText =
    "position:absolute;top:0;bottom:0;right:100%;width:clamp(48px,6vw,110px);opacity:0;" +
    "pointer-events:none;will-change:transform;" +
    "background:linear-gradient(90deg,transparent,rgba(0,149,217,.05) 45%,rgba(0,149,217,.3) 88%," +
    "rgba(0,149,217,.75) calc(100% - 3px),#bfeaff calc(100% - 2px),#fff)";
  const glow = document.createElement("div");
  glow.style.cssText =
    "position:absolute;top:0;bottom:0;left:100%;width:28px;" +
    "background:linear-gradient(90deg,rgba(0,149,217,.45),rgba(0,149,217,.1) 40%,transparent)";
  trail.append(glow);
  return trail;
}

function mask(
  context: CanvasRenderingContext2D,
  size: number,
  axis: 0 | 1,
  [start, inStart, inEnd, end]: [number, number, number, number],
) {
  const gradient = axis
    ? context.createLinearGradient(0, 0, size, 0)
    : context.createLinearGradient(0, 0, 0, size);
  gradient.addColorStop(start, "rgba(0,0,0,0)");
  gradient.addColorStop(inStart, "#000");
  gradient.addColorStop(inEnd, "#000");
  gradient.addColorStop(end, "rgba(0,0,0,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
}
