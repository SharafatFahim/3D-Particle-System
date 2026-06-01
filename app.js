// --- APP STATE ---
const PARTICLE_COUNT = 8000;
let scene, camera, renderer, controls;
let particleGeometry, particleMaterial, particlePoints;

// Position arrays
let currentPositions = new Float32Array(PARTICLE_COUNT * 3);
let targetPositions = new Float32Array(PARTICLE_COUNT * 3);

// Color arrays (RGB)
let currentColors = new Float32Array(PARTICLE_COUNT * 3);
let targetColors = new Float32Array(PARTICLE_COUNT * 3);

// Hand tracking metrics
let handTension = { left: 0.0, right: 0.0 };
let handActive = { left: false, right: false };
let handPos = { left: { x: 0, y: 0 }, right: { x: 0, y: 0 } };

// Lerping parameters for smooth animations
let lerpedTension = { left: 0.5, right: 0.5 };
let currentScale = 1.0;
let currentExpansion = 1.0;
let lerpedGroupPos = new THREE.Vector3(0, 0, 0);

let activeTemplate = "flower";
let selectedColor = "#a855f7";
let time = 0;

// --- FORMULAS & GENERATORS FOR SHAPES ---

// 1. Heart Generator
function getHeartPoint() {
  const t = Math.random() * Math.PI * 2;
  // Parametric 2D heart equations
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y =
    13 * Math.cos(t) -
    5 * Math.cos(2 * t) -
    2 * Math.cos(3 * t) -
    Math.cos(4 * t);
  // Extrude in Z (depth) thinner near edges, thicker in center
  const z = (Math.random() - 0.5) * 11 * Math.cos(t);
  // Scale down to look standard on screen
  const scale = 0.22;
  return new THREE.Vector3(x * scale, y * scale, z * scale);
}

// 2. Flower (Lotus/Rose-like Curve) Generator
function getFlowerPoint() {
  const theta = Math.random() * Math.PI * 2;
  const r = Math.random();
  const petals = 6;
  // Polar Rose equation: radius peaks at lobes
  const petalR = 2.4 + 1.6 * Math.sin(petals * theta);
  const rad = r * petalR;
  const x = rad * Math.cos(theta);
  const z = rad * Math.sin(theta);
  // Curve edges upwards to make it dish-shaped
  const y = Math.pow(rad * 0.4, 2.0) - 1.0 + (Math.random() - 0.5) * 0.25;
  return new THREE.Vector3(x, y, z);
}

// 3. Saturn Planet & Ring Generator
function getSaturnPoint() {
  if (Math.random() < 0.4) {
    // Uniform solid sphere distribution
    const u = Math.random();
    const v = Math.random();
    const theta = u * 2.0 * Math.PI;
    const phi = Math.acos(2.0 * v - 1.0);
    const r = Math.cbrt(Math.random()) * 1.8;
    const x = r * Math.sin(phi) * Math.cos(theta);
    const y = r * Math.sin(phi) * Math.sin(theta);
    const z = r * Math.cos(phi);
    return new THREE.Vector3(x, y, z);
  } else {
    // Tilted Ring system
    const theta = Math.random() * Math.PI * 2;
    const r = 2.8 + Math.random() * 2.2;
    const x = r * Math.cos(theta);
    const z = r * Math.sin(theta);
    const y = (Math.random() - 0.5) * 0.15; // thin disk

    // Tilt ring by 25 degrees (0.436 rad) about X axis
    const cosT = Math.cos(0.436);
    const sinT = Math.sin(0.436);
    const yt = y * cosT - z * sinT;
    const zt = y * sinT + z * cosT;

    return new THREE.Vector3(x, yt, zt);
  }
}

