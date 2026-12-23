import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const canvas = document.querySelector('#scene');
const loading = document.querySelector('#loading');
const menu = document.querySelector('#main-menu');
const hud = document.querySelector('#hud');
const pauseMenu = document.querySelector('#pause-menu');
const resultMenu = document.querySelector('#result-menu');
const toast = document.querySelector('#toast');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91c5df);
scene.fog = new THREE.Fog(0x91c5df, 1700, 8000);
const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 15000);
camera.position.set(0, 145, 600); camera.lookAt(0, 55, -200);
const clock = new THREE.Clock();

scene.add(new THREE.HemisphereLight(0xd9efff, 0x54614d, 2.0));
const sun = new THREE.DirectionalLight(0xfff0d7, 2.2);
sun.position.set(-450, 900, -300);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -1000; sun.shadow.camera.right = 1000;
sun.shadow.camera.top = 1000; sun.shadow.camera.bottom = -1000;
scene.add(sun);

const mat = (color, roughness = 0.78, metalness = 0.05) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const materials = {
  grass: mat(0x5d8050), asphalt: mat(0x343b42), concrete: mat(0xa6a8a2), white: mat(0xf4f1e7), yellow: mat(0xf6c84c),
  terminal: mat(0xb9c9ce), glass: new THREE.MeshStandardMaterial({ color: 0x173346, metalness: 0.55, roughness: 0.22 }),
  dark: mat(0x101923), wheel: mat(0x15191e), rubber: mat(0x262b30)
};

// Environment: a compact, original island airport built from procedural geometry.
const ground = new THREE.Mesh(new THREE.PlaneGeometry(12000, 12000), materials.grass);
ground.rotation.x = -Math.PI / 2; ground.position.y = -0.5; ground.receiveShadow = true; scene.add(ground);
const water = new THREE.Mesh(new THREE.PlaneGeometry(12000, 12000), mat(0x4d93b1, 0.3, 0.1));
water.rotation.x = -Math.PI / 2; water.position.y = -3; scene.add(water);
const island = new THREE.Mesh(new THREE.CircleGeometry(4900, 80), materials.grass);
island.rotation.x = -Math.PI / 2; island.position.y = -0.25; scene.add(island);

const runway = new THREE.Group(); scene.add(runway);
const runwayBase = new THREE.Mesh(new THREE.BoxGeometry(62, 1.0, 1050), materials.asphalt);
runwayBase.position.y = 0; runwayBase.receiveShadow = true; runway.add(runwayBase);
const runwayShoulder = new THREE.Mesh(new THREE.BoxGeometry(76, .35, 1065), materials.concrete);
runwayShoulder.position.y = -.42; runway.add(runwayShoulder);
const runwayTop = new THREE.Mesh(new THREE.BoxGeometry(62, .2, 1050), materials.asphalt);
runwayTop.position.y = .52; runway.add(runwayTop);
function marking(w, h, x, z, material = materials.white, y = .64) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, .08, h), material); m.position.set(x, y, z); runway.add(m);
}
marking(.55, 1020, -29.5, 0); marking(.55, 1020, 29.5, 0);
for (let z = -490; z < 480; z += 65) marking(.65, 28, 0, z);
for (const x of [-21, -14, 14, 21]) for (const z of [-470, 470]) marking(2.2, 16, x, z);
const threshold = new THREE.Mesh(new THREE.BoxGeometry(62, .07, 3), materials.white); threshold.position.set(0, .66, -470); runway.add(threshold);

