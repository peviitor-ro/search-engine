import * as THREE from 'three';
import { createWoodTextures, createTuftedVelvetTextures, createBackSignTexture } from './textures.js';

export function createSleigh(options = {}) {
  const { backSignText = 'JOBURI LA SAC!' } = options;
  const sleigh = new THREE.Group();
  sleigh.name = 'ChristmasSleigh';

  const redWoodTex = createWoodTextures('#9e1118', '#4d060a', 2, 2);
  const darkWoodTex = createWoodTextures('#3e1f0d', '#1c0c04', 2, 3);
  const velvetTex = createTuftedVelvetTextures();

  const redLacquerMat = new THREE.MeshPhysicalMaterial({
    map: redWoodTex.map,
    bumpMap: redWoodTex.bumpMap,
    bumpScale: 0.015,
    roughness: 0.24,
    metalness: 0.08,
    clearcoat: 0.9,
    clearcoatRoughness: 0.14,
  });

  const darkWoodMat = new THREE.MeshStandardMaterial({
    map: darkWoodTex.map,
    bumpMap: darkWoodTex.bumpMap,
    bumpScale: 0.025,
    roughness: 0.62,
    metalness: 0.06,
  });

  const brassGoldMat = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    roughness: 0.22,
    metalness: 0.92,
  });

  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x262626,
    roughness: 0.35,
    metalness: 0.85,
  });

  const velvetCushionMat = new THREE.MeshStandardMaterial({
    map: velvetTex.map,
    bumpMap: velvetTex.bumpMap,
    bumpScale: 0.045,
    roughness: 0.86,
    metalness: 0.02,
  });

  const pineNeedleMat = new THREE.MeshStandardMaterial({
    color: 0x14532d,
    roughness: 0.78,
  });

  const dummy = new THREE.Object3D();

  // 1. Tălpici curbate din alamă/oțel lustruit + volute frontale
  const runnerCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.28, -2.14),
    new THREE.Vector3(0, 0.10, -1.78),
    new THREE.Vector3(0, 0.075, 0.0),
    new THREE.Vector3(0, 0.09, 1.65),
    new THREE.Vector3(0, 0.28, 2.25),
    new THREE.Vector3(0, 0.68, 2.58),
    new THREE.Vector3(0, 0.92, 2.40),
    new THREE.Vector3(0, 0.82, 2.15),
    new THREE.Vector3(0, 0.65, 2.20),
  ]);

  const runnerGeo = new THREE.TubeGeometry(runnerCurve, 40, 0.05, 10, false);
  const orbGeo = new THREE.SphereGeometry(0.067, 12, 10);
  const orbInst = new THREE.InstancedMesh(orbGeo, brassGoldMat, 4);
  let orbIdx = 0;

  const strutRingGeo = new THREE.TorusGeometry(0.048, 0.015, 6, 12);
  const strutRingInst = new THREE.InstancedMesh(strutRingGeo, brassGoldMat, 8);
  let ringIdx = 0;

  const strutZs = [-1.42, -0.46, 0.64, 1.54];
  [-0.95, 0.95].forEach((xPos) => {
    const runner = new THREE.Mesh(runnerGeo, brassGoldMat);
    runner.position.x = xPos;
    sleigh.add(runner);

    dummy.position.set(xPos, 0.65, 2.20);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    orbInst.setMatrixAt(orbIdx++, dummy.matrix);

    dummy.position.set(xPos, 0.28, -2.14);
    dummy.scale.setScalar(0.96);
    dummy.updateMatrix();
    orbInst.setMatrixAt(orbIdx++, dummy.matrix);

    strutZs.forEach((zPos) => {
      const strutCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(xPos, 0.09, zPos),
        new THREE.Vector3(xPos * 0.95, 0.32, zPos),
        new THREE.Vector3(xPos * 0.92, 0.56, zPos),
      ]);
      const strut = new THREE.Mesh(
        new THREE.TubeGeometry(strutCurve, 8, 0.036, 6, false),
        brassGoldMat
      );
      sleigh.add(strut);

      dummy.position.set(xPos * 0.95, 0.32, zPos);
      dummy.rotation.set(Math.PI / 2, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      strutRingInst.setMatrixAt(ringIdx++, dummy.matrix);
    });
  });
  orbInst.instanceMatrix.needsUpdate = true;
  strutRingInst.instanceMatrix.needsUpdate = true;
  sleigh.add(orbInst);
  sleigh.add(strutRingInst);

  // Bare transversale de rigidizare (instanțiate)
  const crossBarGeo = new THREE.CylinderGeometry(0.028, 0.028, 1.84, 8);
  const crossBarInst = new THREE.InstancedMesh(crossBarGeo, darkMetalMat, strutZs.length);
  strutZs.forEach((zPos, i) => {
    dummy.position.set(0, 0.33, zPos);
    dummy.rotation.set(0, 0, Math.PI / 2);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    crossBarInst.setMatrixAt(i, dummy.matrix);
  });
  crossBarInst.instanceMatrix.needsUpdate = true;
  sleigh.add(crossBarInst);

  // 2. Podeaua și covorașul
  const floor = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.12, 3.68), darkWoodMat);
  floor.position.set(0, 0.56, 0.02);
  sleigh.add(floor);

  const carpet = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.025, 3.36), velvetCushionMat);
  carpet.position.set(0, 0.63, 0.02);
  sleigh.add(carpet);

  // 3. Panouri laterale curbate
  const sideShape = new THREE.Shape();
  sideShape.moveTo(-1.84, 0.55);
  sideShape.lineTo(1.84, 0.55);
  sideShape.bezierCurveTo(2.18, 0.66, 2.26, 1.18, 1.96, 1.50);
  sideShape.bezierCurveTo(1.65, 1.54, 1.44, 1.24, 1.14, 1.20);
  sideShape.bezierCurveTo(0.80, 1.16, 0.44, 1.12, 0.08, 1.23);
  sideShape.bezierCurveTo(-0.36, 1.38, -0.96, 1.44, -1.46, 1.70);
  sideShape.bezierCurveTo(-1.80, 1.84, -2.00, 1.58, -1.90, 1.10);
  sideShape.closePath();

  const sideGeo = new THREE.ExtrudeGeometry(sideShape, {
    depth: 0.09,
    bevelEnabled: true,
    bevelThickness: 0.024,
    bevelSize: 0.022,
    bevelSegments: 2,
    curveSegments: 10,
  });

  const rimPoints = [
    new THREE.Vector3(0, 1.50, 1.96),
    new THREE.Vector3(0, 1.24, 1.25),
    new THREE.Vector3(0, 1.17, 0.55),
    new THREE.Vector3(0, 1.28, -0.15),
    new THREE.Vector3(0, 1.49, -0.95),
    new THREE.Vector3(0, 1.73, -1.62),
    new THREE.Vector3(0, 1.48, -1.88),
  ];
  const rimCurve = new THREE.CatmullRomCurve3(rimPoints);
  const rimGeo = new THREE.TubeGeometry(rimCurve, 36, 0.04, 8, false);

  const filigreeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.85, 1.55),
    new THREE.Vector3(0, 0.96, 0.95),
    new THREE.Vector3(0, 0.82, 0.20),
    new THREE.Vector3(0, 1.02, -0.55),
    new THREE.Vector3(0, 1.18, -1.25),
    new THREE.Vector3(0, 0.92, -1.55),
  ]);
  const filigreeGeo = new THREE.TubeGeometry(filigreeCurve, 30, 0.022, 6, false);
  const lowerTrimGeo = new THREE.BoxGeometry(0.026, 0.045, 3.32);

  [-0.95, 0.86].forEach((xPos, idx) => {
    const panel = new THREE.Mesh(sideGeo, redLacquerMat);
    panel.rotation.y = -Math.PI / 2;
    panel.position.set(xPos + 0.09, 0, 0);
    sleigh.add(panel);

    const sideX = idx === 0 ? -0.95 : 0.95;
    const outward = idx === 0 ? -0.055 : 0.055;

    const rim = new THREE.Mesh(rimGeo, brassGoldMat);
    rim.position.x = sideX;
    sleigh.add(rim);

    const filigree = new THREE.Mesh(filigreeGeo, brassGoldMat);
    filigree.position.x = sideX + outward;
    sleigh.add(filigree);

    const lowerTrim = new THREE.Mesh(lowerTrimGeo, brassGoldMat);
    lowerTrim.position.set(sideX + outward, 0.67, 0.0);
    sleigh.add(lowerTrim);
  });

  // 4. Bordul frontal și panoul din spate
  const frontBoard = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.86, 0.11), redLacquerMat);
  frontBoard.position.set(0, 1.02, 1.89);
  frontBoard.rotation.x = 0.24;
  sleigh.add(frontBoard);

  const frontBar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.042, 2.0, 10),
    brassGoldMat
  );
  frontBar.rotation.z = Math.PI / 2;
  frontBar.position.set(0, 1.43, 1.98);
  sleigh.add(frontBar);

  // Coroniță de brad pe bordul frontal (InstancedMesh: 2 draw calls în loc de 27)
  const wreathGroup = new THREE.Group();
  wreathGroup.position.set(0, 1.04, 1.99);
  wreathGroup.rotation.x = 0.24;

  const tuftInst = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(0.075, 0),
    pineNeedleMat,
    18
  );
  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * Math.PI * 2;
    dummy.position.set(Math.cos(angle) * 0.23, Math.sin(angle) * 0.23, 0);
    dummy.rotation.set(angle, i * 0.5, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    tuftInst.setMatrixAt(i, dummy.matrix);
  }
  tuftInst.instanceMatrix.needsUpdate = true;
  wreathGroup.add(tuftInst);

  const berryMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.18,
    metalness: 0.08,
  });
  const berryInst = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.026, 8, 8),
    berryMat,
    9
  );
  for (let i = 0; i < 9; i++) {
    const angle = (i / 9) * Math.PI * 2 + 0.2;
    dummy.position.set(Math.cos(angle) * 0.23, Math.sin(angle) * 0.23, 0.06);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    berryInst.setMatrixAt(i, dummy.matrix);
  }
  berryInst.instanceMatrix.needsUpdate = true;
  wreathGroup.add(berryInst);

  const bowMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55 });
  const bowLoopGeo = new THREE.TorusGeometry(0.065, 0.022, 8, 12);
  [-0.08, 0.08].forEach((ox) => {
    const loop = new THREE.Mesh(bowLoopGeo, bowMat);
    loop.position.set(ox, 0.24, 0.06);
    loop.rotation.y = ox > 0 ? 0.35 : -0.35;
    wreathGroup.add(loop);
  });
  sleigh.add(wreathGroup);

  const backBoard = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.18, 0.12), redLacquerMat);
  backBoard.position.set(0, 1.13, -1.79);
  backBoard.rotation.x = -0.14;
  sleigh.add(backBoard);

  if (backSignText) {
    const signGroup = new THREE.Group();
    signGroup.position.copy(backBoard.position);
    signGroup.rotation.copy(backBoard.rotation);

    const signTex = createBackSignTexture(backSignText);
    const signMat = new THREE.MeshStandardMaterial({
      map: signTex,
      transparent: true,
      roughness: 0.35,
      metalness: 0.25,
    });
    const signPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 0.67), signMat);
    signPlane.position.set(0, 0.02, -0.068);
    signPlane.rotation.y = Math.PI;
    signGroup.add(signPlane);
    sleigh.add(signGroup);
  }

  const backTopBar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.048, 2.0, 10),
    brassGoldMat
  );
  backTopBar.rotation.z = Math.PI / 2;
  backTopBar.position.set(0, 1.70, -1.87);
  sleigh.add(backTopBar);

  // 5. Bancheta din față
  const bolsterGeo = new THREE.CylinderGeometry(0.068, 0.068, 1.74, 10);

  const frontBench = new THREE.Group();
  const fbBase = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.30, 0.62), darkWoodMat);
  fbBase.position.set(0, 0.77, 0.56);
  frontBench.add(fbBase);

  const fbCushion = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.14, 0.66), velvetCushionMat);
  fbCushion.position.set(0, 0.96, 0.56);
  frontBench.add(fbCushion);

  const fbBolster = new THREE.Mesh(bolsterGeo, velvetCushionMat);
  fbBolster.rotation.z = Math.PI / 2;
  fbBolster.position.set(0, 0.96, 0.88);
  frontBench.add(fbBolster);

  const fbBackrest = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.56, 0.14), velvetCushionMat);
  fbBackrest.position.set(0, 1.25, 0.24);
  fbBackrest.rotation.x = -0.12;
  frontBench.add(fbBackrest);

  const fbTrim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 1.82, 10),
    brassGoldMat
  );
  fbTrim.rotation.z = Math.PI / 2;
  fbTrim.position.set(0, 1.54, 0.20);
  frontBench.add(fbTrim);
  sleigh.add(frontBench);

  // 6. Bancheta din spate
  const backBench = new THREE.Group();
  const bbBase = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.32, 0.86), darkWoodMat);
  bbBase.position.set(0, 0.78, -0.98);
  backBench.add(bbBase);

  const bbCushion = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.14, 0.88), velvetCushionMat);
  bbCushion.position.set(0, 0.98, -0.98);
  backBench.add(bbCushion);

  const bbBolster = new THREE.Mesh(bolsterGeo, velvetCushionMat);
  bbBolster.rotation.z = Math.PI / 2;
  bbBolster.position.set(0, 0.98, -0.54);
  backBench.add(bbBolster);

  const bbBackrest = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.64, 0.14), velvetCushionMat);
  bbBackrest.position.set(0, 1.33, -1.58);
  bbBackrest.rotation.x = -0.14;
  backBench.add(bbBackrest);

  const bbFrontTrim = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.04, 0.04), brassGoldMat);
  bbFrontTrim.position.set(0, 0.91, -0.52);
  backBench.add(bbFrontTrim);
  sleigh.add(backBench);

  // 7. Felinare din alamă (fără transmission -> elimină al doilea render pass complet al scenei)
  const lanternLights = [];
  const lanternGlassMat = new THREE.MeshStandardMaterial({
    color: 0xfff7d6,
    emissive: 0xffa62b,
    emissiveIntensity: 0.9,
    roughness: 0.14,
    metalness: 0.05,
    transparent: true,
    opacity: 0.52,
  });

  const flameMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb });
  const lanternBaseGeo = new THREE.CylinderGeometry(0.095, 0.078, 0.075, 6);
  const lanternGlassGeo = new THREE.CylinderGeometry(0.085, 0.072, 0.20, 6);
  const lanternBarGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.21, 5);
  const lanternFlameGeo = new THREE.SphereGeometry(0.032, 8, 8);
  const lanternCapGeo = new THREE.ConeGeometry(0.115, 0.13, 6);
  const lanternFinialGeo = new THREE.SphereGeometry(0.024, 8, 8);

  [-0.95, 0.95].forEach((xPos) => {
    const lg = new THREE.Group();
    lg.position.set(xPos, 1.51, 1.95);

    const base = new THREE.Mesh(lanternBaseGeo, brassGoldMat);
    base.position.y = 0.02;
    lg.add(base);

    const glass = new THREE.Mesh(lanternGlassGeo, lanternGlassMat);
    glass.position.y = 0.13;
    lg.add(glass);

    const barsInst = new THREE.InstancedMesh(lanternBarGeo, darkMetalMat, 6);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 0.082, 0.13, Math.sin(a) * 0.082);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      barsInst.setMatrixAt(k, dummy.matrix);
    }
    barsInst.instanceMatrix.needsUpdate = true;
    lg.add(barsInst);

    const flame = new THREE.Mesh(lanternFlameGeo, flameMat);
    flame.scale.set(0.8, 1.5, 0.8);
    flame.position.y = 0.12;
    lg.add(flame);

    const cap = new THREE.Mesh(lanternCapGeo, brassGoldMat);
    cap.position.y = 0.29;
    lg.add(cap);

    const finial = new THREE.Mesh(lanternFinialGeo, brassGoldMat);
    finial.position.y = 0.37;
    lg.add(finial);

    const light = new THREE.PointLight(0xffb44c, 2.1, 11, 1.5);
    light.position.set(0, 0.14, 0.05);
    lg.add(light);
    lanternLights.push(light);

    sleigh.add(lg);
  });

  // 8. Luminițe calde de Crăciun (4 InstancedMesh-uri pe culori în loc de 22 materiale/draw calls)
  const fairyBulbs = [];
  const warmBulbColors = [0xffe8a3, 0xffc966, 0xfff3cc, 0xffa94d];
  const bulbGeo = new THREE.SphereGeometry(0.03, 8, 8);
  const bulbsByColor = warmBulbColors.map(() => []);

  [-0.99, 0.99].forEach((xPos) => {
    for (let i = 0; i < 11; i++) {
      const pt = rimCurve.getPoint(i / 10);
      bulbsByColor[i % warmBulbColors.length].push(
        new THREE.Vector3(xPos + (xPos > 0 ? 0.038 : -0.038), pt.y - 0.055, pt.z)
      );
    }
  });

  warmBulbColors.forEach((col, colorIdx) => {
    const positions = bulbsByColor[colorIdx];
    const bulbMat = new THREE.MeshStandardMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: 1.1,
      roughness: 0.2,
    });
    const inst = new THREE.InstancedMesh(bulbGeo, bulbMat, positions.length);
    positions.forEach((p, idx) => {
      dummy.position.copy(p);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    sleigh.add(inst);
    fairyBulbs.push({ mesh: inst, phase: colorIdx * 1.45 });
  });

  return { sleigh, lanternLights, fairyBulbs };
}
