import * as THREE from 'three';
import { createSleigh } from './sleigh.js';
import { createSanta, createElf, createGiftSack } from './characters.js';
import { createSnowflakeTexture } from './textures.js';

const REIN_STEPS = 14;
const REIN_RADIAL = 6;
const REIN_RADIUS = 0.015;
const REIN_COS = new Float32Array(REIN_RADIAL + 1);
const REIN_SIN = new Float32Array(REIN_RADIAL + 1);
for (let j = 0; j <= REIN_RADIAL; j++) {
  const angle = (j / REIN_RADIAL) * Math.PI * 2;
  REIN_COS[j] = Math.cos(angle);
  REIN_SIN[j] = Math.sin(angle);
}

function createReusableReinGeometry() {
  const vertexCount = (REIN_STEPS + 1) * (REIN_RADIAL + 1);
  const positions = new Float32Array(vertexCount * 3);
  const normals = new Float32Array(vertexCount * 3);
  const indices = [];
  const stride = REIN_RADIAL + 1;

  for (let i = 0; i < REIN_STEPS; i++) {
    for (let j = 0; j < REIN_RADIAL; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(positions, 3);
  const normAttr = new THREE.BufferAttribute(normals, 3);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  normAttr.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', posAttr);
  geo.setAttribute('normal', normAttr);
  geo.setIndex(indices);
  return geo;
}

export function createChristmasSleigh(options = {}) {
  const {
    includeCabinLight = true,
    includeGoldTrail = true,
    animateMotion = true,
    animateCharacters = true,
    animateReins = true,
    backSignText = 'JOBURI LA SAC!',
    santaHeadUrl = './textures/santa-head.webp',
    elfHeadUrl = './textures/elf-head.webp',
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2),
  } = options;

  const root = new THREE.Group();
  root.name = 'ChristmasSleighComponent';

  const { sleigh, lanternLights, fairyBulbs } = createSleigh({ backSignText });
  root.add(sleigh);

  if (includeCabinLight) {
    const cabinWarmLight = new THREE.PointLight(0xffb85c, 1.1, 6, 1.6);
    cabinWarmLight.position.set(0, 1.85, 1.15);
    sleigh.add(cabinWarmLight);
  }

  const santaRig = createSanta({ headUrl: santaHeadUrl });
  santaRig.santa.position.set(0.38, 1.03, 0.56);
  sleigh.add(santaRig.santa);

  const elfRig = createElf({ headUrl: elfHeadUrl });
  elfRig.elf.position.set(-0.40, 1.03, 0.58);
  elfRig.elf.rotation.y = 0.14;
  sleigh.add(elfRig.elf);

  const giftSack = createGiftSack();
  giftSack.position.set(0, 1.05, -1.0);
  sleigh.add(giftSack);

  // Pre-allocated rein tube geometries updated in-place (zero per-frame allocations)
  const reinMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.48 });
  const reinAnchors = [
    { hand: santaRig.rightHand, front: new THREE.Vector3(0.14, 1.42, 1.97) },
    { hand: santaRig.leftHand, front: new THREE.Vector3(0.64, 1.42, 1.97) },
  ];
  const reinMeshes = reinAnchors.map(() => {
    const m = new THREE.Mesh(createReusableReinGeometry(), reinMat);
    m.frustumCulled = false;
    sleigh.add(m);
    return m;
  });

  const _handWorld = new THREE.Vector3();
  const _p0 = new THREE.Vector3();
  const _p1 = new THREE.Vector3();
  const _pt = new THREE.Vector3();
  const _tan = new THREE.Vector3();
  const _normal = new THREE.Vector3();
  const _binormal = new THREE.Vector3();
  const _up = new THREE.Vector3(0, 1, 0);
  const _altUp = new THREE.Vector3(1, 0, 0);
  let reinsInitialized = false;

  function updateReins() {
    if (reinsInitialized && (!animateCharacters || !animateReins)) return;
    santaRig.santa.updateMatrixWorld(true);

    for (let idx = 0; idx < reinAnchors.length; idx++) {
      const { hand, front } = reinAnchors[idx];
      hand.getWorldPosition(_handWorld);
      _p0.copy(_handWorld);
      sleigh.worldToLocal(_p0);

      _p1.lerpVectors(_p0, front, 0.52);
      _p1.y -= 0.07;

      const geo = reinMeshes[idx].geometry;
      const posArr = geo.attributes.position.array;
      const normArr = geo.attributes.normal.array;
      let ptr = 0;

      for (let i = 0; i <= REIN_STEPS; i++) {
        const t = i / REIN_STEPS;
        const inv = 1 - t;
        const w0 = inv * inv;
        const w1 = 2 * inv * t;
        const w2 = t * t;

        _pt.set(
          w0 * _p0.x + w1 * _p1.x + w2 * front.x,
          w0 * _p0.y + w1 * _p1.y + w2 * front.y,
          w0 * _p0.z + w1 * _p1.z + w2 * front.z
        );

        _tan.set(
          2 * inv * (_p1.x - _p0.x) + 2 * t * (front.x - _p1.x),
          2 * inv * (_p1.y - _p0.y) + 2 * t * (front.y - _p1.y),
          2 * inv * (_p1.z - _p0.z) + 2 * t * (front.z - _p1.z)
        ).normalize();

        const refUp = Math.abs(_tan.y) > 0.95 ? _altUp : _up;
        _binormal.crossVectors(_tan, refUp).normalize();
        _normal.crossVectors(_binormal, _tan).normalize();

        for (let j = 0; j <= REIN_RADIAL; j++) {
          const c = REIN_COS[j];
          const s = REIN_SIN[j];
          const nx = c * _normal.x + s * _binormal.x;
          const ny = c * _normal.y + s * _binormal.y;
          const nz = c * _normal.z + s * _binormal.z;

          normArr[ptr] = nx;
          normArr[ptr + 1] = ny;
          normArr[ptr + 2] = nz;

          posArr[ptr] = _pt.x + nx * REIN_RADIUS;
          posArr[ptr + 1] = _pt.y + ny * REIN_RADIUS;
          posArr[ptr + 2] = _pt.z + nz * REIN_RADIUS;
          ptr += 3;
        }
      }

      geo.attributes.position.needsUpdate = true;
      geo.attributes.normal.needsUpdate = true;
    }

    reinsInitialized = true;
  }

  // GPU-driven golden snowflake trail (zero JS loop / zero buffer uploads per frame)
  let trailMat = null;
  const trailCount = 96;

  if (includeGoldTrail) {
    const startPositions = new Float32Array(trailCount * 3);
    const drifts = new Float32Array(trailCount * 2);
    const params = new Float32Array(trailCount * 4);

    for (let i = 0; i < trailCount; i++) {
      const stream = i % 3;
      const startX = stream === 0 ? -0.95 : stream === 1 ? 0.95 : (Math.random() - 0.5) * 1.4;
      const startY = stream === 2 ? 0.45 + Math.random() * 0.75 : 0.12 + Math.random() * 0.28;

      startPositions[i * 3] = startX;
      startPositions[i * 3 + 1] = startY;
      startPositions[i * 3 + 2] = -2.02;

      drifts[i * 2] = (Math.random() - 0.5) * 0.65;
      drifts[i * 2 + 1] = (Math.random() - 0.35) * 0.55;

      params[i * 4] = Math.random();
      params[i * 4 + 1] = 0.34 + Math.random() * 0.30;
      params[i * 4 + 2] = Math.random() * Math.PI * 2;
      params[i * 4 + 3] = 0.18 + Math.random() * 0.16;
    }

    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.BufferAttribute(startPositions, 3));
    trailGeo.setAttribute('aDrift', new THREE.BufferAttribute(drifts, 2));
    trailGeo.setAttribute('aParams', new THREE.BufferAttribute(params, 4));

    const flakeTex = createSnowflakeTexture();
    trailMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      uniforms: {
        uMap: { value: flakeTex },
        uColor: { value: new THREE.Color(0xf7dc6f) },
        uPixelRatio: { value: pixelRatio },
        uTime: { value: 0 },
        uSleighY: { value: 0 },
      },
      vertexShader: `
        attribute vec2 aDrift;
        attribute vec4 aParams;
        varying float vAlpha;
        uniform float uPixelRatio;
        uniform float uTime;
        uniform float uSleighY;
        void main() {
          float t = fract(aParams.x + uTime * aParams.y);
          float phase = aParams.z;
          float baseSize = aParams.w;

          float swirl = sin(uTime * 2.5 + phase + t * 5.0) * 0.14 * t;
          vec3 animPos = vec3(
            position.x + aDrift.x * t + swirl,
            uSleighY + position.y + aDrift.y * t + cos(uTime * 2.0 + phase) * 0.08 * t,
            position.z - t * 4.2
          );

          float fade = sin(min(1.0, t * 5.0) * 1.5707963) * pow(1.0 - t, 1.15);
          float twinkle = 0.82 + 0.18 * sin(uTime * 6.5 + phase);
          vAlpha = fade * twinkle;

          float pointSize = baseSize * (0.75 + 0.35 * (1.0 - t));
          vec4 mvPosition = modelViewMatrix * vec4(animPos, 1.0);
          gl_PointSize = pointSize * uPixelRatio * (320.0 / max(1.0, -mvPosition.z));
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform vec3 uColor;
        varying float vAlpha;
        void main() {
          vec4 tex = texture2D(uMap, gl_PointCoord);
          float alpha = tex.a * vAlpha * 0.9;
          if (alpha < 0.02) discard;
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
    });

    const trailPoints = new THREE.Points(trailGeo, trailMat);
    trailPoints.name = 'GoldenSnowflakeTrail';
    trailPoints.frustumCulled = false;
    root.add(trailPoints);
  }

  let elapsed = 0;
  const _camWorldPos = new THREE.Vector3();

  function faceHeadTowardCamera(headGroup, camera) {
    if (!camera) return;
    headGroup.lookAt(_camWorldPos);
  }

  function update(dt = 0.016, camera = null) {
    elapsed += dt;

    if (animateMotion) {
      sleigh.position.y = Math.sin(elapsed * 1.8) * 0.08;
      sleigh.rotation.x = Math.sin(elapsed * 1.8 - 0.4) * 0.025;
      sleigh.rotation.z = Math.sin(elapsed * 1.2) * 0.02;
    }

    if (animateCharacters) {
      santaRig.torsoGroup.rotation.x = Math.sin(elapsed * 1.8) * 0.025;
      const reinPull = Math.sin(elapsed * 2.2) * 0.045;
      santaRig.leftArm.rotation.x = reinPull;
      santaRig.rightArm.rotation.x = reinPull;
      santaRig.pomPom.position.y = 0.075 + Math.sin(elapsed * 3.6) * 0.015;

      elfRig.bodyGroup.position.y = Math.abs(Math.sin(elapsed * 3.4)) * 0.015;
      elfRig.rightArm.rotation.x = Math.sin(elapsed * 6.8) * 0.12;

      giftSack.rotation.z = Math.sin(elapsed * 1.8 + 0.6) * 0.02;
      giftSack.scale.y = 1 + Math.sin(elapsed * 3.6) * 0.012;
    }

    updateReins();

    if (trailMat) {
      trailMat.uniforms.uTime.value = elapsed;
      trailMat.uniforms.uSleighY.value = sleigh.position.y;
    }

    if (camera) {
      camera.updateMatrixWorld();
      camera.getWorldPosition(_camWorldPos);
      faceHeadTowardCamera(santaRig.headGroup, camera);
      faceHeadTowardCamera(elfRig.headGroup, camera);
    }

    for (let idx = 0; idx < lanternLights.length; idx++) {
      lanternLights[idx].intensity =
        1.9 + Math.sin(elapsed * 9.0 + idx * 2.3) * 0.2 + Math.sin(elapsed * 20.0) * 0.06;
    }
    for (let idx = 0; idx < fairyBulbs.length; idx++) {
      const { mesh, phase } = fairyBulbs[idx];
      mesh.material.emissiveIntensity = 0.8 + Math.sin(elapsed * 3.4 + phase) * 0.35;
    }
  }

  function dispose() {
    const disposedGeos = new Set();
    const disposedMats = new Set();
    const disposedTexs = new Set();

    root.traverse((obj) => {
      if (obj.isMesh || obj.isPoints) {
        if (obj.geometry && !disposedGeos.has(obj.geometry)) {
          disposedGeos.add(obj.geometry);
          obj.geometry.dispose();
        }
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (!m || disposedMats.has(m)) return;
          disposedMats.add(m);
          [m.map, m.bumpMap, m.uniforms?.uMap?.value].forEach((t) => {
            if (t && !disposedTexs.has(t)) {
              disposedTexs.add(t);
              t.dispose();
            }
          });
          m.dispose();
        });
      }
    });
  }

  return {
    group: root,
    parts: { sleigh, santa: santaRig.santa, elf: elfRig.elf, giftSack },
    update,
    dispose,
  };
}