const taxi = new THREE.Mesh(new THREE.BoxGeometry(20, .5, 470), materials.asphalt); taxi.position.set(55, -.05, -100); taxi.receiveShadow = true; scene.add(taxi);
const apron = new THREE.Mesh(new THREE.BoxGeometry(210, .4, 170), materials.concrete); apron.position.set(165, -.1, 210); scene.add(apron);
function building(x, y, z, sx, sy, sz, material) { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), material); m.position.set(x, y + sy / 2, z); m.castShadow = true; m.receiveShadow = true; scene.add(m); return m; }
building(180, 0, 300, 240, 24, 50, materials.terminal);
building(40, 0, 300, 36, 62, 36, mat(0x899ca8));
building(40, 64, 300, 30, 8, 30, materials.glass);
building(280, 0, 390, 105, 18, 70, mat(0x89979d));
for (let i = 0; i < 13; i++) building(-500 + i * 85, 0, 700 + (i % 3) * 55, 35, 18 + (i % 4) * 7, 40, mat([0x778d94,0x899a9d,0x9ca7a1][i%3]));

const clouds = new THREE.Group(); scene.add(clouds);
for (let i = 0; i < 34; i++) {
  const cloud = new THREE.Group();
  const cx = (Math.random() - .5) * 8500, cy = 420 + Math.random() * 900, cz = (Math.random() - .5) * 8500;
  for (let j = 0; j < 5; j++) { const puff = new THREE.Mesh(new THREE.SphereGeometry(45 + Math.random() * 55, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: .76 })); puff.position.set((Math.random()-.5)*140, Math.random()*35, (Math.random()-.5)*90); puff.scale.y = .48; cloud.add(puff); }
  cloud.position.set(cx, cy, cz); clouds.add(cloud);
}

const aircraftSpecs = {
  a320: { name: 'Airbus A320', short: 'A320', length: 38, span: 36, height: 11.8, cruise: 450, rotate: 140, color: 0xe9f0f3, stripe: 0x1598bd, maxThrottle: 1 },
  b737: { name: 'Boeing 737-800', short: 'B737-800', length: 39.5, span: 35.8, height: 12.5, cruise: 455, rotate: 145, color: 0xf1f0e9, stripe: 0xd7a62e, maxThrottle: 1 },
  a350: { name: 'Airbus A350-900', short: 'A350-900', length: 67, span: 64, height: 17, cruise: 488, rotate: 155, color: 0xe7edf3, stripe: 0x587bc1, maxThrottle: 1 }
};
let plane, planeSpec, planeKey = 'a320';
let mode = 'free';
let active = false, paused = false, finished = false;
let throttle = 0, pitch = 0, bank = 0, heading = 0, speed = 0, verticalSpeed = 0, altitude = 0;
let flaps = 0, gearDown = true, onGround = true, brake = true, cameraMode = 0, yawInput = 0;
let elapsed = 0, toastTimer = 0, gearAngle = 0;
const keys = new Set();
const touch = { pitchUp:false, pitchDown:false, rollLeft:false, rollRight:false, throttleUp:false, throttleDown:false, yawLeft:false, yawRight:false };
const airportRunway = { halfWidth: 31, halfLength: 525 };

