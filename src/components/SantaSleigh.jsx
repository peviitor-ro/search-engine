import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import santaHeadUrl from "../assets/textures/santa-head.webp";
import elfHeadUrl from "../assets/textures/elf-head.webp";
import { createChristmasSleigh } from "./sleigh/ChristmasSleighComponent.js";

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const nextFrame = () =>
  new Promise((resolve) => {
    window.requestAnimationFrame(() => resolve());
  });

const waitMs = (ms) =>
  ms <= 0
    ? Promise.resolve()
    : new Promise((resolve) => {
        window.setTimeout(resolve, ms);
      });

const SantaSleigh = ({
  logoRef,
  heroTextRef,
  entranceDelayMs = 0,
  onReady
}) => {
  const containerRef = useRef(null);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let disposed = false;
    let renderer = null;
    let envTarget = null;
    let christmasSleigh = null;
    let canvasHost = null;
    let resizeObserver = null;
    let intersectionObserver = null;
    let resizeTimer = null;
    let rafId = null;
    let listenersAttached = false;

    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const effectiveDelayMs = prefersReducedMotion ? 0 : entranceDelayMs;
    const mountTime = performance.now();

    // Keep container hidden during background warmup & logo animation
    container.style.visibility = "hidden";
    container.style.opacity = "0";
    container.style.pointerEvents = "none";

    const heroTextEl = heroTextRef?.current || null;
    const logoEl = logoRef?.current || null;
    const isDesktop = window.innerWidth >= 1024;
    const useDesktopSweep = isDesktop && !prefersReducedMotion;

    if (useDesktopSweep && heroTextEl) {
      const hiddenMask = "linear-gradient(90deg, #000 -24%, transparent 0%)";
      heroTextEl.style.maskImage = hiddenMask;
      heroTextEl.style.webkitMaskImage = hiddenMask;
    }

    const scrollState = { targetY: 0, targetX: 0, targetRotY: 0, targetRotZ: 0 };
    const drag = {
      active: false,
      lastX: 0,
      lastY: 0,
      rotY: 0,
      rotX: 0
    };
    const zoom = {
      defaultZ: 9.5,
      targetZ: 9.5,
      currentZ: 9.5,
      lastInteraction: 0
    };

    const handleScroll = () => {
      const sy = window.scrollY || 0;
      scrollState.targetY = clamp(sy * 0.0022, -0.35, 1.05);
      scrollState.targetX = clamp(sy * 0.0018, -0.25, 0.95);
      scrollState.targetRotY = clamp(sy * 0.0011, -0.25, 0.55);
      scrollState.targetRotZ = clamp(sy * 0.0005, -0.1, 0.22);
    };

    const handleMouseMove = (event) => {
      if (!drag.active) return;
      const dx = event.clientX - drag.lastX;
      const dy = event.clientY - drag.lastY;
      drag.lastX = event.clientX;
      drag.lastY = event.clientY;
      drag.rotY = clamp(drag.rotY + dx * 0.01, -Math.PI, Math.PI);
      drag.rotX = clamp(drag.rotX + dy * 0.008, -0.65, 0.65);
    };

    const handlePointerDown = (event) => {
      drag.active = true;
      drag.lastX = event.clientX;
      drag.lastY = event.clientY;
      zoom.lastInteraction = performance.now();
      container.style.cursor = "grabbing";
    };

    const handlePointerUp = () => {
      if (!drag.active) return;
      drag.active = false;
      zoom.lastInteraction = performance.now();
      container.style.cursor = "grab";
    };

    const handleWheel = (event) => {
      event.preventDefault();
      zoom.targetZ = clamp(zoom.targetZ + event.deltaY * 0.0045, 4.6, 13.5);
      zoom.lastInteraction = performance.now();
    };

    let handleResize = null;
    let handleVisibilityChange = null;

    const init = async () => {
      // Spread initialization across frames during logo animation so nothing stutters
      await nextFrame();
      if (disposed) return;

      const dpr = window.devicePixelRatio || 1;
      const isMobile = window.innerWidth < 768;
      const isLowEnd = isMobile || (navigator.hardwareConcurrency || 4) <= 4;
      const effectivePixelRatio = Math.min(
        dpr,
        isMobile ? 1.25 : isLowEnd ? 1.5 : 2
      );
      const useAntialias = !(isMobile || dpr >= 2);

      const clearHeroMask = () => {
        if (heroTextEl) {
          heroTextEl.style.maskImage = "";
          heroTextEl.style.webkitMaskImage = "";
        }
      };

      try {
        renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: useAntialias,
          powerPreference: "high-performance"
        });
      } catch {
        clearHeroMask();
        return;
      }

      if (!renderer.getContext()) {
        renderer.dispose();
        renderer = null;
        clearHeroMask();
        return;
      }

      renderer.setPixelRatio(effectivePixelRatio);
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.1;

      const CANVAS_BLEED = 1.3;
      canvasHost = document.createElement("div");
      canvasHost.style.position = "absolute";
      canvasHost.style.inset = "-15%";
      canvasHost.style.width = "130%";
      canvasHost.style.height = "130%";
      canvasHost.style.pointerEvents = "none";

      const canvas = renderer.domElement;
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      canvas.style.display = "block";
      canvasHost.appendChild(canvas);
      container.appendChild(canvasHost);

      await nextFrame();
      if (disposed) return;

      const scene = new THREE.Scene();

      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envTarget.texture;
      scene.environmentIntensity = 0.42;
      pmremGenerator.dispose();

      await nextFrame();
      if (disposed) return;

      const baseFovRad = THREE.MathUtils.degToRad(36);
      const bleedFovDeg = THREE.MathUtils.radToDeg(
        2 * Math.atan(Math.tan(baseFovRad / 2) * CANVAS_BLEED)
      );
      const camera = new THREE.PerspectiveCamera(bleedFovDeg, 376 / 251, 0.1, 60);
      camera.position.set(-0.05, 1.7, 9.5);
      camera.lookAt(-0.12, 0.32, 0);

      scene.add(new THREE.HemisphereLight(0xeef4ff, 0x2b3345, 1.15));

      const keyLight = new THREE.DirectionalLight(0xfff6e8, 1.9);
      keyLight.position.set(5.5, 8.5, 7.0);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0xc7dcff, 1.0);
      rimLight.position.set(-6.0, 4.5, -5.0);
      scene.add(rimLight);

      const fillLight = new THREE.DirectionalLight(0xffe4cc, 0.65);
      fillLight.position.set(-2.0, -1.0, 5.2);
      scene.add(fillLight);

      const rig = new THREE.Group();
      scene.add(rig);

      christmasSleigh = createChristmasSleigh({
        includeCabinLight: true,
        includeGoldTrail: !prefersReducedMotion,
        animateMotion: false,
        animateCharacters: !prefersReducedMotion,
        animateReins: !isMobile,
        backSignText: "JOBURI LA SAC!",
        santaHeadUrl,
        elfHeadUrl,
        pixelRatio: effectivePixelRatio
      });

      christmasSleigh.group.rotation.y = Math.PI / 2;
      christmasSleigh.group.position.set(0.14, -1.14, 0);
      christmasSleigh.group.scale.setScalar(1.32);
      rig.add(christmasSleigh.group);

      const baseRotY = -0.84;
      const baseRotZ = 0.09;
      const baseRotX = 0.11;
      const basePosY = -0.06;

      const updateSize = () => {
        if (disposed || !renderer) return;
        const width = (container.clientWidth || 380) * CANVAS_BLEED;
        const height = (container.clientHeight || 270) * CANVAS_BLEED;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
      };
      updateSize();

      // Pre-compile all WebGL shaders asynchronously (off main thread via KHR_parallel_shader_compile)
      rig.position.set(0, basePosY, 0);
      rig.rotation.set(baseRotX, baseRotY, baseRotZ);
      rig.updateMatrixWorld(true);
      christmasSleigh.update(0, camera);

      if (typeof renderer.compileAsync === "function") {
        await renderer.compileAsync(scene, camera);
      } else {
        renderer.compile(scene, camera);
      }
      if (disposed) return;

      // Silent warmup render while hidden so textures/buffers upload to GPU before takeoff
      await nextFrame();
      if (disposed) return;
      renderer.render(scene, camera);

      // Wait until the header logo animation finishes before starting entrance
      const remainingMs = effectiveDelayMs - (performance.now() - mountTime);
      if (remainingMs > 0) {
        await waitMs(remainingMs);
      }
      if (disposed) return;

      handleResize = () => {
        if (resizeTimer) window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(updateSize, 100);
      };
      if (typeof ResizeObserver === "function") {
        resizeObserver = new ResizeObserver(handleResize);
        resizeObserver.observe(container);
      } else {
        window.addEventListener("resize", handleResize);
      }

      handleScroll();
      window.addEventListener("scroll", handleScroll, { passive: true });
      window.addEventListener("mousemove", handleMouseMove, { passive: true });
      container.addEventListener("pointerdown", handlePointerDown);
      container.addEventListener("wheel", handleWheel, { passive: false });
      window.addEventListener("pointerup", handlePointerUp);
      listenersAttached = true;

      let sweepPlan = null;
      let sweepFinished = !useDesktopSweep;

      if (useDesktopSweep) {
        const endRect = container.getBoundingClientRect();
        const logoRect = logoEl ? logoEl.getBoundingClientRect() : null;
        const textRect = heroTextEl ? heroTextEl.getBoundingClientRect() : null;

        const endCenterX = endRect.left + endRect.width / 2;
        const endCenterY = endRect.top + endRect.height / 2;

        const startX = logoRect ? logoRect.left + 48 : 110;
        const startY = logoRect ? logoRect.top + 18 : 34;

        const startDx = startX - endCenterX;
        const startDy = startY - endCenterY;

        const ctrlX = textRect
          ? textRect.left + textRect.width * 0.45
          : endCenterX - 300;
        const ctrlY = textRect
          ? textRect.top + textRect.height * 0.62
          : endCenterY + 25;

        sweepPlan = {
          duration: 2.45,
          endCenterX,
          startDx,
          startDy,
          ctrlDx: ctrlX - endCenterX,
          ctrlDy: ctrlY - endCenterY,
          textLeft: textRect ? textRect.left : 0,
          textWidth: textRect ? Math.max(textRect.width, 1) : 1
        };

        container.style.transform = `translate3d(${startDx.toFixed(
          1
        )}px, ${startDy.toFixed(1)}px, 0) scale(0.28)`;
        container.style.opacity = "0";
      } else {
        container.style.opacity = "1";
      }

      container.style.visibility = "visible";
      container.style.pointerEvents = "auto";
      container.style.cursor = "grab";
      onReadyRef.current?.();

      const cur = {
        x: 0,
        y: basePosY,
        rotY: baseRotY,
        rotX: baseRotX,
        rotZ: baseRotZ
      };
      const idleFrameInterval = isLowEnd ? 1000 / 30 : 0;
      const startTime = performance.now();
      let prevTime = startTime;
      let lastRenderTime = 0;
      let isInViewport = true;
      let isPageVisible = document.visibilityState !== "hidden";

      const renderFrame = (now) => {
        rafId = null;
        if (disposed || !isInViewport || !isPageVisible) return;

        const isInteracting =
          drag.active || !sweepFinished || now - zoom.lastInteraction < 800;
        const minInterval = isInteracting ? 0 : idleFrameInterval;

        if (minInterval > 0 && now - lastRenderTime < minInterval) {
          rafId = window.requestAnimationFrame(renderFrame);
          return;
        }
        lastRenderTime = now;

        const dt = Math.min((now - prevTime) / 1000, 0.05);
        prevTime = now;
        const elapsed = (now - startTime) / 1000;
        const frameScale = dt * 60;

        let introX = 0;
        let introY = 0;
        let introZ = 0;
        let introRotZ = 0;
        let introRotY = 0;
        let introScale = 1;

        if (useDesktopSweep && sweepPlan && !sweepFinished) {
          const p = clamp(elapsed / sweepPlan.duration, 0, 1);
          const t = 1 - Math.pow(1 - p, 2.6);
          const inv = 1 - t;

          const curDx =
            inv * inv * sweepPlan.startDx + 2 * inv * t * sweepPlan.ctrlDx;
          const curDy =
            inv * inv * sweepPlan.startDy + 2 * inv * t * sweepPlan.ctrlDy;
          const curScale = 0.28 + 0.72 * t;
          const curOpacity = clamp(p / 0.14, 0, 1);

          container.style.transform = `translate3d(${curDx.toFixed(
            1
          )}px, ${curDy.toFixed(1)}px, 0) scale(${curScale.toFixed(3)})`;
          container.style.opacity = curOpacity.toFixed(3);

          introRotZ = -0.18 * Math.sin(p * Math.PI);
          introRotY = 0.84 * Math.pow(1 - t, 1.3);

          if (heroTextEl) {
            const sleighScreenX = sweepPlan.endCenterX + curDx;
            const pct = clamp(
              ((sleighScreenX - sweepPlan.textLeft) / sweepPlan.textWidth) *
                100 -
                4,
              -24,
              118
            );
            const mask = `linear-gradient(90deg, #000 ${pct.toFixed(
              1
            )}%, transparent ${(pct + 18).toFixed(1)}%)`;
            heroTextEl.style.maskImage = mask;
            heroTextEl.style.webkitMaskImage = mask;
          }

          if (p >= 1) {
            sweepFinished = true;
            container.style.transform = "";
            container.style.opacity = "";
            if (heroTextEl) {
              heroTextEl.style.maskImage = "";
              heroTextEl.style.webkitMaskImage = "";
            }
          }
        } else if (!useDesktopSweep && !prefersReducedMotion && elapsed < 1.75) {
          const p = clamp(elapsed / 1.75, 0, 1);
          const easeOut = 1 - Math.pow(1 - p, 3);
          const rem = 1 - easeOut;
          introX = -5.4 * rem;
          introY = -1.55 * rem + Math.sin(p * Math.PI) * 0.35;
          introZ = -3.6 * rem;
          introRotZ = -0.22 * rem;
          introRotY = 0.84 * rem;
          introScale = 0.65 + 0.35 * easeOut;
        }

        if (!drag.active) {
          const decay = Math.pow(0.94, frameScale);
          drag.rotY *= decay;
          drag.rotX *= decay;
        }

        const bobY = prefersReducedMotion ? 0 : Math.sin(elapsed * 1.9) * 0.12;
        const bobRotZ = prefersReducedMotion
          ? 0
          : Math.sin(elapsed * 1.5) * 0.04;

        const targetX = prefersReducedMotion ? 0 : scrollState.targetX;
        const targetY =
          basePosY + (prefersReducedMotion ? 0 : scrollState.targetY);
        const targetRotY =
          baseRotY +
          (prefersReducedMotion ? 0 : scrollState.targetRotY) +
          drag.rotY;
        const targetRotX = baseRotX + drag.rotX;
        const targetRotZ =
          baseRotZ + (prefersReducedMotion ? 0 : scrollState.targetRotZ);

        const lerp = 1 - Math.pow(1 - 0.08, frameScale);
        cur.x += (targetX - cur.x) * lerp;
        cur.y += (targetY - cur.y) * lerp;
        cur.rotY += (targetRotY - cur.rotY) * lerp;
        cur.rotX += (targetRotX - cur.rotX) * lerp;
        cur.rotZ += (targetRotZ - cur.rotZ) * lerp;

        rig.position.set(cur.x + introX, cur.y + bobY + introY, introZ);
        rig.rotation.set(
          cur.rotX,
          cur.rotY + introRotY,
          cur.rotZ + bobRotZ + introRotZ
        );
        rig.scale.setScalar(introScale);
        rig.updateMatrixWorld(true);

        if (drag.active) {
          zoom.lastInteraction = now;
        } else if (
          zoom.targetZ !== zoom.defaultZ &&
          now - zoom.lastInteraction >= 3000
        ) {
          zoom.targetZ = zoom.defaultZ;
        }
        const zoomLerp = 1 - Math.pow(1 - 0.1, frameScale);
        zoom.currentZ += (zoom.targetZ - zoom.currentZ) * zoomLerp;
        camera.position.z = zoom.currentZ;
        camera.lookAt(-0.12, 0.32, 0);

        christmasSleigh.update(prefersReducedMotion ? 0 : dt, camera);

        renderer.render(scene, camera);

        if (!prefersReducedMotion || elapsed < 0.2) {
          rafId = window.requestAnimationFrame(renderFrame);
        }
      };

      const syncLoop = () => {
        if (disposed) return;
        if (isInViewport && isPageVisible) {
          if (rafId === null) {
            prevTime = performance.now();
            rafId = window.requestAnimationFrame(renderFrame);
          }
        } else if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      };

      handleVisibilityChange = () => {
        isPageVisible = document.visibilityState !== "hidden";
        syncLoop();
      };
      document.addEventListener("visibilitychange", handleVisibilityChange);

      if (typeof IntersectionObserver === "function") {
        intersectionObserver = new IntersectionObserver(
          (entries) => {
            isInViewport = Boolean(entries[0]?.isIntersecting);
            syncLoop();
          },
          { threshold: 0.01 }
        );
        intersectionObserver.observe(container);
      }

      syncLoop();
    };

    init();

    return () => {
      disposed = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (resizeTimer) window.clearTimeout(resizeTimer);
      if (handleVisibilityChange) {
        document.removeEventListener(
          "visibilitychange",
          handleVisibilityChange
        );
      }
      if (intersectionObserver) intersectionObserver.disconnect();
      if (listenersAttached) {
        window.removeEventListener("scroll", handleScroll);
        window.removeEventListener("mousemove", handleMouseMove);
        container.removeEventListener("pointerdown", handlePointerDown);
        container.removeEventListener("wheel", handleWheel);
        window.removeEventListener("pointerup", handlePointerUp);
      }
      container.style.cursor = "";
      container.style.transform = "";
      container.style.opacity = "";
      container.style.visibility = "";
      container.style.pointerEvents = "";
      if (heroTextEl) {
        heroTextEl.style.maskImage = "";
        heroTextEl.style.webkitMaskImage = "";
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
      } else if (handleResize) {
        window.removeEventListener("resize", handleResize);
      }

      christmasSleigh?.dispose();
      envTarget?.dispose();
      renderer?.dispose();
      if (canvasHost && canvasHost.parentNode === container) {
        container.removeChild(canvasHost);
      }
    };
  }, [logoRef, heroTextRef, entranceDelayMs]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label="Model 3D interactiv cu Moș Crăciun și elful său pe sania cu cadouri"
      className="relative overflow-visible w-[300px] h-[200px] sm:w-[340px] sm:h-[227px] md:w-[376px] md:h-[251px] mt-6 lg:mt-0 select-none"
    />
  );
};

export default SantaSleigh;
