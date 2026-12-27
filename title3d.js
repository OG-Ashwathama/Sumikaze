// SUMIKAZE title page: a real-time 3D scene (Three.js) drawn behind the 2D menu.
// The camera drifts down a fog-drowned path of blood-red torii gates under a blood moon, past stone
// lanterns and dead trees, with ash falling and red lightning. It tilts toward the pointer.
// If WebGL is not available the game falls back to its 2D title scene (TITLE3D.ok stays false).
(function () {
  "use strict";
  const api = { ok: false, active: false, pointer: { x: 0, y: 0 }, setActive(v) { this.active = !!v; } };
  window.TITLE3D = api;
  const cv = document.getElementById("bg3d");
  if (!window.THREE || !cv) return;
  const T3 = window.THREE;
  let renderer;
  try {
    renderer = new T3.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: "high-performance" });
  } catch (e) { return; }
  if (!renderer.getContext()) return;
  api.ok = true;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = T3.sRGBEncoding;
  renderer.toneMapping = T3.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.82;

  const scene = new T3.Scene();
  const FOG = new T3.Color(0x0e0105);
  scene.background = new T3.Color(0x050103);
  scene.fog = new T3.FogExp2(FOG.getHex(), 0.042);
  const camera = new T3.PerspectiveCamera(52, 960 / 544, 0.1, 260);

  // ---- helpers ----
  const rand = (() => { let s = 1234567; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9 | 0) >>> 0) / 4294967296; })();
  function canvasTex(size, draw) {
    const c = document.createElement("canvas"); c.width = c.height = size;
    draw(c.getContext("2d"), size);
    const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; return t;
  }
  const glowTex = canvasTex(128, (g, s) => {
    const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.25, "rgba(255,255,255,0.45)"); r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r; g.fillRect(0, 0, s, s);
  });
  // merge many transformed geometries into one mesh (one draw call)
  function merge(parts) {
    let n = 0; for (const p of parts) n += p.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let o = 0;
    for (const p of parts) { pos.set(p.attributes.position.array, o * 3); nor.set(p.attributes.normal.array, o * 3); o += p.attributes.position.count; }
    const g = new T3.BufferGeometry();
    g.setAttribute("position", new T3.BufferAttribute(pos, 3)); g.setAttribute("normal", new T3.BufferAttribute(nor, 3));
    return g;
  }
  const M4 = new T3.Matrix4(), Q = new T3.Quaternion(), V = new T3.Vector3(), SC = new T3.Vector3(1, 1, 1), UP = new T3.Vector3(0, 1, 0);
  function placed(geo, x, y, z, rx = 0, ry = 0, rz = 0) {
    const g = geo.clone().toNonIndexed();
    M4.compose(V.set(x, y, z), Q.setFromEuler(new T3.Euler(rx, ry, rz)), SC); g.applyMatrix4(M4); return g;
  }

  // ---- sky dome: black overhead, bleeding to deep red at the horizon ----
  const sky = new T3.Mesh(new T3.SphereGeometry(200, 32, 16), new T3.ShaderMaterial({
    side: T3.BackSide, depthWrite: false, fog: false,
    uniforms: { flash: { value: 0 } },
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: "uniform float flash; varying vec3 vP; void main(){ float h = clamp(vP.y, -0.2, 1.0);" +
      "vec3 top = vec3(0.012,0.002,0.008); vec3 hor = vec3(0.2,0.012,0.03);" +
      "vec3 c = mix(hor, top, pow(clamp(h*1.6,0.0,1.0), 0.6)); c += flash * vec3(0.5,0.05,0.07) * (1.0 - h);" +
      "gl_FragColor = vec4(c, 1.0); }"
  }));
  scene.add(sky);
  // stars
  {
    const n = 500, p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const a = rand() * Math.PI * 2, e = 0.25 + rand() * 1.2; p[i * 3] = Math.cos(a) * Math.cos(e) * 190; p[i * 3 + 1] = Math.sin(e) * 190; p[i * 3 + 2] = Math.sin(a) * Math.cos(e) * 190; }
    const g = new T3.BufferGeometry(); g.setAttribute("position", new T3.BufferAttribute(p, 3));
    sky.add(new T3.Points(g, new T3.PointsMaterial({ color: 0xffb0b0, size: 0.9, sizeAttenuation: true, fog: false, transparent: true, opacity: 0.6 })));
  }

  // ---- blood moon with halo, kept at a fixed distance from the camera ----
  const moon = new T3.Group();
  const moonBall = new T3.Mesh(new T3.SphereGeometry(9, 48, 24), new T3.MeshBasicMaterial({ color: 0xff2a1c, fog: false }));
  moonBall.material.map = canvasTex(256, (g, s) => {
    const r = g.createRadialGradient(s * 0.38, s * 0.35, s * 0.05, s / 2, s / 2, s * 0.55);
    r.addColorStop(0, "#ffb08a"); r.addColorStop(0.5, "#e8301e"); r.addColorStop(1, "#6a0408");
    g.fillStyle = r; g.fillRect(0, 0, s, s);
    g.fillStyle = "rgba(70,0,6,0.35)";
    for (let i = 0; i < 18; i++) { g.beginPath(); g.arc(rand() * s, rand() * s, 6 + rand() * 26, 0, Math.PI * 2); g.fill(); }
  });
  moon.add(moonBall);
  const halo = new T3.Sprite(new T3.SpriteMaterial({ map: glowTex, color: 0xff1a10, transparent: true, opacity: 0.55, depthWrite: false, fog: false, blending: T3.AdditiveBlending }));
  halo.scale.set(60, 60, 1); moon.add(halo);
  scene.add(moon);
  // dark clouds crossing the moon
  const clouds = [];
  for (let i = 0; i < 5; i++) {
    const sp = new T3.Sprite(new T3.SpriteMaterial({ map: glowTex, color: 0x050003, transparent: true, opacity: 0.85, depthWrite: false, fog: false }));
    sp.scale.set(55 + rand() * 30, 6 + rand() * 4, 1); sp.userData = { off: rand() * 140, sp: 1.5 + rand() * 2, y: -6 + rand() * 18 };
    moon.add(sp); clouds.push(sp);
  }

  // ---- lights ----
  const amb = new T3.HemisphereLight(0x3a0812, 0x020001, 0.4); scene.add(amb);
  const moonLight = new T3.DirectionalLight(0xff3a2a, 0.9); scene.add(moonLight); scene.add(moonLight.target);

  // ---- ground: wet black stone that catches the red light ----
  const P = 18;                                   // the scene repeats every P units, so the camera can loop forever
  const groundMat = new T3.MeshStandardMaterial({ color: 0x140306, roughness: 0.32, metalness: 0.35 });
  const ground = new T3.Mesh(new T3.PlaneGeometry(160, 320, 1, 1), groundMat);
  ground.rotation.x = -Math.PI / 2; ground.position.z = -120; scene.add(ground);
  // flagstone path
  {
    const parts = [], stone = new T3.BoxGeometry(1, 0.08, 1);
    for (let z = 6; z > -150; z -= 1.15) for (let x = -1.2; x <= 1.21; x += 1.2) {
      const s = 0.85 + rand() * 0.25; const g = placed(stone, x + (rand() - 0.5) * 0.15, 0.03, z, 0, (rand() - 0.5) * 0.15, 0); g.scale(1, 1, 1);
      parts.push(g); if (s) { /* sizes vary only slightly */ }
    }
    scene.add(new T3.Mesh(merge(parts), new T3.MeshStandardMaterial({ color: 0x221418, roughness: 0.5, metalness: 0.15 })));
  }

  // ---- torii gates every P/2 units ----
  const lacquer = new T3.MeshStandardMaterial({ color: 0x6e040c, roughness: 0.4, metalness: 0.15, emissive: 0x0c0001 });
  const blackCap = new T3.MeshStandardMaterial({ color: 0x0a0506, roughness: 0.6 });
  function kasagiGeo(w, th, depth, lift) {
    const s = new T3.Shape(), half = w / 2;
    s.moveTo(-half, lift); s.quadraticCurveTo(0, -0.12, half, lift); s.lineTo(half + 0.05, lift + th);
    s.quadraticCurveTo(0, th - 0.05, -half - 0.05, lift + th); s.closePath();
    const g = new T3.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 16 }); g.translate(0, 0, -depth / 2); return g;
  }
  {
    const red = [], blk = [];
    const pillar = new T3.CylinderGeometry(0.26, 0.32, 6.2, 14), base = new T3.CylinderGeometry(0.38, 0.38, 0.5, 14);
    const nuki = new T3.BoxGeometry(6.4, 0.32, 0.32), gakuzuka = new T3.BoxGeometry(0.3, 0.75, 0.3);
    const shimaki = kasagiGeo(7.2, 0.32, 0.5, 0.1), kasagi = kasagiGeo(8.4, 0.34, 0.62, 0.42);
    for (let z = 4; z > -160; z -= P / 2) {
      const lean = (rand() - 0.5) * 0.02;
      red.push(placed(pillar, -2.6, 3.1, z, 0, 0, lean), placed(pillar, 2.6, 3.1, z, 0, 0, lean));
      blk.push(placed(base, -2.6, 0.25, z), placed(base, 2.6, 0.25, z));
      red.push(placed(nuki, 0, 4.9, z), placed(gakuzuka, 0, 5.45, z), placed(shimaki, 0, 5.75, z));
      blk.push(placed(kasagi, 0, 6.08, z));
    }
    scene.add(new T3.Mesh(merge(red), lacquer));
    scene.add(new T3.Mesh(merge(blk), blackCap));
  }

  // ---- stone lanterns with flickering flames ----
  const lanternLights = [];
  {
    const stoneMat = new T3.MeshStandardMaterial({ color: 0x2a2224, roughness: 0.9 });
    const parts = [], flames = [];
    const b1 = new T3.BoxGeometry(0.7, 0.3, 0.7), post = new T3.CylinderGeometry(0.15, 0.2, 1.1, 8), box = new T3.BoxGeometry(0.62, 0.55, 0.62), roof = new T3.ConeGeometry(0.62, 0.45, 4);
    for (let z = 0; z > -160; z -= P / 2) for (const x of [-4.2, 4.2]) {
      const zz = z - P / 4;
      parts.push(placed(b1, x, 0.15, zz), placed(post, x, 0.85, zz), placed(box, x, 1.65, zz), placed(roof, x, 2.15, zz, 0, Math.PI / 4, 0));
      flames.push([x, 1.65, zz]);
    }
    scene.add(new T3.Mesh(merge(parts), stoneMat));
    const fl = new T3.InstancedMesh(new T3.BoxGeometry(0.42, 0.34, 0.66), new T3.MeshBasicMaterial({ color: 0xff3a08, toneMapped: false }), flames.length);
    flames.forEach((f, i) => { M4.makeTranslation(f[0], f[1], f[2]); fl.setMatrixAt(i, M4); });
    scene.add(fl);
    for (const f of flames) {
      const s = new T3.Sprite(new T3.SpriteMaterial({ map: glowTex, color: 0xff3a10, transparent: true, opacity: 0.7, depthWrite: false, blending: T3.AdditiveBlending }));
      s.position.set(f[0], f[1], f[2]); s.scale.set(2.6, 2.6, 1); scene.add(s);
    }
    // real lights on the nearest lanterns (the camera only travels P units, so these stay the near ones)
    for (const f of flames.slice(0, 4)) { const L = new T3.PointLight(0xff3018, 2.6, 13, 2); L.position.set(f[0], f[1] + 0.2, f[2]); scene.add(L); lanternLights.push(L); }
  }

  // ---- dead trees on both sides ----
  {
    const parts = [], cyl = new T3.CylinderGeometry(0.6, 1, 1, 6, 1);
    function branch(p, dir, len, r, depth) {
      const end = p.clone().addScaledVector(dir, len);
      const g = cyl.clone().toNonIndexed();
      M4.compose(p.clone().addScaledVector(dir, len / 2), Q.setFromUnitVectors(UP, dir), new T3.Vector3(r, len, r)); g.applyMatrix4(M4); parts.push(g);
      if (depth <= 0) return;
      const n = depth > 2 ? 2 : 3;
      for (let i = 0; i < n; i++) {
        const d = dir.clone().add(new T3.Vector3((rand() - 0.5) * 1.6, rand() * 0.5 - 0.05, (rand() - 0.5) * 1.6)).normalize();
        branch(end, d, len * (0.6 + rand() * 0.2), r * 0.62, depth - 1);
      }
    }
    for (let z = 2; z > -160; z -= P / 3) for (const side of [-1, 1]) {
      const x = side * (7 + rand() * 9);
      branch(new T3.Vector3(x, 0, z - rand() * 4), new T3.Vector3((rand() - 0.5) * 0.3, 1, (rand() - 0.5) * 0.3).normalize(), 3 + rand() * 2.5, 0.3, 4);
    }
    scene.add(new T3.Mesh(merge(parts), new T3.MeshStandardMaterial({ color: 0x0b0607, roughness: 1 })));
  }
  // distant black mountains
  {
    const parts = [], cone = new T3.ConeGeometry(1, 1, 7);
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI - Math.PI, d = 150 + rand() * 30, h = 20 + rand() * 35, r = 18 + rand() * 22;
      const g = cone.clone().toNonIndexed(); g.scale(r, h, r); g.translate(Math.cos(a) * d * 0.9, h / 2 - 2, Math.sin(a) * d * 0.5 - 60); parts.push(g);
    }
    var mountains = new T3.Mesh(merge(parts), new T3.MeshBasicMaterial({ color: 0x0a0105, fog: false }));
    scene.add(mountains);
  }

  // ---- falling ash and embers around the camera ----
  const ASH = 800, ashPos = new Float32Array(ASH * 3), ashVel = new Float32Array(ASH);
  for (let i = 0; i < ASH; i++) { ashPos[i * 3] = (rand() - 0.5) * 40; ashPos[i * 3 + 1] = rand() * 16; ashPos[i * 3 + 2] = -rand() * 50; ashVel[i] = 0.4 + rand() * 1.2; }
  const ashGeo = new T3.BufferGeometry(); ashGeo.setAttribute("position", new T3.BufferAttribute(ashPos, 3));
  const ash = new T3.Points(ashGeo, new T3.PointsMaterial({ color: 0xff5a40, size: 0.09, transparent: true, opacity: 0.85, depthWrite: false, blending: T3.AdditiveBlending }));
  scene.add(ash);
  // low fog banks drifting over the path
  const wisps = [];
  for (let i = 0; i < 26; i++) {
    const s = new T3.Sprite(new T3.SpriteMaterial({ map: glowTex, color: 0x4a0610, transparent: true, opacity: 0.18, depthWrite: false }));
    s.scale.set(14 + rand() * 10, 3 + rand() * 2, 1); s.userData = { x: (rand() - 0.5) * 30, z: -rand() * 60, sp: 0.3 + rand() * 0.5 };
    scene.add(s); wisps.push(s);
  }

  // ---- size: the 3D canvas always matches the game canvas exactly ----
  function fit() {
    const w = cv.clientWidth || 960, h = cv.clientHeight || 544;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", fit); fit();

  // ---- loop ----
  let last = performance.now(), t = 0, lookX = 0, lookY = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    cv.style.visibility = api.active ? "visible" : "hidden";
    if (!api.active) return;
    t += dt;
    if (cv.width < 2) fit();
    // camera: a slow push down the path, looping every P units; sways and tilts toward the pointer
    const travel = (t * 0.75) % P;
    lookX += (api.pointer.x - lookX) * Math.min(1, dt * 3); lookY += (api.pointer.y - lookY) * Math.min(1, dt * 3);
    const cz = 2 - travel, cx = Math.sin(t * 0.23) * 0.5, cy = 2.3 + Math.sin(t * 0.9) * 0.06;
    camera.position.set(cx, cy, cz);
    camera.lookAt(cx * 0.4 + lookX * 4, 3.4 - lookY * 2.2, cz - 20);
    sky.position.copy(camera.position);
    mountains.position.set(camera.position.x * 0.9, 0, camera.position.z);
    moon.position.set(camera.position.x + 22, 30, camera.position.z - 120);
    moonLight.position.set(moon.position.x, moon.position.y, moon.position.z); moonLight.target.position.copy(camera.position);
    for (const c of clouds) { const u = c.userData; c.position.set(((t * u.sp + u.off) % 140) - 70, u.y, 4); }
    // red lightning every ~7 s: a double flash lights the sky, moon and fog
    const lc = t % 7.3, flash = lc < 0.09 ? 1 : (lc > 0.16 && lc < 0.24 ? 0.6 : 0);
    sky.material.uniforms.flash.value = flash;
    amb.intensity = 0.4 + flash * 1.8;
    halo.material.opacity = 0.5 + 0.08 * Math.sin(t * 1.6) + flash * 0.4;
    scene.fog.color.copy(FOG).lerp(new T3.Color(0x5a0814), flash * 0.6);
    lanternLights.forEach((L, i) => { L.intensity = 2 + Math.sin(t * 17 + i * 3) * 0.35 + Math.sin(t * 7.3 + i) * 0.4; });
    // ash falls and drifts, wrapping around the camera
    for (let i = 0; i < ASH; i++) {
      let y = ashPos[i * 3 + 1] - ashVel[i] * dt, z = ashPos[i * 3 + 2];
      ashPos[i * 3] += Math.sin(t + i) * dt * 0.3;
      if (y < 0) y += 16;
      if (z > cz + 2) z -= 50; else if (z < cz - 48) z += 50;
      ashPos[i * 3 + 1] = y; ashPos[i * 3 + 2] = z;
    }
    ashGeo.attributes.position.needsUpdate = true;
    for (const w of wisps) { const u = w.userData; let z = u.z; if (z > cz + 4) z -= 60; if (z < cz - 56) z += 60; u.z = z; w.position.set(((u.x + t * u.sp + 15) % 30) - 15, 0.9, z); }
    renderer.render(scene, camera);
    // Adaptive quality: if frames run slow (a weak phone or no GPU), drop the resolution step by step
    fAvg += (dt - fAvg) * 0.05;
    if (++fN > 90 && fAvg > 1 / 40 && pr > 0.6) { pr = Math.max(0.6, pr - 0.35); renderer.setPixelRatio(pr); fit(); fN = 0; }
  }
  let fAvg = 1 / 60, fN = 0, pr = Math.min(window.devicePixelRatio || 1, 2);
  api.quality = () => pr;
  requestAnimationFrame(loop);
})();