function createPlane(spec) {
  const group = new THREE.Group();
  group.rotation.order = 'YXZ';
  const bodyMat = mat(spec.color, .42, .16);
  const stripeMat = mat(spec.stripe, .5, .15);
  const wingMat = mat(spec.color, .5, .12);
  function box(parent, size, pos, material, cast = true) { const m = new THREE.Mesh(new THREE.BoxGeometry(...size), material); m.position.set(...pos); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; }
  function cylinder(parent, radiusTop, radiusBottom, height, pos, material, axis = 'y', segments = 18) { const m = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments), material); m.position.set(...pos); if (axis === 'z') m.rotation.x = Math.PI/2; if (axis === 'x') m.rotation.z = Math.PI/2; m.castShadow = true; parent.add(m); return m; }
  // Long pressurised fuselage, nose and tail cone.
  cylinder(group, 1.55, 1.72, spec.length * .66, [0, 0, 0], bodyMat, 'z', 24);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(1.58, 24, 14), bodyMat); nose.scale.set(1, .9, 1.7); nose.position.z = spec.length * .37; nose.castShadow = true; group.add(nose);
  const tailCone = new THREE.Mesh(new THREE.ConeGeometry(1.62, spec.length * .18, 24), bodyMat); tailCone.rotation.x = -Math.PI/2; tailCone.position.z = -spec.length * .42; tailCone.castShadow = true; group.add(tailCone);
  // Cabin stripe and windows.
  box(group, [3.2, .22, spec.length * .57], [0, .3, -.01], stripeMat, false);
  const windowMat = mat(0x18394a, .18, .4);
  for (let side of [-1, 1]) for (let z = -spec.length*.27; z < spec.length*.31; z += 2.45) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(.12, .48, .82), windowMat); w.position.set(side*1.57, .68, z); w.castShadow = false; group.add(w);
  }
  // Swept wings.
  const wingShape = new THREE.Shape();
  wingShape.moveTo(-spec.span*.5, -spec.length*.025); wingShape.lineTo(spec.span*.5, -spec.length*.025);
  wingShape.lineTo(spec.span*.39, spec.length*.12); wingShape.lineTo(-spec.span*.39, spec.length*.12); wingShape.closePath();
  const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: .34, bevelEnabled: true, bevelSegments: 1, steps: 1, bevelSize: .12, bevelThickness: .08 });
  const wing = new THREE.Mesh(wingGeo, wingMat); wing.rotation.x = Math.PI/2; wing.position.y = -.25; wing.position.z = -spec.length*.015; wing.castShadow = true; wing.receiveShadow = true; group.add(wing);
  // Winglets.
  for (const side of [-1,1]) { const winglet = box(group, [.28, 2.2, 3.2], [side*spec.span*.47, .75, spec.length*.045], stripeMat); winglet.rotation.z = side*.06; }
  // Tailplanes and vertical fin.
  box(group, [spec.span*.32, .22, spec.length*.085], [0, .45, -spec.length*.39], wingMat);
  const fin = box(group, [.42, spec.height*.43, spec.length*.14], [0, spec.height*.19, -spec.length*.39], stripeMat); fin.rotation.x = -.05;
  // Engines with dark intakes.
  for (const side of [-1, 1]) {
    const ex = side*spec.span*.205, ez = -spec.length*.015;
    cylinder(group, 1.18, 1.32, spec.length*.23, [ex, -1.35, ez], mat(0xc3cbd0,.34,.45), 'z', 24);
    cylinder(group, .92, .92, .16, [ex, -1.35, ez+spec.length*.12], mat(0x111b22,.3,.2), 'z', 24);
    cylinder(group, .67, .67, .08, [ex, -1.35, ez+spec.length*.122], mat(0x627783,.3,.65), 'z', 24);
  }
  // Cockpit glazing.
  const wind = new THREE.Mesh(new THREE.BoxGeometry(2.7,.78,.28), windowMat); wind.position.set(0,.95,spec.length*.445); wind.rotation.x = -.15; group.add(wind);
  // Landing gear: nose and two main bogies; they tuck visibly into the fuselage when retracted.
  const gearGroup = new THREE.Group(); group.add(gearGroup);
  for (const side of [-1,1]) {
    const x = side*spec.span*.105;
    const leg = box(gearGroup, [.22, 2.1, .22], [x, -2.0, -spec.length*.09], mat(0xb9c2c8,.35,.55));
    const axle = cylinder(gearGroup, .72, .72, .5, [x, -3.0, -spec.length*.09], materials.rubber, 'x', 18);
    const hub = cylinder(gearGroup, .34, .34, .53, [x, -3.0, -spec.length*.09], mat(0x9daab0,.35,.7), 'x', 16);
    leg.userData.homeY = leg.position.y; axle.userData.homeY = axle.position.y; hub.userData.homeY = hub.position.y;
  }
  const noseLeg = box(gearGroup,[.16,1.35,.16],[0,-1.7,spec.length*.28],mat(0xb9c2c8,.35,.55));
  cylinder(gearGroup,.48,.48,.38,[0,-2.35,spec.length*.28],materials.rubber,'x',16);
  // Cockpit dashboard detail, visible from cockpit camera.
  const cockpit = new THREE.Group(); group.add(cockpit);
  box(cockpit,[5.8,.55,2.0],[0,-.4,spec.length*.30],mat(0x151e27));
  for (let i=0;i<3;i++){ box(cockpit,[1.15,.06,.65],[-1.65+i*1.65,-.08,spec.length*.30+.15],mat(0x0d2937)); box(cockpit,[.8,.06,.08],[-1.65+i*1.65,.05,spec.length*.30+.45],mat(0x4bbcd0)); }
  cockpit.userData.gearParts = gearGroup.children;
  group.userData.gearGroup = gearGroup; group.userData.cockpit = cockpit;
  return group;
}

