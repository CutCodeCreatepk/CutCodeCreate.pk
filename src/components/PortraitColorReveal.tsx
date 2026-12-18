import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';

interface PortraitColorRevealProps {
  src: string;
  alt: string;
  className?: string;
  fit?: 'cover' | 'contain';
  objectPosition?: 'center' | 'top' | 'bottom';
  brushRadius?: number;
}

interface DrawRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  dx: number;
  dy: number;
  dw: number;
  dh: number;
}

function computeDrawRect(
  imgW: number,
  imgH: number,
  boxW: number,
  boxH: number,
  fit: 'cover' | 'contain',
  objectPosition: 'center' | 'top' | 'bottom',
): DrawRect {
  if (fit === 'contain') {
    const scale = Math.min(boxW / imgW, boxH / imgH);
    const dw = imgW * scale;
    const dh = imgH * scale;
    const dx = (boxW - dw) / 2;
    const dy =
      objectPosition === 'top'
        ? 0
        : objectPosition === 'bottom'
          ? boxH - dh
          : (boxH - dh) / 2;
    return { sx: 0, sy: 0, sw: imgW, sh: imgH, dx, dy, dw, dh };
  }

  const imgRatio = imgW / imgH;
  const boxRatio = boxW / boxH;
  let sx = 0;
  let sy = 0;
  let sw = imgW;
  let sh = imgH;

  if (imgRatio > boxRatio) {
    sw = imgH * boxRatio;
    sx = (imgW - sw) / 2;
  } else {
    sh = imgW / boxRatio;
    sy =
      objectPosition === 'top'
        ? 0
        : objectPosition === 'bottom'
          ? imgH - sh
          : (imgH - sh) / 2;
  }

  return { sx, sy, sw, sh, dx: 0, dy: 0, dw: boxW, dh: boxH };
}

