/** The same frames, turned by hand on a car page. Loads nothing until it is created. */
import { FrameSequence, loadManifest } from "./frames";

export interface TurntableOptions {
  /** Folder of one car, for example "/sequence/clio". */
  baseUrl: string;
  onAngle?: (position: number) => void;
  onReady?: () => void;
  onError?: (error: unknown) => void;
}

export interface Turntable {
  /** Position in the sequence, from 0 to 1. */
  setAngle(position: number): void;
  dispose(): void;
}

export function createTurntable(container: HTMLElement, options: TurntableOptions): Turntable {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText =
    "position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block";
  container.append(canvas);
  const context = canvas.getContext("2d");
  const controller = new AbortController();
  const { signal } = controller;
  let sequence: FrameSequence | undefined;
  let position = 0;
  let drawn = -1;
  let ready = false;

  function draw() {
    if (!sequence || !context) return;
    const index = Math.round(position * (sequence.count - 1));
    sequence.focus(index, true);
    const frame = sequence.nearest(index);
    if (!frame || frame.index === drawn) return;
    drawn = frame.index;
    context.drawImage(frame.image, 0, 0, canvas.width, canvas.height);
    if (!ready) {
      ready = true;
      options.onReady?.();
    }
  }

  function setAngle(next: number) {
    position = Math.min(1, Math.max(0, next));
    draw();
    options.onAngle?.(position);
  }

  let startX = 0;
  let startPosition = 0;
  const down = (event: PointerEvent) => {
    container.setPointerCapture(event.pointerId);
    startX = event.clientX;
    startPosition = position;
  };
  const move = (event: PointerEvent) => {
    if (!container.hasPointerCapture(event.pointerId)) return;
    setAngle(startPosition + (event.clientX - startX) / container.clientWidth);
  };
  container.addEventListener("pointerdown", down);
  container.addEventListener("pointermove", move);

  loadManifest(options.baseUrl, signal)
    .then(async (manifest) => {
      const variant = window.innerWidth <= window.innerHeight ? "mobile" : "desktop";
      const loader = new FrameSequence(options.baseUrl, manifest, variant, signal, draw);
      sequence = loader;
      canvas.width = loader.info.width;
      canvas.height = loader.info.height;
      loader.focus(0, true);
      const worker = async () => {
        while (!loader.finished && !signal.aborted) {
          await loader.loadNext().catch(() => undefined);
        }
      };
      await Promise.all(Array.from({ length: 6 }, worker));
      if (!signal.aborted && loader.loaded === 0) throw new Error("No frame could be loaded");
    })
    .catch((error: unknown) => {
      if (!signal.aborted) options.onError?.(error);
    });

  return {
    setAngle,
    dispose() {
      controller.abort();
      sequence?.release(false);
      container.removeEventListener("pointerdown", down);
      container.removeEventListener("pointermove", move);
      canvas.remove();
    },
  };
}