function resetFlight() {
  if (plane) scene.remove(plane);
  planeSpec = aircraftSpecs[planeKey];
  plane = createPlane(planeSpec); scene.add(plane);
  pitch = 0; bank = 0; heading = 0; flaps = 0; gearDown = true; onGround = true; brake = mode === 'free';
  throttle = mode === 'free' ? 0 : .58; speed = mode === 'free' ? 0 : 83; verticalSpeed = 0; altitude = 0;
  elapsed = 0; finished = false; cameraMode = 0; yawInput = 0;
  if (mode === 'free') { plane.position.set(0, 3.15, -390); }
  else { plane.position.set(0, 118, -950); pitch = .075; flaps = 20; verticalSpeed = -1.5; onGround = false; brake = false; }
  plane.rotation.set(-pitch, heading, -bank, 'YXZ');
  updateGearVisual(); updateHUD();
}

function updateGearVisual() {
  if (!plane) return;
  const gear = plane.userData.gearGroup;
  gear.visible = true;
  gear.children.forEach((part, i) => { if (i < 9) part.visible = gearDown; else part.visible = gearDown; });
}
function showToast(message) { toast.textContent = message; toast.classList.remove('hidden'); toastTimer = 2.2; }
function setPhase() {
  let phase = 'PARKING';
  if (!onGround) phase = altitude < 20 && speed > 38 ? 'INITIAL CLIMB' : altitude < 1100 ? 'CLIMB' : 'EN VOL';
  else if (speed > 20) phase = 'ROULAGE';
  if (finished) phase = 'TERMINÉ';
  document.querySelector('#flight-phase').textContent = phase;
}
function updateHUD() {
  document.querySelector('#speed-value').textContent = String(Math.round(speed * 1.94384)).padStart(3,'0');
  document.querySelector('#altitude-value').textContent = String(Math.max(0,Math.round(altitude*3.28084))).padStart(5,'0');
  document.querySelector('#vs-value').textContent = (verticalSpeed>=0?'+':'')+String(Math.round(verticalSpeed*196.85)).padStart(4,'0');
  document.querySelector('#heading-value').textContent = String(Math.round(((heading*180/Math.PI)%360+360)%360)).padStart(3,'0')+'°';
  document.querySelector('#throttle-value').textContent = Math.round(throttle*100)+'%';
  document.querySelector('#flaps-value').textContent = flaps+'°';
  document.querySelector('#gear-value').textContent = gearDown?'DOWN':'UP';
  document.querySelector('#speed-bar').style.width = Math.min(100,speed/1.35)+'%';
  document.querySelector('#aircraft-name').textContent = planeSpec?.short || 'A320';
  document.querySelector('#flaps-button').innerHTML = `FLAPS <b>${flaps}°</b>`;
  document.querySelector('#gear-button').innerHTML = `TRAIN <b>${gearDown?'↓':'↑'}</b>`;
  setPhase();
}