// 4. Buddha Statue Silhouette Generator
function getBuddhaPoint() {
  const rand = Math.random();
  if (rand < 0.15) {
    // Back Aura Circle (Halo behind shoulders)
    const theta = Math.random() * Math.PI * 2;
    const r = Math.random() * 2.5;
    const x = r * Math.cos(theta);
    const y = 0.5 + r * Math.sin(theta); // centered high
    const z = -0.6 + (Math.random() - 0.5) * 0.15; // offset slightly backwards
    return new THREE.Vector3(x, y, z);
  } else if (rand < 0.35) {
    // Double-Layered Lotus Base
    const theta = Math.random() * Math.PI * 2;
    const r = 1.6 + Math.random() * 0.45;
    const x = r * Math.cos(theta) * (1.0 - 0.25 * Math.random());
    const z = r * Math.sin(theta) * 0.7 * (1.0 - 0.25 * Math.random());
    const y = -1.2 + (Math.random() - 0.5) * 0.35;
    return new THREE.Vector3(x, y, z);
  } else if (rand < 0.6) {
    // Crossed legs (meditation posture)
    const theta = Math.random() * Math.PI * 2;
    const r = 1.1 + Math.random() * 0.6;
    const x = r * Math.cos(theta) * 1.35;
    const z = r * Math.sin(theta) * 0.75;
    const y = -0.8 + (Math.random() - 0.5) * 0.35;
    return new THREE.Vector3(x, y, z);
  } else if (rand < 0.85) {
    // Torso / Shoulders
    const y = -0.5 + Math.random() * 1.3; // Height
    let width = 0.8;
    if (y > 0.4) {
      width = 0.8 * (1.0 - (y - 0.4) * 0.8); // tapers down to neck
    } else {
      width = 0.5 + (0.4 - y) * 0.5; // wider at bottom waist
    }
    const theta = Math.random() * Math.PI * 2;
    const r = Math.random() * width;
    const x = r * Math.cos(theta);
    const z = r * Math.sin(theta) * 0.6;
    return new THREE.Vector3(x, y, z);
  } else {
    // Head and Ushnisha (Topknot)
    const isUshnisha = Math.random() < 0.22;
    if (isUshnisha) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = Math.cbrt(Math.random()) * 0.18;
      const x = r * Math.sin(phi) * Math.cos(theta);
      const z = r * Math.sin(phi) * Math.sin(theta);
      const y = 1.45 + r * Math.cos(phi);
      return new THREE.Vector3(x, y, z);
    } else {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = Math.cbrt(Math.random()) * 0.35;
      const x = r * Math.sin(phi) * Math.cos(theta);
      const z = r * Math.sin(phi) * Math.sin(theta);
      const y = 1.1 + r * Math.cos(phi);
      return new THREE.Vector3(x, y, z);
    }
  }
}

// 5. Fireworks Burst Generator
function getFireworksPoint() {
  const numRays = 75;
  const rayIndex = Math.floor(Math.random() * numRays);

  // Compute uniform ray directions on Fibonacci Sphere
  const goldenRatio = (1.0 + Math.sqrt(5.0)) / 2.0;
  const t = rayIndex / numRays;
  const rAngle = 2.0 * Math.PI * goldenRatio * rayIndex;
  const rPhi = Math.acos(1.0 - 2.0 * t);

  const rx = Math.sin(rPhi) * Math.cos(rAngle);
  const ry = Math.sin(rPhi) * Math.sin(rAngle);
  const rz = Math.cos(rPhi);

  // Ray distance distribution (burst dispersion)
  const dist = 0.4 + Math.pow(Math.random(), 1.6) * 3.8;
  const noise = 0.07;

  const x = rx * dist + (Math.random() - 0.5) * noise;
  const y = ry * dist + (Math.random() - 0.5) * noise;
  const z = rz * dist + (Math.random() - 0.5) * noise;

  return new THREE.Vector3(x, y, z);
}

