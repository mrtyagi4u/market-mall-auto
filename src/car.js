import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { ZONES } from './data.js';

const holoVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vWorld;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vNormal = normalize(normalMatrix * normal);
    vec4 mv = viewMatrix * world;
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;
const holoFragment = /* glsl */ `
  uniform float uTime;
  uniform float uScan;
  uniform float uReveal;
  uniform vec3 uColor;
  uniform vec3 uAccent;
  uniform float uMinZ;
  uniform float uMaxZ;
  uniform mat4 uInv;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vWorld;
  void main() {
    vec3 local = (uInv * vec4(vWorld, 1.0)).xyz;
    float fres = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), 2.2);
    float lines = smoothstep(0.92, 1.0, sin(local.y * 90.0 + uTime * 2.0) * 0.5 + 0.5) * 0.25;
    float zNorm = (local.z - uMinZ) / (uMaxZ - uMinZ);
    float band = smoothstep(0.06, 0.0, abs(zNorm - uScan));
    if (zNorm > uReveal) discard;
    float edge = smoothstep(0.03, 0.0, abs(zNorm - uReveal)) * step(uReveal, 0.999);
    vec3 col = uColor * (0.03 + fres * 0.75 + lines * 0.6) + uAccent * band * 0.7 + vec3(1.0) * edge;
    float alpha = clamp(0.03 + fres * 0.55 + lines * 0.5 + band * 0.5 + edge, 0.0, 1.0);
    gl_FragColor = vec4(col, alpha);
  }
`;