function getControl(name) { return touch[name] || keys.has(name); }
function updateFlight(dt) {
  if (!active || paused || finished || !plane) return;
  elapsed += dt;
  // Continuous keyboard and touch input.
  const pitchInput = (getControl('pitchUp') || keys.has('KeyW') || keys.has('ArrowUp') ? 1:0) - (getControl('pitchDown') || keys.has('KeyS') || keys.has('ArrowDown') ? 1:0);
  const rollInput = (getControl('rollRight') || keys.has('KeyD') || keys.has('ArrowRight') ? 1:0) - (getControl('rollLeft') || keys.has('KeyA') || keys.has('ArrowLeft') ? 1:0);
  const yaw = (getControl('yawRight') || keys.has('KeyE') ? 1:0) - (getControl('yawLeft') || keys.has('KeyQ') ? 1:0);
  const thrust = (getControl('throttleUp') || keys.has('ShiftLeft') || keys.has('ShiftRight') ? 1:0) - (getControl('throttleDown') || keys.has('ControlLeft') || keys.has('ControlRight') ? 1:0);
  throttle = THREE.MathUtils.clamp(throttle + thrust * dt * .34, 0, 1);
  pitch = THREE.MathUtils.clamp(pitch + pitchInput * dt * .35, -0.28, 0.28);
  bank = THREE.MathUtils.clamp(bank + rollInput * dt * .72, -0.78, 0.78);
  if (Math.abs(rollInput) < .05) bank *= Math.pow(.72, dt);
  pitch *= Math.pow(.998, dt*60);
  heading += (Math.sin(bank) * .46 + yaw * .5) * dt;
  const forward = new THREE.Vector3(0,0,1).applyEuler(new THREE.Euler(-pitch,heading,-bank,'YXZ')).normalize();
  const airDensity = Math.max(.45, 1 - altitude/16000);
  const drag = .018*speed + .00048*speed*speed;
  const acceleration = throttle*10.4 - drag - (brake && onGround ? 9 : 0);
  speed = Math.max(0, speed + acceleration*dt);
  const liftCoefficient = 2.5 + Math.max(0,pitch)*58 + flaps*0.16;
  const lift = Math.min(18, Math.pow(speed/88,2)*liftCoefficient*airDensity);
  const oldY = plane.position.y;
  if (onGround) {
    verticalSpeed = 0;
    if (speed > 73 && pitch > .035 && !gearDown) { onGround = false; showToast('DÉCOLLAGE — TRAIN RENTRÉ'); }
    else if (speed > 75 && pitch > .07) { onGround = false; showToast('ROTATION — POSITIVE CLIMB'); }
  }
  if (!onGround) {
    verticalSpeed += (lift - 9.81)*dt;
    // Gentle yaw/roll coupling and speed-dependent damping.
    verticalSpeed -= Math.max(0,Math.abs(bank)-.55)*1.2*dt;
    plane.position.addScaledVector(forward, speed*dt);
    plane.position.y += verticalSpeed*dt;
    altitude = Math.max(0, plane.position.y-2.0);
  } else {
    plane.position.x += forward.x*speed*dt;
    plane.position.z += forward.z*speed*dt;
    plane.position.y = 3.15;
    altitude = 0;
  }
  plane.rotation.set(-pitch, heading, -bank, 'YXZ');
  // Basic ground contact and landing evaluation.
  if (!onGround && plane.position.y <= 3.15) {
    const verticalRate = Math.abs(verticalSpeed);
    const withinRunway = Math.abs(plane.position.x) < airportRunway.halfWidth && Math.abs(plane.position.z) < airportRunway.halfLength;
    if (verticalRate > 7.5 || Math.abs(bank) > .72 || !gearDown) {
      finishFlight(false, 'Impact trop violent ou configuration incorrecte.');
    } else {
      plane.position.y = 3.15; onGround = true; verticalSpeed = 0; pitch = 0; bank = 0;
      if (mode === 'landing' && withinRunway && speed < 92) finishFlight(true, 'Atterrissage maîtrisé sur la piste.');
      else if (mode === 'landing' && !withinRunway) finishFlight(false, 'L’avion a touché le sol en dehors de la piste.');
      else showToast(withinRunway ? 'CONTACT PISTE' : 'CONTACT AU SOL');
    }
  }
  // Keep the aircraft inside the playable island.
  if (Math.abs(plane.position.x)>4500 || Math.abs(plane.position.z)>4500 || plane.position.y>6500) finishFlight(false,'Limite de la zone de vol atteinte.');
  if (mode === 'free') {
    document.querySelector('#objective').textContent = onGround ? 'OBJECTIF : ACCÉLÉRER, ROTATION AU-DESSUS DE 140 KT' : 'VOL LIBRE — EXPLORE LA ZONE ET REVIENS TE POSER';
  } else {
    document.querySelector('#objective').textContent = 'DÉFI APPROCHE — AXE PISTE 18 / TRAIN SORTI / FLAPS CONFIGURÉS';
  }
  const vz = (plane.position.y-oldY)/Math.max(dt,.001); verticalSpeed = onGround ? 0 : THREE.MathUtils.lerp(verticalSpeed,vz,.15);
  if (toastTimer > 0) { toastTimer -= dt; if (toastTimer <= 0) toast.classList.add('hidden'); }
  updateHUD();
}

