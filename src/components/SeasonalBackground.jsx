import { useEffect, useRef } from "react";
import { useSeasonalTheme } from "../context/seasonalThemeContext";

const NUM_STATIC_STARS = 200;
const NUM_TWINKLE_STARS = 50;
const MILKY_WAY_STAR_COUNT = 600;
const HOVER_RADIUS = 150;
const HOVER_RADIUS_SQ = HOVER_RADIUS * HOVER_RADIUS;
const SWIRL_RADIUS = 200;
const SWIRL_RADIUS_SQ = SWIRL_RADIUS * SWIRL_RADIUS;
const MAX_FADE_OPACITY = 0.2;
const PARALLAX_PADDING = 24;

const STAR_PALETTE = [
  { threshold: 0.1, rgb: "160, 190, 255" },
  { threshold: 0.2, rgb: "255, 100, 100" },
  { threshold: 0.8, rgb: "255, 255, 255" },
  { threshold: 1.0, rgb: "255, 230, 150" }
];

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function pickStarColorIndex() {
  const spectralType = Math.random();
  for (let i = 0; i < STAR_PALETTE.length; i++) {
    if (spectralType < STAR_PALETTE[i].threshold) return i;
  }
  return STAR_PALETTE.length - 1;
}

// Pre-renders one soft-glow star sprite per spectral color to avoid per-frame gradients
function createStarSprites() {
  const size = 24;
  const center = size / 2;
  return STAR_PALETTE.map(({ rgb }) => {
    const sprite = document.createElement("canvas");
    sprite.width = size;
    sprite.height = size;
    const sCtx = sprite.getContext("2d");
    if (!sCtx) return sprite;

    const grad = sCtx.createRadialGradient(
      center,
      center,
      1.5,
      center,
      center,
      center
    );
    grad.addColorStop(0, `rgba(${rgb}, 1)`);
    grad.addColorStop(0.25, `rgba(${rgb}, 0.55)`);
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    sCtx.fillStyle = grad;
    sCtx.beginPath();
    sCtx.arc(center, center, center, 0, Math.PI * 2);
    sCtx.fill();

    return sprite;
  });
}