// 6. DNA Helix (Double Helix) Generator
function getDNAPoint() {
  const t = Math.random() * Math.PI * 4; // Two complete rotations
  const strand = Math.random() < 0.5 ? 0 : Math.PI;
  const r = 1.25;
  const x = r * Math.cos(t + strand);
  const z = r * Math.sin(t + strand);
  const y = (t - Math.PI * 2) * 1.0; // Vertically stack height

  // Sub-probability to make connection bars
  if (Math.random() < 0.12) {
    const fract = Math.random();
    const x1 = r * Math.cos(t);
    const z1 = r * Math.sin(t);
    const x2 = r * Math.cos(t + Math.PI);
    const z2 = r * Math.sin(t + Math.PI);

    return new THREE.Vector3(x1 + (x2 - x1) * fract, y, z1 + (z2 - z1) * fract);
  }

  const noise = 0.08;
  return new THREE.Vector3(
    x + (Math.random() - 0.5) * noise,
    y + (Math.random() - 0.5) * noise,
    z + (Math.random() - 0.5) * noise,
  );
}

const shapeGenerators = {
  heart: getHeartPoint,
  flower: getFlowerPoint,
  saturn: getSaturnPoint,
  buddha: getBuddhaPoint,
  fireworks: getFireworksPoint,
  dna: getDNAPoint,
};

// --- THREE.JS SETUP ---

function initThree() {
  const canvas = document.getElementById("webgl-canvas");

  // Scene
  scene = new THREE.Scene();

  // Camera
  camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    100,
  );
  camera.position.set(0, 0, 7.5);

  // Renderer
  renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true,
    alpha: true, // lets the rich CSS background gradient show through
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Controls
  controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.minDistance = 3;
  controls.maxDistance = 15;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.8;

  // Particles Geometry
  particleGeometry = new THREE.BufferGeometry();

  // Set initial positions and target positions to Flower template
  const shapePoints = [];
  const baseColor = new THREE.Color(selectedColor);
  const outerColor = baseColor.clone().offsetHSL(0.12, 0.25, 0.1);

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const point = getFlowerPoint();
    shapePoints.push(point);

    targetPositions[i * 3] = point.x;
    targetPositions[i * 3 + 1] = point.y;
    targetPositions[i * 3 + 2] = point.z;

    currentPositions[i * 3] = point.x;
    currentPositions[i * 3 + 1] = point.y;
    currentPositions[i * 3 + 2] = point.z;

    // Setup initial colors
    const dist = point.length();
    const t = Math.min(dist / 4.0, 1.0);
    const c = baseColor.clone().lerp(outerColor, t);

    targetColors[i * 3] = c.r;
    targetColors[i * 3 + 1] = c.g;
    targetColors[i * 3 + 2] = c.b;

    currentColors[i * 3] = c.r;
    currentColors[i * 3 + 1] = c.g;
    currentColors[i * 3 + 2] = c.b;
  }

  particleGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array(PARTICLE_COUNT * 3), 3),
  );
  particleGeometry.setAttribute(
    "color",
    new THREE.BufferAttribute(new Float32Array(PARTICLE_COUNT * 3), 3),
  );

  // Copy initial positions & colors to GPU buffers
  particleGeometry.attributes.position.copyArray(currentPositions);
  particleGeometry.attributes.color.copyArray(currentColors);

  // Custom Circular Glowing Texture
  particleMaterial = new THREE.PointsMaterial({
    size: 0.16,
    map: createCircleTexture(),
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });

  particlePoints = new THREE.Points(particleGeometry, particleMaterial);
  scene.add(particlePoints);

  // Resize listener
  window.addEventListener("resize", onWindowResize);
}

// Programmatically generates a smooth radial glow circle texture
function createCircleTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255, 255, 255, 1)");
  grad.addColorStop(0.2, "rgba(255, 255, 255, 0.8)");
  grad.addColorStop(0.5, "rgba(255, 255, 255, 0.2)");
  grad.addColorStop(1, "rgba(255, 255, 255, 0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  return new THREE.CanvasTexture(canvas);
}

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

// --- TEMPLATE SWITCHING & COLOR PICKING ---