function finishFlight(success, message) {
  if (finished) return;
  finished = true; active = false;
  document.querySelector('#result-title').textContent = success ? 'ATTERRISSAGE RÉUSSI' : 'VOL TERMINÉ';
  document.querySelector('#result-title').className = success ? 'result-good' : '';
  document.querySelector('#result-copy').textContent = `${message} · Vitesse au toucher : ${Math.round(speed*1.94384)} kt.`;
  resultMenu.classList.remove('hidden');
}

function updateCamera(dt) {
  if (!plane) return;
  const forward = new THREE.Vector3(0,0,1).applyQuaternion(plane.quaternion);
  const up = new THREE.Vector3(0,1,0).applyQuaternion(plane.quaternion);
  if (cameraMode === 1) {
    const cockpitPos = plane.localToWorld(new THREE.Vector3(0,1.7,planeSpec.length*.30));
    const look = cockpitPos.clone().add(forward.clone().multiplyScalar(260)).add(up.clone().multiplyScalar(8));
    camera.position.copy(cockpitPos); camera.lookAt(look); camera.fov = 78;
  } else if (cameraMode === 2) {
    const pos = plane.localToWorld(new THREE.Vector3(0,planeSpec.height*.58,-planeSpec.length*.7));
    camera.position.lerp(pos,.13); camera.lookAt(plane.position.clone().add(new THREE.Vector3(0,0,0))); camera.fov = 60;
  } else {
    const target = plane.position.clone().add(forward.clone().multiplyScalar(-planeSpec.length*1.15)).add(new THREE.Vector3(0,planeSpec.height*1.05,0));
    camera.position.lerp(target,.09);
    const look = plane.position.clone().add(forward.clone().multiplyScalar(planeSpec.length*.12));
    camera.lookAt(look); camera.fov = 65;
  }
  camera.updateProjectionMatrix();
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), .04);
  updateFlight(dt);
  if (plane && active && !paused) updateCamera(dt);
  renderer.render(scene,camera);
}

function startFlight() {
  if (menuPlane.parent) scene.remove(menuPlane);
  planeKey = document.querySelector('#aircraft-select').value;
  mode = document.querySelector('#mode-select').value;
  resetFlight();
  menu.classList.add('hidden'); pauseMenu.classList.add('hidden'); resultMenu.classList.add('hidden');
  hud.classList.remove('hidden'); active = true; paused = false;
  camera.position.set(0,100, -520); updateCamera(.016);
  showToast(mode === 'free' ? 'FREINS APPLIQUÉS — APPUIE SUR FREIN (B) POUR ROULER' : 'APPROCHE INITIALE — CONFIGURE TON ATTERRISSAGE');
}
function togglePause(force) {
  if (!active && !paused) return;
  paused = typeof force === 'boolean' ? force : !paused;
  pauseMenu.classList.toggle('hidden',!paused);
}
function toggleFlaps() { flaps = flaps === 0 ? 10 : flaps === 10 ? 20 : flaps === 20 ? 30 : 0; updateHUD(); showToast(`FLAPS ${flaps}°`); }
function toggleGear() { gearDown = !gearDown; updateGearVisual(); updateHUD(); showToast(gearDown?'TRAIN SORTI':'TRAIN RENTRÉ'); }
function cycleCamera() { cameraMode = (cameraMode+1)%3; showToast(['VUE EXTÉRIEURE','VUE COCKPIT','VUE AILE / APPROCHE'][cameraMode]); }
function toggleBrake() { brake = !brake; showToast(brake?'FREIN DE PARKING / FREIN':'FREINS RELÂCHÉS'); }