const SeasonalBackground = () => {
  const { isWinter } = useSeasonalTheme();
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!isWinter) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let width = 0;
    let height = 0;
    let rafId = null;
    const mouse = { x: null, y: null };
    const mouseNormalized = { x: 0, y: 0 };
    let parallaxX = 0;
    let parallaxY = 0;

    let snowflakes = [];
    let twinkleStars = [];

    const starSprites = createStarSprites();

    // Offscreen canvas holding the sky gradient, Milky Way, and static stars
    const skyCanvas = document.createElement("canvas");
    const skyCtx = skyCanvas.getContext("2d");

    // Pre-render a single blurred snowflake sprite to reuse across particles
    const snowTemplate = document.createElement("canvas");
    snowTemplate.width = 30;
    snowTemplate.height = 30;
    const tCtx = snowTemplate.getContext("2d");
    if (tCtx) {
      tCtx.filter = "blur(3px)";
      tCtx.fillStyle = "white";
      tCtx.beginPath();
      tCtx.arc(15, 15, 8, 0, Math.PI * 2);
      tCtx.fill();
    }

    const getFadeOpacity = (x, y) => {
      if (mouse.x === null) return 1;
      const dx = x - mouse.x;
      const dy = y - mouse.y;
      const distSq = dx * dx + dy * dy;
      if (distSq < HOVER_RADIUS_SQ) {
        return (
          MAX_FADE_OPACITY +
          (Math.sqrt(distSq) / HOVER_RADIUS) * (1 - MAX_FADE_OPACITY)
        );
      }
      return 1;
    };

    class Snowflake {
      constructor(layer = 1, initial = false) {
        this.reset(layer, initial);
      }

      reset(layer = 1, initial = false) {
        this.x = Math.random() * width;
        this.y = initial ? Math.random() * height : Math.random() * -height;
        this.layer = layer;
        this.radius = Math.random() * (2 / layer) + 1.2;
        this.speedY = Math.random() * 1.5 * layer + 0.5;
        this.speedX = Math.random() * 0.6 - 0.3;
        this.opacity = Math.random() * 0.4 + 0.5;
        this.windOffset = Math.random() * 100;
      }

      update(dt) {
        this.y += this.speedY * dt;
        this.x +=
          (this.speedX + Math.sin(this.y * 0.01 + this.windOffset) * 0.5) * dt;

        if (mouse.x !== null && mouse.y !== null) {
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const distSq = dx * dx + dy * dy;

          if (distSq < SWIRL_RADIUS_SQ) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / SWIRL_RADIUS) * 0.15;
            const angle = Math.atan2(dy, dx) + Math.PI / 2;
            this.x += Math.cos(angle) * force * 15 * dt;
            this.y += Math.sin(angle) * force * 15 * dt;
          }
        }

        if (this.y > height) {
          this.reset(this.layer);
          this.y = 0;
        }
        if (this.x > width || this.x < 0) {
          this.x = (this.x + width) % width;
        }
      }

      draw() {
        ctx.globalAlpha = this.opacity;
        ctx.drawImage(
          snowTemplate,
          this.x - this.radius * 2,
          this.y - this.radius * 2,
          this.radius * 4,
          this.radius * 4
        );
      }
    }

    const createTwinkleStar = () => ({
      x: Math.random() * width,
      y: Math.pow(Math.random(), 2.2) * height,
      radius: Math.random() * 1.2 + 0.5,
      baseOpacity: Math.random() * 0.35 + 0.35,
      flickerSpeed: Math.random() * 0.04 + 0.015,
      flickerPhase: Math.random() * Math.PI * 2,
      colorIndex: pickStarColorIndex()
    });

    const renderStaticSkyLayer = () => {
      if (!skyCtx) return;

      const skyWidth = width + PARALLAX_PADDING * 2;
      const skyHeight = height + PARALLAX_PADDING * 2;
      skyCanvas.width = skyWidth;
      skyCanvas.height = skyHeight;

      const skyGrad = skyCtx.createLinearGradient(0, 0, 0, skyHeight);
      skyGrad.addColorStop(0, "#0E254B");
      skyGrad.addColorStop(0.5, "#1E4480");
      skyGrad.addColorStop(1, "#549AE8");
      skyCtx.fillStyle = skyGrad;
      skyCtx.fillRect(0, 0, skyWidth, skyHeight);

      const drawStaticStar = (x, y, radius, opacity, colorIndex, hasGlow) => {
        const rgb = STAR_PALETTE[colorIndex].rgb;
        if (hasGlow) {
          const sprite = starSprites[colorIndex];
          const drawSize = radius * 8;
          skyCtx.globalAlpha = opacity * 0.7;
          skyCtx.drawImage(
            sprite,
            x - drawSize / 2,
            y - drawSize / 2,
            drawSize,
            drawSize
          );
          skyCtx.globalAlpha = 1;
        }
        skyCtx.beginPath();
        skyCtx.fillStyle = `rgba(${rgb}, ${opacity})`;
        skyCtx.arc(x, y, radius, 0, Math.PI * 2);
        skyCtx.fill();
      };

      for (let i = 0; i < NUM_STATIC_STARS; i++) {
        const x = Math.random() * skyWidth;
        const y = Math.pow(Math.random(), 2.5) * skyHeight;
        const radius = Math.random() * 1.2 + 0.3;
        const opacity = Math.random() * 0.3 + 0.3;
        drawStaticStar(
          x,
          y,
          radius,
          opacity,
          pickStarColorIndex(),
          Math.random() < 0.4
        );
      }

      const milkyWayLength = skyWidth * 1.2;
      const milkyWayWidth = skyHeight / 4;
      const angle = -Math.PI / 20;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const centerX = skyWidth / 2;
      const centerY = skyHeight * 0.25;

      for (let i = 0; i < MILKY_WAY_STAR_COUNT; i++) {
        const posX = (Math.random() - 0.5) * milkyWayLength;
        const posY =
          0.00002 * posX * posX + (Math.random() - 0.5) * milkyWayWidth;
        const x = centerX + posX * cosA - posY * sinA;
        const y = centerY + posX * sinA + posY * cosA;
        const radius = Math.random() * 0.7 + 0.2;
        const opacity = Math.random() * 0.4 + 0.2;
        drawStaticStar(
          x,
          y,
          radius,
          opacity,
          pickStarColorIndex(),
          Math.random() < 0.4
        );
      }
    };

    const getViewportSize = () => ({
      w: window.innerWidth,
      h: Math.max(window.innerHeight, canvas.clientHeight || window.innerHeight)
    });

    const resize = () => {
      const { w, h } = getViewportSize();
      width = canvas.width = w;
      height = canvas.height = h;

      renderStaticSkyLayer();
      twinkleStars = Array.from(
        { length: NUM_TWINKLE_STARS },
        createTwinkleStar
      );

      const snowMultiplier = width < 1024 ? 0.3 : 1;
      snowflakes = [];
      [
        [656, 1],
        [116, 2],
        [28, 3]
      ].forEach(([count, layer]) => {
        const scaledCount = Math.round(count * snowMultiplier);
        for (let i = 0; i < scaledCount; i++) {
          snowflakes.push(new Snowflake(layer, true));
        }
      });
    };

    const renderFrame = (shouldUpdate, dt = 1) => {
      if (shouldUpdate) {
        const lerp = 1 - Math.pow(1 - 0.01, dt);
        parallaxX += (mouseNormalized.x * 50 - parallaxX) * lerp;
        parallaxY += (mouseNormalized.y * 30 - parallaxY) * lerp;
      }

      const skyOffsetX = clamp(
        parallaxX * 0.25,
        -PARALLAX_PADDING,
        PARALLAX_PADDING
      );
      const skyOffsetY = clamp(
        parallaxY * 0.25,
        -PARALLAX_PADDING,
        PARALLAX_PADDING
      );

      ctx.globalAlpha = 1;
      ctx.drawImage(
        skyCanvas,
        -PARALLAX_PADDING + skyOffsetX,
        -PARALLAX_PADDING + skyOffsetY
      );

      for (const s of twinkleStars) {
        if (shouldUpdate) {
          s.flickerPhase += s.flickerSpeed * dt;
        }
        const baseOp = clamp(
          s.baseOpacity + Math.sin(s.flickerPhase) * 0.2,
          0.08,
          1
        );
        const x = s.x + parallaxX * s.radius * 0.3;
        const y = s.y + parallaxY * s.radius * 0.3;
        const drawSize = s.radius * 7;

        ctx.globalAlpha = baseOp * getFadeOpacity(x, y);
        ctx.drawImage(
          starSprites[s.colorIndex],
          x - drawSize / 2,
          y - drawSize / 2,
          drawSize,
          drawSize
        );
      }

      for (const flake of snowflakes) {
        if (shouldUpdate) {
          flake.update(dt);
        }
        flake.draw();
      }
      ctx.globalAlpha = 1;
    };

    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let lastTimestamp = 0;
    let minFrameMs = 0;

    const updateFrameBudget = () => {
      const lowCores =
        typeof navigator !== "undefined" &&
        navigator.hardwareConcurrency > 0 &&
        navigator.hardwareConcurrency <= 4;
      minFrameMs = lowCores || width < 768 ? 1000 / 30 : 0;
    };

    // Normalizes movement to 60fps via deltaTime and throttles to 30fps on low-power/mobile devices
    const animate = (timestamp) => {
      rafId = window.requestAnimationFrame(animate);

      if (lastTimestamp === 0) {
        lastTimestamp = timestamp;
        renderFrame(true, 1);
        return;
      }

      const elapsed = timestamp - lastTimestamp;
      if (minFrameMs > 0 && elapsed < minFrameMs) {
        return;
      }

      if (window.getComputedStyle(canvas).display === "none") {
        lastTimestamp = timestamp;
        return;
      }

      lastTimestamp = timestamp;
      const dt = Math.min(elapsed / (1000 / 60), 3);
      renderFrame(true, dt);
    };

    const startLoop = () => {
      if (reducedMotion || rafId !== null || document.hidden) return;
      lastTimestamp = 0;
      rafId = window.requestAnimationFrame(animate);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouseNormalized.x = (e.clientX / width) * 2 - 1;
      mouseNormalized.y = (e.clientY / height) * 2 - 1;
    };

    const handleMouseLeave = () => {
      mouse.x = null;
      mouse.y = null;
    };

    let resizeTimer = null;
    const handleResize = () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resizeTimer = null;
        const { w, h } = getViewportSize();
        // Ignore mobile address-bar height jitter so the canvas isn't cleared mid-scroll
        if (w === width && h <= height) return;
        resize();
        updateFrameBudget();
        renderFrame(false, 0);
      }, 150);
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    resize();
    updateFrameBudget();
    renderFrame(false, 0);
    if (!reducedMotion) {
      startLoop();
    }

    return () => {
      stopLoop();
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isWinter]);

  if (!isWinter) return null;

  return (
    <canvas
      id="snow-canvas"
      ref={canvasRef}
      className="winter-snow-canvas"
      aria-hidden="true"
    />
  );
};

export default SeasonalBackground;