function switchTemplate(name) {
  if (!shapeGenerators[name]) return;
  activeTemplate = name;

  // Highlight button
  document.querySelectorAll(".template-btn").forEach((btn) => {
    if (btn.dataset.template === name) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });

  const generator = shapeGenerators[name];
  const baseColor = new THREE.Color(selectedColor);
  const outerColor = baseColor.clone().offsetHSL(0.12, 0.25, 0.1);

  // Generate new coordinates and outer gradient targets
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const idx = i * 3;
    const pt = generator();
    targetPositions[idx] = pt.x;
    targetPositions[idx + 1] = pt.y;
    targetPositions[idx + 2] = pt.z;

    // Max radius approximation for normalization
    let maxDist = 4.0;
    if (name === "saturn") maxDist = 5.0;
    if (name === "dna") maxDist = 6.0;

    const dist = pt.length();
    const t = Math.min(dist / maxDist, 1.0);
    const c = baseColor.clone().lerp(outerColor, t);

    targetColors[idx] = c.r;
    targetColors[idx + 1] = c.g;
    targetColors[idx + 2] = c.b;
  }
}

function updateColors(hexColor) {
  selectedColor = hexColor;

  // Redo colors of the active target template
  const baseColor = new THREE.Color(selectedColor);
  const outerColor = baseColor.clone().offsetHSL(0.12, 0.25, 0.1);

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const idx = i * 3;
    const x = targetPositions[idx];
    const y = targetPositions[idx + 1];
    const z = targetPositions[idx + 2];
    const dist = Math.sqrt(x * x + y * y + z * z);

    let maxDist = 4.0;
    if (activeTemplate === "saturn") maxDist = 5.0;
    if (activeTemplate === "dna") maxDist = 6.0;

    const t = Math.min(dist / maxDist, 1.0);
    const c = baseColor.clone().lerp(outerColor, t);

    targetColors[idx] = c.r;
    targetColors[idx + 1] = c.g;
    targetColors[idx + 2] = c.b;
  }
}

// --- WEBCAM & MEDIAPIPE GESTURE TRACKING ---

let hands;
let cameraUtility;

// Hand joint skeletal connectors list
const connections = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4], // Thumb
  [0, 5],
  [5, 6],
  [6, 7],
  [7, 8], // Index
  [9, 10],
  [10, 11],
  [11, 12], // Middle
  [13, 14],
  [14, 15],
  [15, 16], // Ring
  [0, 17],
  [17, 18],
  [18, 19],
  [19, 20], // Pinky
  // Palms connection
  [5, 9],
  [9, 13],
  [13, 17],
];