document.querySelector('#start-flight').addEventListener('click',startFlight);
document.querySelector('#pause-button').addEventListener('click',()=>togglePause());
document.querySelector('#resume-flight').addEventListener('click',()=>togglePause(false));
document.querySelector('#restart-flight').addEventListener('click',startFlight);
document.querySelector('#exit-flight').addEventListener('click',()=>{active=false;paused=false;if(plane){scene.remove(plane);plane=null;}if(!menuPlane.parent)scene.add(menuPlane);hud.classList.add('hidden');pauseMenu.classList.add('hidden');menu.classList.remove('hidden');});
document.querySelector('#fly-again').addEventListener('click',startFlight);
document.querySelector('#result-menu-button').addEventListener('click',()=>{active=false;if(plane){scene.remove(plane);plane=null;}if(!menuPlane.parent)scene.add(menuPlane);resultMenu.classList.add('hidden');hud.classList.add('hidden');menu.classList.remove('hidden');});
document.querySelector('#flaps-button').addEventListener('click',toggleFlaps);
document.querySelector('#gear-button').addEventListener('click',toggleGear);
document.querySelector('#camera-button').addEventListener('click',cycleCamera);
document.querySelector('#brake-button').addEventListener('click',toggleBrake);

const keyMap = { KeyW:'pitchUp', KeyS:'pitchDown', KeyA:'rollLeft', KeyD:'rollRight', KeyQ:'yawLeft', KeyE:'yawRight' };
window.addEventListener('keydown', e => {
  if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  keys.add(e.code);
  if (e.code==='KeyC') cycleCamera();
  if (e.code==='KeyF') toggleFlaps();
  if (e.code==='KeyG') toggleGear();
  if (e.code==='KeyB') toggleBrake();
  if (e.code==='Escape' && active) togglePause();
});
window.addEventListener('keyup', e => keys.delete(e.code));
window.addEventListener('blur',()=>{keys.clear();for(const k in touch)touch[k]=false;});
document.querySelectorAll('[data-control]').forEach(button=>{
  const name=button.dataset.control;
  const down=e=>{e.preventDefault();touch[name]=true;button.setPointerCapture?.(e.pointerId);};
  const up=e=>{e.preventDefault();touch[name]=false;};
  button.addEventListener('pointerdown',down); button.addEventListener('pointerup',up); button.addEventListener('pointercancel',up); button.addEventListener('lostpointercapture',up);
});

window.addEventListener('resize',()=>{camera.aspect=window.innerWidth/window.innerHeight;camera.updateProjectionMatrix();renderer.setSize(window.innerWidth,window.innerHeight);renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));});

// Start with an attractive static menu camera flyby setup.
const menuPlane = createPlane(aircraftSpecs.a320); menuPlane.position.set(0,75,-210); menuPlane.rotation.set(-.04,-.3,-.05,'YXZ'); scene.add(menuPlane);
let menuClock = 0;
function menuFlyby(){ if(!active && menu.classList.contains('hidden')===false){ menuClock+=.002; menuPlane.position.x=Math.sin(menuClock)*55; menuPlane.rotation.y=-.3+Math.sin(menuClock*.55)*.12; } requestAnimationFrame(menuFlyby); }
menuFlyby();

animate();
setTimeout(()=>loading.classList.add('hidden'),700);