export default function PortraitColorReveal({
  src,
  alt,
  className = '',
  fit = 'cover',
  objectPosition = 'top',
  brushRadius = 96,
}: PortraitColorRevealProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const stateRef = useRef({
    active: false,
    pointerType: 'mouse',
    targetX: 0,
    targetY: 0,
    smoothX: 0,
    smoothY: 0,
    lastStampX: 0,
    lastStampY: 0,
    hasLastStamp: false,
    width: 0,
    height: 0,
    dpr: 1,
    maskScale: 0.5,
    rafId: 0,
    lastFrameTime: 0,
    idleMs: 0,
    hasInk: false,
    reducedMotion: false,
  });

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    stateRef.current.reducedMotion = media.matches;
    const handleChange = (e: MediaQueryListEvent) => {
      stateRef.current.reducedMotion = e.matches;
    };
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const maskCanvas = document.createElement('canvas');
    maskCanvasRef.current = maskCanvas;

    const img = new Image();
    img.decoding = 'async';
    img.src = src;
    imageRef.current = img;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const state = stateRef.current;
      state.width = rect.width;
      state.height = rect.height;
      state.dpr = dpr;

      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);

      const mScale = rect.width > 520 ? 0.45 : 0.55;
      state.maskScale = mScale;
      maskCanvas.width = Math.max(1, Math.round(rect.width * mScale));
      maskCanvas.height = Math.max(1, Math.round(rect.height * mScale));

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      state.hasInk = false;
    };

    updateSize();

    const ro = new ResizeObserver(updateSize);
    ro.observe(container);

    return () => {
      ro.disconnect();
      if (stateRef.current.rafId) {
        cancelAnimationFrame(stateRef.current.rafId);
        stateRef.current.rafId = 0;
      }
      imageRef.current = null;
      maskCanvasRef.current = null;
    };
  }, [src]);

  const stampMask = (x: number, y: number, strength: number, radiusScale = 1) => {
    const maskCanvas = maskCanvasRef.current;
    if (!maskCanvas) return;
    const mCtx = maskCanvas.getContext('2d');
    if (!mCtx) return;

    const s = stateRef.current.maskScale;
    const mx = x * s;
    const my = y * s;
    const r = Math.max(12, brushRadius * radiusScale * s);

    const grad = mCtx.createRadialGradient(mx, my, 0, mx, my, r);
    grad.addColorStop(0, `rgba(255, 255, 255, ${strength})`);
    grad.addColorStop(0.42, `rgba(255, 255, 255, ${strength * 0.72})`);
    grad.addColorStop(0.74, `rgba(255, 255, 255, ${strength * 0.28})`);
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

    mCtx.globalCompositeOperation = 'source-over';
    mCtx.fillStyle = grad;
    mCtx.beginPath();
    mCtx.arc(mx, my, r, 0, Math.PI * 2);
    mCtx.fill();
  };

  const renderFrame = (now: number) => {
    const state = stateRef.current;
    const canvas = canvasRef.current;
    const maskCanvas = maskCanvasRef.current;
    const img = imageRef.current;

    if (!canvas || !maskCanvas || !img) {
      state.rafId = 0;
      return;
    }

    const dt = state.lastFrameTime ? Math.min(now - state.lastFrameTime, 48) : 16.667;
    state.lastFrameTime = now;

    const mCtx = maskCanvas.getContext('2d');
    const ctx = canvas.getContext('2d');
    if (!mCtx || !ctx) {
      state.rafId = 0;
      return;
    }

    if (state.reducedMotion) {
      mCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
      if (state.active) {
        stampMask(state.targetX, state.targetY, 1, 1.05);
        state.hasInk = true;
      } else {
        state.hasInk = false;
      }
    } else {
      // Smooth exponential fade-out back to grayscale
      const fadeAlpha = 1 - Math.pow(0.952, dt / 16.667);
      mCtx.globalCompositeOperation = 'destination-out';
      mCtx.fillStyle = `rgba(0, 0, 0, ${fadeAlpha})`;
      mCtx.fillRect(0, 0, maskCanvas.width, maskCanvas.height);
      mCtx.globalCompositeOperation = 'source-over';

      if (state.active) {
        state.idleMs = 0;
        const follow = state.pointerType === 'touch' ? 0.36 : 0.22;
        const lerp = 1 - Math.pow(1 - follow, dt / 16.667);
        state.smoothX += (state.targetX - state.smoothX) * lerp;
        state.smoothY += (state.targetY - state.smoothY) * lerp;

        if (state.hasLastStamp) {
          const dx = state.smoothX - state.lastStampX;
          const dy = state.smoothY - state.lastStampY;
          const dist = Math.hypot(dx, dy);
          const stepSize = Math.max(8, brushRadius * 0.16);
          const steps = Math.max(1, Math.ceil(dist / stepSize));

          for (let i = 1; i <= steps; i++) {
            const t = i / steps;
            const px = state.lastStampX + dx * t;
            const py = state.lastStampY + dy * t;
            stampMask(px, py, dist > 2 ? 0.42 : 0.24, 1);
          }
        } else {
          stampMask(state.smoothX, state.smoothY, 0.48, 1);
          state.hasLastStamp = true;
        }

        state.lastStampX = state.smoothX;
        state.lastStampY = state.smoothY;
        state.hasInk = true;
      } else {
        state.idleMs += dt;
        state.hasLastStamp = false;
      }
    }

    // Composite full-color layer masked strictly by the soft trail mask
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (img.complete && img.naturalWidth > 0 && state.hasInk) {
      const rect = computeDrawRect(
        img.naturalWidth,
        img.naturalHeight,
        canvas.width,
        canvas.height,
        fit,
        objectPosition,
      );

      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(img, rect.sx, rect.sy, rect.sw, rect.sh, rect.dx, rect.dy, rect.dw, rect.dh);

      ctx.globalCompositeOperation = 'destination-in';
      ctx.drawImage(maskCanvas, 0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = 'source-over';
    }

    // Stop loop automatically when trail has fully faded back to black & white
    if (!state.active && (state.reducedMotion || state.idleMs > 2200)) {
      mCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      state.hasInk = false;
      state.idleMs = 0;
      state.lastFrameTime = 0;
      state.rafId = 0;
      return;
    }

    state.rafId = requestAnimationFrame(renderFrame);
  };

  const ensureRunning = () => {
    const state = stateRef.current;
    if (!state.rafId) {
      state.lastFrameTime = 0;
      state.rafId = requestAnimationFrame(renderFrame);
    }
  };

  const getLocalCoords = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return null;
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  };

  const handlePointerEnter = (event: ReactPointerEvent<HTMLDivElement>) => {
    const coords = getLocalCoords(event);
    if (!coords) return;
    const state = stateRef.current;
    state.pointerType = event.pointerType;
    state.targetX = coords.x;
    state.targetY = coords.y;
    if (!state.active) {
      state.smoothX = coords.x;
      state.smoothY = coords.y;
      state.lastStampX = coords.x;
      state.lastStampY = coords.y;
      state.hasLastStamp = true;
    }
    state.active = true;
    state.idleMs = 0;
    ensureRunning();
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const coords = getLocalCoords(event);
    if (!coords) return;
    const state = stateRef.current;
    state.pointerType = event.pointerType;
    state.targetX = coords.x;
    state.targetY = coords.y;
    if (!state.active) {
      state.smoothX = coords.x;
      state.smoothY = coords.y;
      state.lastStampX = coords.x;
      state.lastStampY = coords.y;
      state.hasLastStamp = true;
    }
    state.active = true;
    state.idleMs = 0;
    ensureRunning();
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const coords = getLocalCoords(event);
    if (!coords) return;
    const state = stateRef.current;
    state.pointerType = event.pointerType;
    state.targetX = coords.x;
    state.targetY = coords.y;
    state.smoothX = coords.x;
    state.smoothY = coords.y;
    state.lastStampX = coords.x;
    state.lastStampY = coords.y;
    state.hasLastStamp = true;
    state.active = true;
    state.idleMs = 0;
    // Give touch taps an immediate soft bloom of color
    if (event.pointerType === 'touch') {
      stampMask(coords.x, coords.y, 0.72, 1.12);
      state.hasInk = true;
    }
    ensureRunning();
  };

  const handlePointerLeave = () => {
    stateRef.current.active = false;
    stateRef.current.hasLastStamp = false;
    if (stateRef.current.hasInk) {
      ensureRunning();
    }
  };

  const objectPosClass =
    objectPosition === 'top'
      ? 'object-top'
      : objectPosition === 'bottom'
        ? 'object-bottom'
        : 'object-center';

  const fitClass = fit === 'contain' ? 'object-contain' : 'object-cover';

  return (
    <div
      ref={containerRef}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
      onPointerLeave={handlePointerLeave}
      className={`relative h-full w-full select-none overflow-hidden touch-pan-y cursor-crosshair ${className}`}
    >
      {/* Crisp native grayscale base image (preserves transparent PNG backgrounds) */}
      <img
        src={src}
        alt={alt}
        draggable={false}
        className={`pointer-events-none h-full w-full grayscale contrast-[1.04] transition-transform duration-500 ${fitClass} ${objectPosClass}`}
      />

      {/* Full-color canvas overlay masked smoothly by cursor trail */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
    </div>
  );
}