function initWebcam() {
  const video = document.getElementById("webcam-video");
  const previewCanvas = document.getElementById("webcam-preview");
  const previewCtx = previewCanvas.getContext("2d");
  const statusDot = document.getElementById("webcam-status-dot");
  const statusText = document.getElementById("webcam-status-text");

  const cameraSupported =
    window.isSecureContext &&
    navigator.mediaDevices &&
    typeof navigator.mediaDevices.getUserMedia === "function";
  if (!cameraSupported) {
    statusDot.className = "status-indicator disconnected";
    statusText.textContent = "BLOCKED";
    showBanner(
      "Camera Access Blocked",
      "Open this app through https:// or http://localhost. Webcam access is blocked from file:// and other insecure pages.",
      true,
    );
    return;
  }

  hands = new Hands({
    locateFile: (file) =>
      `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
  });

  hands.setOptions({
    maxNumHands: 2,
    modelComplexity: 1,
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5,
  });

  hands.onResults((results) => {
    // Clear canvas
    previewCtx.save();
    previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);

    // Draw webcam preview frame mirrored
    previewCtx.translate(previewCanvas.width, 0);
    previewCtx.scale(-1, 1);
    previewCtx.drawImage(
      results.image,
      0,
      0,
      previewCanvas.width,
      previewCanvas.height,
    );
    previewCtx.restore();

    // Track states
    let tempActive = { left: false, right: false };
    let activeCount = 0;

    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      activeCount = results.multiHandLandmarks.length;

      for (let i = 0; i < results.multiHandLandmarks.length; i++) {
        const landmarks = results.multiHandLandmarks[i];
        const handedness = results.multiHandedness[i].label; // 'Left' or 'Right'

        // Draw skeleton landmarks on the preview
        drawSkeleton(
          previewCtx,
          landmarks,
          previewCanvas.width,
          previewCanvas.height,
        );

        // Scale-invariant calculation:
        // 1. handScale is the distance between the WRIST (0) and middle finger MCP joint (9)
        const wrist = landmarks[0];
        const middleMCP = landmarks[9];
        const handScale = Math.sqrt(
          Math.pow(wrist.x - middleMCP.x, 2) +
            Math.pow(wrist.y - middleMCP.y, 2) +
            Math.pow(wrist.z - middleMCP.z, 2),
        );

        // 2. palmCenter as the average of wrist and knuckles (0, 5, 9, 13, 17)
        const palmIndices = [0, 5, 9, 13, 17];
        let px = 0,
          py = 0,
          pz = 0;
        palmIndices.forEach((idx) => {
          px += landmarks[idx].x;
          py += landmarks[idx].y;
          pz += landmarks[idx].z;
        });
        px /= 5;
        py /= 5;
        pz /= 5;

        // 3. average fingertip distances to palmCenter
        const tips = [4, 8, 12, 16, 20];
        let sumDist = 0;
        tips.forEach((idx) => {
          sumDist += Math.sqrt(
            Math.pow(landmarks[idx].x - px, 2) +
              Math.pow(landmarks[idx].y - py, 2) +
              Math.pow(landmarks[idx].z - pz, 2),
          );
        });
        const avgDist = sumDist / 5;

        // 4. normalize distance relative to handScale
        const ratio = avgDist / (handScale || 1.0);

        // Clench and open mapping:
        // Relaxed/Open ratio ~1.7 to 2.1
        // Fist/Closed ratio ~0.5 to 0.75
        const minR = 0.65;
        const maxR = 1.85;
        const openness = Math.max(
          0,
          Math.min(1, (ratio - minR) / (maxR - minR)),
        );
        const tension = 1.0 - openness; // 1.0 = fully closed (fist), 0.0 = fully open

        // Wrist position in normalized screen space (-1.0 to 1.0)
        // MediaPipe x coordinate is mirrored (0 is left, 1 is right of the camera view)
        const screenX = (wrist.x - 0.5) * 2;
        const screenY = -(wrist.y - 0.5) * 2; // Invert to match webgl Y-up orientation

        if (handedness === "Left") {
          handTension.left = tension;
          handPos.left = { x: screenX, y: screenY };
          tempActive.left = true;
        } else {
          handTension.right = tension;
          handPos.right = { x: screenX, y: screenY };
          tempActive.right = true;
        }
      }
    }

    // Apply hand activity states
    handActive.left = tempActive.left;
    handActive.right = tempActive.right;

    // Update tracking indicators
    updateUIIndicators(activeCount);
  });

  cameraUtility = new Camera(video, {
    onFrame: async () => {
      await hands.send({ image: video });
    },
    width: 320,
    height: 240,
  });

  // Request webcam access
  showBanner(
    "Requesting Camera Permission",
    "Waiting for browser webcam access. Please accept when prompted.",
    false,
  );

  cameraUtility
    .start()
    .then(() => {
      statusDot.className = "status-indicator connected";
      statusText.textContent = "ONLINE";
      hideBanner();
    })
    .catch((err) => {
      console.error("Camera access failed:", err);
      statusDot.className = "status-indicator disconnected";
      statusText.textContent = "ERROR";
      showBanner(
        "Camera Access Denied",
        "Unable to start webcam. The particle system will run in idle demo mode. You can still use buttons and drag-rotate to interact.",
        true,
      );
    });
}

function drawSkeleton(ctx, landmarks, w, h) {
  // 1. Draw connections
  ctx.strokeStyle = "rgba(168, 85, 247, 0.75)"; // Purple line
  ctx.lineWidth = 2.5;

  connections.forEach(([i, j]) => {
    const p1 = landmarks[i];
    const p2 = landmarks[j];
    if (p1 && p2) {
      ctx.beginPath();
      ctx.moveTo((1 - p1.x) * w, p1.y * h);
      ctx.lineTo((1 - p2.x) * w, p2.y * h);
      ctx.stroke();
    }
  });

  // 2. Draw points
  for (let i = 0; i < landmarks.length; i++) {
    const pt = landmarks[i];
    ctx.beginPath();
    ctx.arc((1 - pt.x) * w, pt.y * h, 3.5, 0, 2 * Math.PI);

    if ([4, 8, 12, 16, 20].includes(i)) {
      ctx.fillStyle = "#3b82f6"; // Bright blue for tips
    } else if (i === 0) {
      ctx.fillStyle = "#ef4444"; // Red for wrist
    } else {
      ctx.fillStyle = "#10b981"; // Green for joints
    }
    ctx.fill();
  }
}

// --- UI CONTROL & FEEDBACK INTERFACES ---

function updateUIIndicators(activeCount) {
  const detectionText = document.getElementById("detection-count");
  detectionText.textContent =
    activeCount === 1 ? "1 Hand active" : `${activeCount} Hands active`;

  // Update Left Hand bar
  const leftBar = document.getElementById("left-tension-bar");
  const leftText = document.getElementById("left-tension-text");
  if (handActive.left) {
    const percentage = Math.round(handTension.left * 100);
    leftBar.style.width = `${percentage}%`;
    leftText.textContent = `${percentage}%`;
    leftText.style.color = "var(--text-main)";
  } else {
    leftBar.style.width = "0%";
    leftText.textContent = "OFFLINE";
    leftText.style.color = "var(--text-muted)";
  }

  // Update Right Hand bar
  const rightBar = document.getElementById("right-tension-bar");
  const rightText = document.getElementById("right-tension-text");
  if (handActive.right) {
    const percentage = Math.round(handTension.right * 100);
    rightBar.style.width = `${percentage}%`;
    rightText.textContent = `${percentage}%`;
    rightText.style.color = "var(--text-main)";
  } else {
    rightBar.style.width = "0%";
    rightText.textContent = "OFFLINE";
    rightText.style.color = "var(--text-muted)";
  }
}

function showBanner(title, description, isError) {
  const banner = document.getElementById("camera-banner");
  const bTitle = document.getElementById("banner-title");
  const bDesc = document.getElementById("banner-desc");

  bTitle.textContent = title;
  bDesc.textContent = description;

  if (isError) {
    banner.style.background = "rgba(220, 38, 38, 0.15)";
    banner.style.borderColor = "rgba(220, 38, 38, 0.4)";
    bTitle.style.color = "#ef4444";
  } else {
    banner.style.background = "rgba(10, 10, 18, 0.7)";
    banner.style.borderColor = "rgba(255, 255, 255, 0.1)";
    bTitle.style.color = "var(--accent)";
  }
  banner.classList.add("active");
}

function hideBanner() {
  document.getElementById("camera-banner").classList.remove("active");
}

function dismissBanner() {
  hideBanner();
}

function setupUIListeners() {
  // Buttons
  document.querySelectorAll(".template-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const t = btn.dataset.template;
      switchTemplate(t);
    });
  });

  // Color picker
  const picker = document.getElementById("particle-color");
  const hexText = document.getElementById("color-hex");
  picker.addEventListener("input", (e) => {
    const val = e.target.value.toUpperCase();
    hexText.textContent = val;
    updateColors(val);
  });
}

// --- ANIMATION LOOP ---

function animate() {
  requestAnimationFrame(animate);

  time = Date.now() * 0.001;

  const positions = particleGeometry.attributes.position.array;
  const colors = particleGeometry.attributes.color.array;

  // Interpolation rates
  const posLerpSpeed = 0.08;
  const colorLerpSpeed = 0.1;

  // Compute gesture modifiers
  let targetScale = 1.0;
  let targetExpansion = 1.0;
  let targetGroupPos = new THREE.Vector3(0, 0, 0);

  const left = handActive.left;
  const right = handActive.right;

  if (left || right) {
    // Disable automatic Orbit camera rotation during active tracking
    controls.autoRotate = false;

    // Smooth local filter for hand tensions
    if (left)
      lerpedTension.left += (handTension.left - lerpedTension.left) * 0.16;
    if (right)
      lerpedTension.right += (handTension.right - lerpedTension.right) * 0.16;

    if (left && right) {
      // Double hands: Left controls expansion, Right controls scale
      targetExpansion = THREE.MathUtils.lerp(1.75, 0.45, lerpedTension.left);
      targetScale = THREE.MathUtils.lerp(1.9, 0.4, lerpedTension.right);

      // Average position for center drift
      const ax = (handPos.left.x + handPos.right.x) * 0.5;
      const ay = (handPos.left.y + handPos.right.y) * 0.5;
      targetGroupPos.set(ax * 3.8, ay * 2.8, 0);
    } else {
      // Single hand: controls scale, expansion, and location together
      const actTension = left ? lerpedTension.left : lerpedTension.right;
      const actPos = left ? handPos.left : handPos.right;

      targetExpansion = THREE.MathUtils.lerp(1.75, 0.45, actTension);
      targetScale = THREE.MathUtils.lerp(1.9, 0.4, actTension);
      targetGroupPos.set(actPos.x * 3.8, actPos.y * 2.8, 0);
    }
  } else {
    // Idle Animation when hands are missing
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.8;

    targetScale = 1.0 + 0.22 * Math.sin(time * 1.6);
    targetExpansion = 1.0 + 0.14 * Math.cos(time * 1.2);
    targetGroupPos.set(0, 0, 0);
  }

  // Smoothly approach parameters
  currentScale += (targetScale - currentScale) * 0.1;
  currentExpansion += (targetExpansion - currentExpansion) * 0.1;
  lerpedGroupPos.lerp(targetGroupPos, 0.08);

  // Apply transformations to Points Object3D
  particlePoints.scale.setScalar(currentScale);
  particlePoints.position.copy(lerpedGroupPos);

  // Extra rotation to make shapes rotate even on static views
  if (left || right) {
    particlePoints.rotation.y += 0.0035;
  } else {
    particlePoints.rotation.y += 0.0012;
  }

  // Morph particle arrays and push into GPU Buffer
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const i3 = i * 3;

    // Lerp morph coordinates
    currentPositions[i3] +=
      (targetPositions[i3] - currentPositions[i3]) * posLerpSpeed;
    currentPositions[i3 + 1] +=
      (targetPositions[i3 + 1] - currentPositions[i3 + 1]) * posLerpSpeed;
    currentPositions[i3 + 2] +=
      (targetPositions[i3 + 2] - currentPositions[i3 + 2]) * posLerpSpeed;

    // Write coords to GPU buffer, applying tension-expansion factor radially
    positions[i3] = currentPositions[i3] * currentExpansion;
    positions[i3 + 1] = currentPositions[i3 + 1] * currentExpansion;
    positions[i3 + 2] = currentPositions[i3 + 2] * currentExpansion;

    // Lerp color attributes
    currentColors[i3] +=
      (targetColors[i3] - currentColors[i3]) * colorLerpSpeed;
    currentColors[i3 + 1] +=
      (targetColors[i3 + 1] - currentColors[i3 + 1]) * colorLerpSpeed;
    currentColors[i3 + 2] +=
      (targetColors[i3 + 2] - currentColors[i3 + 2]) * colorLerpSpeed;

    colors[i3] = currentColors[i3];
    colors[i3 + 1] = currentColors[i3 + 1];
    colors[i3 + 2] = currentColors[i3 + 2];
  }

  particleGeometry.attributes.position.needsUpdate = true;
  particleGeometry.attributes.color.needsUpdate = true;

  controls.update();
  renderer.render(scene, camera);
}

// --- WINDOW LOAD INITIALIZER ---
window.addEventListener("load", () => {
  initThree();
  setupUIListeners();
  initWebcam();
  animate();
});