export function initCar({ canvas, stage, hotspotLayer, onZone, onProgress, onReady }) {
  const coarse = matchMedia('(pointer: coarse)').matches;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  const pivot = new THREE.Group();
  scene.add(pivot);

  let controls = null;
  if (!coarse) {
    controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.minPolarAngle = 0.9;
    controls.maxPolarAngle = 1.45;
    controls.autoRotate = !reduced;
    controls.autoRotateSpeed = 0.7;
  }

  const uniforms = {
    uTime: { value: 0 },
    uScan: { value: 0 },
    uReveal: { value: 0 },
    uColor: { value: new THREE.Color('#3dffb4') },
    uAccent: { value: new THREE.Color('#ffb02e') },
    uMinZ: { value: -2.5 },
    uMaxZ: { value: 2.5 },
    uInv: { value: new THREE.Matrix4() },
  };
  const holo = new THREE.ShaderMaterial({
    uniforms, vertexShader: holoVertex, fragmentShader: holoFragment,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  });

  // Floor: polar grid + glow disc
  const floor = new THREE.Group();
  const polar = new THREE.PolarGridHelper(4.2, 24, 8, 96, 0x1d6b55, 0x123a30);
  polar.material.transparent = true;
  polar.material.opacity = 0.55;
  floor.add(polar);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(3.0, 3.04, 128),
    new THREE.MeshBasicMaterial({ color: 0xffb02e, transparent: true, opacity: 0.8, side: THREE.DoubleSide }),
  );
  ring.rotation.x = -Math.PI / 2;
  floor.add(ring);
  const glow = new THREE.Mesh(
    new THREE.CircleGeometry(3, 64),
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'varying vec2 vUv; void main(){ float d = distance(vUv, vec2(.5)); gl_FragColor = vec4(0.24,1.0,0.7, smoothstep(.5,.0,d)*0.22); }',
    }),
  );
  glow.rotation.x = -Math.PI / 2;
  glow.position.y = 0.002;
  floor.add(glow);
  pivot.add(floor);

  // Scanning plane
  const scanPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(3, 1.6),
    new THREE.MeshBasicMaterial({ color: 0xffb02e, transparent: true, opacity: 0.035, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  scanPlane.position.y = 0.8;
  pivot.add(scanPlane);

  const anchors = {};
  const hotspotEls = {};
  let model = null;
  let center = new THREE.Vector3();

  const draco = new DRACOLoader().setDecoderPath('/draco/');
  const loader = new GLTFLoader().setDRACOLoader(draco);
  loader.load('/models/car.glb', (gltf) => {
    model = gltf.scene;
    model.traverse((o) => { if (o.isMesh) { o.material = holo; o.renderOrder = 2; } });
    pivot.add(model);
    // Measure in pivot-local space so hotspots and shader bounds stay aligned after layout offsets
    pivot.position.set(0, 0, 0);
    pivot.rotation.set(0, 0, 0);
    pivot.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model);
    box.getCenter(center);
    model.position.x -= center.x;
    model.position.z -= center.z;
    model.position.y -= box.min.y;
    model.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(model);
    uniforms.uMinZ.value = b.min.z;
    uniforms.uMaxZ.value = b.max.z;
    const size = b.getSize(new THREE.Vector3());
    scanPlane.scale.set((size.x * 1.15) / 3, (size.y * 1.25) / 1.6, 1);
    scanPlane.position.y = size.y * 0.55;

    const wheelPos = (name, fallback) => {
      const w = model.getObjectByName(name);
      if (!w) return fallback;
      return new THREE.Box3().setFromObject(w).getCenter(new THREE.Vector3());
    };
    const fl = wheelPos('wheel_fl', new THREE.Vector3(size.x * 0.42, 0.35, size.z * 0.32));
    const rr = wheelPos('wheel_rr', new THREE.Vector3(-size.x * 0.42, 0.35, -size.z * 0.3));
    const rl = wheelPos('wheel_rl', new THREE.Vector3(size.x * 0.42, 0.35, -size.z * 0.3));
    const frontSign = Math.sign(fl.z) || 1;

    anchors.brakes = fl.clone().add(new THREE.Vector3(Math.sign(fl.x) * 0.08, 0.05, 0));
    anchors.tires = rr.clone().add(new THREE.Vector3(Math.sign(rr.x) * 0.1, -0.12, 0));
    anchors.suspension = rl.clone().add(new THREE.Vector3(0, 0.28, 0));
    anchors.engine = new THREE.Vector3(0, b.max.y * 0.82, -frontSign * size.z * 0.18);
    anchors.battery = new THREE.Vector3(0, b.max.y * 0.6, frontSign * size.z * 0.38);
    anchors.fluids = new THREE.Vector3(0, b.max.y * 0.3, frontSign * size.z * 0.05);

    for (const key of Object.keys(anchors)) {
      const el = document.createElement('button');
      el.className = 'hotspot';
      el.type = 'button';
      el.setAttribute('aria-label', `Car area: ${ZONES[key].title}`);
      el.innerHTML = `<span>${ZONES[key].title}</span>`;
      el.addEventListener('click', () => {
        Object.values(hotspotEls).forEach((h) => h.classList.remove('active'));
        el.classList.add('active');
        if (controls) controls.autoRotate = false;
        onZone(key);
      });
      hotspotLayer.appendChild(el);
      hotspotEls[key] = el;
    }
    resize();
    onReady?.();
    revealStart = performance.now();
  }, (e) => { if (e.total) onProgress?.(e.loaded / e.total); }, () => onReady?.(true));

  let revealStart = 0;

  function resize() {
    const { clientWidth: w, clientHeight: h } = stage;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Matches the stacked hero breakpoint in style.css
    const narrow = w <= 1100;
    camera.fov = w < 860 ? 36 : 30;
    // Shift the rendered car right on wide screens so the headline breathes
    if (narrow) camera.clearViewOffset();
    else camera.setViewOffset(w, h, -w * 0.2, -h * 0.04, w, h);
    camera.updateProjectionMatrix();
    if (!controls || !camera.userData.placed) {
      camera.position.set(narrow ? 7.2 : 8.6, narrow ? 2.8 : 3.0, narrow ? 7.2 : 8.2);
      camera.userData.placed = true;
    }
    const target = new THREE.Vector3(0, 0.55, 0);
    camera.lookAt(target);
    if (controls) { controls.target.copy(target); controls.update(); }
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  const tmp = new THREE.Vector3();
  const camDir = new THREE.Vector3();
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 }).observe(stage);

  function tick() {
    requestAnimationFrame(tick);
    if (!visible) return;
    const t = performance.now() / 1000;
    uniforms.uTime.value = t;
    uniforms.uScan.value = reduced ? 2 : (t * 0.22) % 1.3 - 0.15;
    if (revealStart) {
      const p = Math.min((performance.now() - revealStart) / (reduced ? 1 : 2200), 1);
      uniforms.uReveal.value = 1 - Math.pow(1 - p, 3);
    }
    scanPlane.position.z = THREE.MathUtils.lerp(uniforms.uMinZ.value, uniforms.uMaxZ.value, uniforms.uScan.value);
    scanPlane.visible = uniforms.uScan.value > 0 && uniforms.uScan.value < 1;
    ring.scale.setScalar(1 + Math.sin(t * 1.5) * 0.015);

    if (controls) controls.update();
    else if (!reduced) pivot.rotation.y = t * 0.18;

    if (model) {
      const { clientWidth: w, clientHeight: h } = stage;
      camera.getWorldDirection(camDir);
      const pivotWorld = pivot.getWorldPosition(new THREE.Vector3());
      const centerDist = camera.position.distanceTo(pivotWorld);
      const placed = [];
      for (const [key, a] of Object.entries(anchors)) {
        tmp.copy(a);
        pivot.localToWorld(tmp);
        const dist = camera.position.distanceTo(tmp);
        const behind = dist > centerDist + 0.35;
        tmp.project(camera);
        const x = (tmp.x * 0.5 + 0.5) * w, y = (-tmp.y * 0.5 + 0.5) * h;
        const el = hotspotEls[key];
        el.style.transform = `translate(${x}px, ${y}px)`;
        placed.push({ el, x, y, dist, hide: behind || uniforms.uReveal.value < 0.98 });
      }
      // On small screens dots can stack as the car turns; hide the farther one so every visible dot is tappable
      placed.sort((p, q) => p.dist - q.dist);
      placed.forEach((p, i) => {
        if (!p.hide && placed.slice(0, i).some((q) => !q.hide && Math.hypot(p.x - q.x, p.y - q.y) < 34)) p.hide = true;
        p.el.classList.toggle('hidden', p.hide);
      });
    }
    pivot.updateMatrixWorld();
    uniforms.uInv.value.copy(pivot.matrixWorld).invert();
    renderer.render(scene, camera);
  }
  tick();

  return {
    resume() { if (controls && !reduced) controls.autoRotate = true; Object.values(hotspotEls).forEach((h) => h.classList.remove('active')); },
  };
}
