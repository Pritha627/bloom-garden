import * as THREE from "three";

/*
  BLOOM — Enchanted Garden
  Complete replacement for garden.js
*/

const container = document.getElementById("gardenCanvas");

if (!container) {
  throw new Error("BLOOM: #gardenCanvas was not found.");
}

const scene = new THREE.Scene();
scene.background = new THREE.Color("#17182b");
scene.fog = new THREE.FogExp2("#77708d", 0.014);

const camera = new THREE.PerspectiveCamera(
  43,
  window.innerWidth / window.innerHeight,
  0.1,
  180
);

camera.position.set(0, 5.1, 18);
camera.lookAt(0, 3.1, -5);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: false,
  powerPreference: "high-performance"
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
renderer.shadowMap.enabled = false;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

container.appendChild(renderer.domElement);

const rand = (min, max) => min + Math.random() * (max - min);
const pick = (items) => items[Math.floor(Math.random() * items.length)];

function standard(color, roughness = 0.72, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    side: THREE.DoubleSide,
    ...extra
  });
}

// LIGHTING

scene.add(
  new THREE.HemisphereLight("#c9c9f4", "#17251f", 1.65)
);

const moonLight = new THREE.DirectionalLight("#c9d4ff", 2.1);
moonLight.position.set(-9, 15, -12);
moonLight.castShadow = false;
moonLight.shadow.mapSize.set(512, 512);
moonLight.shadow.camera.left = -24;
moonLight.shadow.camera.right = 24;
moonLight.shadow.camera.top = 22;
moonLight.shadow.camera.bottom = -22;

scene.add(moonLight);

const amberLight = new THREE.PointLight("#ffc18b", 2.6, 34);
amberLight.position.set(1, 5, 3);
scene.add(amberLight);

const roseLight = new THREE.PointLight("#df9bc9", 1.5, 28);
roseLight.position.set(-7, 4, -5);
scene.add(roseLight);

// ENVIRONMENT

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(120, 120),
  standard("#263b35", 1)
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.16;
ground.receiveShadow = true;
scene.add(ground);

function makeHill(x, y, z, sx, sy, sz, color) {
  const hill = new THREE.Mesh(
    new THREE.SphereGeometry(1, 36, 24),
    standard(color, 1)
  );

  hill.position.set(x, y, z);
  hill.scale.set(sx, sy, sz);
  scene.add(hill);
}

makeHill(-19, 0.7, -18, 15, 5.5, 9, "#293b43");
makeHill(19, 0.8, -20, 16, 6, 10, "#303847");
makeHill(-23, 0.3, 1, 13, 4, 9, "#243a34");
makeHill(23, 0.3, 0, 13, 4, 9, "#293b35");

// DISTANT TREES

const treeMaterial = standard("#202b35", 1);
const treeTopMaterial = standard("#293c3a", 1);

for (let i = 0; i < 30; i++) {
  const side = i % 2 ? 1 : -1;
  const x = side * rand(11, 27);
  const z = rand(-27, -8);
  const h = rand(4, 9);

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.22, h * 0.55, 7),
    treeMaterial
  );

  trunk.position.set(x, h * 0.26, z);
  scene.add(trunk);

  const crown = new THREE.Mesh(
    new THREE.ConeGeometry(rand(1.1, 2.1), h, 8),
    treeTopMaterial
  );

  crown.position.set(x, h * 0.72, z);
  crown.rotation.y = rand(0, Math.PI);
  scene.add(crown);
}

// No visible moon sphere: cool directional light keeps the scene moonlit without the white ball.

// STARS

const starPositions = [];

for (let i = 0; i < 650; i++) {
  starPositions.push(
    rand(-55, 55),
    rand(7, 34),
    rand(-70, -18)
  );
}

const starGeometry = new THREE.BufferGeometry();

starGeometry.setAttribute(
  "position",
  new THREE.Float32BufferAttribute(starPositions, 3)
);

const stars = new THREE.Points(
  starGeometry,
  new THREE.PointsMaterial({
    color: "#fff0dc",
    size: 0.075,
    transparent: true,
    opacity: 0.78,
    depthWrite: false
  })
);

scene.add(stars);

// WINDING GARDEN PATH

const pathGroup = new THREE.Group();
scene.add(pathGroup);

const stoneMaterials = [
  standard("#9c928c", 0.96),
  standard("#b0a39a", 0.96),
  standard("#827f83", 0.96)
];

for (let i = 0; i < 32; i++) {
  const z = 11 - i * 1.0;
  const x = Math.sin(i * 0.19) * 1.45;

  const stone = new THREE.Mesh(
    new THREE.CylinderGeometry(
      rand(0.68, 0.9),
      rand(0.75, 0.98),
      0.12,
      7
    ),
    pick(stoneMaterials)
  );

  stone.position.set(
    x + rand(-0.18, 0.18),
    -0.065,
    z
  );

  stone.rotation.y = rand(0, 0.6);
  stone.rotation.x = rand(-0.025, 0.025);
  stone.receiveShadow = true;

  pathGroup.add(stone);
}

// BOTANICAL PETAL GEOMETRY

function createPetalGeometry() {
  const positions = [];
  const indices = [];

  const along = 18;
  const across = 10;

  for (let i = 0; i <= along; i++) {
    const t = i / along;
    const width = Math.pow(Math.sin(Math.PI * t), 0.78) * 0.36;

    for (let j = 0; j <= across; j++) {
      const v = (j / across) * 2 - 1;

      const x = v * width;
      const y = t * 1.0;

      const z =
        Math.sin(t * Math.PI) * 0.12 +
        (1 - v * v) * 0.035;

      positions.push(x, y, z);
    }
  }

  for (let i = 0; i < along; i++) {
    for (let j = 0; j < across; j++) {
      const a = i * (across + 1) + j;
      const b = a + across + 1;

      indices.push(a, b, a + 1);
      indices.push(b, b + 1, a + 1);
    }
  }

  const geometry = new THREE.BufferGeometry();

  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  );

  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}

function createLeafGeometry() {
  const geometry = createPetalGeometry();
  geometry.scale(0.8, 1, 0.65);
  return geometry;
}

const petalGeometry = createPetalGeometry();
const leafGeometry = createLeafGeometry();

const stemMaterial = standard("#355943", 0.9);

const leafMaterials = [
  standard("#426b4d", 0.85),
  standard("#31553e", 0.88),
  standard("#52734e", 0.86)
];

// FLOWER COLOURS

const palettes = [
  ["#d978a5", "#ed9fbd", "#f8c6d7"],
  ["#e7a8c8", "#f4c9dc", "#fff0e8"],
  ["#a88bcf", "#c5a9e5", "#e7d7f5"],
  ["#e7a08e", "#f1bca9", "#f8d9c8"],
  ["#f0d8d9", "#e7b6cb", "#fff1df"],
  ["#bd6f98", "#df91b3", "#f4c3d6"]
];

// Reuse flower materials instead of creating thousands of duplicate materials.
const flowerPetalMaterials = palettes.map((palette) =>
  palette.map((color) => standard(color, 0.48, { metalness: 0.015 }))
);

const growingFlowers = [];

// FLOWER CREATION

function makeFlower(
  x,
  z,
  height,
  palette,
  delay = 0,
  type = "peony"
) {
  const root = new THREE.Group();
  root.position.set(x, 0, z);
  scene.add(root);

  // Stem

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.052, height, 9),
    stemMaterial
  );

  stem.position.y = height / 2;
  stem.scale.y = 0.001;
  stem.castShadow = true;
  root.add(stem);

  // Leaves

  const leaves = [];

  for (let i = 0; i < 2; i++) {
    const leaf = new THREE.Mesh(
      leafGeometry,
      leafMaterials[
        (i + Math.floor(Math.random() * 2)) %
        leafMaterials.length
      ]
    );

    leaf.position.set(
      i === 0 ? -0.03 : 0.03,
      height * (i === 0 ? 0.34 : 0.63),
      0
    );

    leaf.rotation.z = i === 0 ? -1.12 : 1.12;
    leaf.scale.set(0.001, 0.001, 0.001);
    leaf.castShadow = true;

    root.add(leaf);
    leaves.push(leaf);
  }

  // Flower head

  const head = new THREE.Group();
  head.position.y = height;
  root.add(head);

  const petals = [];

  const count =
    type === "cosmos" ? 9 :
    type === "tulip" ? 6 :
    15;

  const layers = type === "peony" ? 2 : 1;

  for (let layer = 0; layer < layers; layer++) {
    const layerCount =
      layer === 0 ? count : Math.max(9, count - 3);

    for (let i = 0; i < layerCount; i++) {
      const petal = new THREE.Mesh(
        petalGeometry,
        flowerPetalMaterials[palettes.indexOf(palette)][
          (i + layer) % palette.length
        ]
      );

      const angle =
        (i / layerCount) * Math.PI * 2 +
        layer * 0.17;

      petal.rotation.z = -angle;
      petal.rotation.x = layer * 0.08;

      const length =
        type === "cosmos" ? 0.67 :
        type === "tulip" ? 0.72 :
        0.62 - layer * 0.08;

      petal.scale.set(0.001, 0.001, 0.001);

      petal.position.set(
        Math.cos(angle) * 0.045,
        Math.sin(angle) * 0.045,
        layer * 0.045
      );

      petal.userData.targetScale = new THREE.Vector3(
        type === "cosmos" ? 0.72 : 0.8 - layer * 0.12,
        length,
        0.72
      );

      head.add(petal);
      petals.push(petal);
    }
  }

  // Golden centre

  const centre = new THREE.Mesh(
    new THREE.SphereGeometry(
      type === "cosmos" ? 0.105 : 0.13,
      20,
      16
    ),
    new THREE.MeshStandardMaterial({
      color: "#d8a34f",
      roughness: 0.48,
      emissive: "#7d431e",
      emissiveIntensity: 0.22
    })
  );

  centre.scale.setScalar(0.001);
  head.add(centre);

  growingFlowers.push({
    root,
    stem,
    leaves,
    head,
    petals,
    centre,
    height,
    delay,
    progress: 0,
    sway: rand(0, Math.PI * 2),
    speed: rand(0.85, 1.15)
  });
}

// MAIN FLOWER BEDS

for (let i = 0; i < 68; i++) {
  const side = Math.random() < 0.5 ? -1 : 1;

  const x = side * rand(2.6, 11.5);
  const z = rand(-24, 8);

  makeFlower(
    x,
    z,
    rand(0.75, 2.0),
    pick(palettes),
    rand(0, 1.35),
    pick(["peony", "peony", "cosmos"])
  );
}

// FOREGROUND FLOWERS

for (let i = 0; i < 12; i++) {
  const side = i % 2 ? 1 : -1;

  makeFlower(
    side * rand(3.1, 8.5),
    rand(5, 10),
    rand(1.2, 2.1),
    pick(palettes),
    rand(0, 0.8),
    pick(["peony", "cosmos"])
  );
}

// ROSE ARCHWAY

const archMaterial = standard("#3d5944", 0.86);

function addArchCurve(points, radius = 0.12) {
  const curve = new THREE.CatmullRomCurve3(
    points.map(p => new THREE.Vector3(...p))
  );

  const mesh = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 64, radius, 10, false),
    archMaterial
  );

  mesh.castShadow = true;
  scene.add(mesh);
}

addArchCurve([
  [-3.6, 0, -5],
  [-3.6, 2.1, -5],
  [-3.25, 4.3, -5],
  [-2.2, 5.15, -5]
]);

addArchCurve([
  [3.6, 0, -5],
  [3.6, 2.1, -5],
  [3.25, 4.3, -5],
  [2.2, 5.15, -5]
]);

addArchCurve([
  [-2.2, 5.15, -5],
  [-1.2, 5.55, -5],
  [0, 5.68, -5],
  [1.2, 5.55, -5],
  [2.2, 5.15, -5]
]);

// CLIMBING ROSES

function makeRose(x, y, z, color, scale = 1) {
  const rose = new THREE.Group();

  rose.position.set(x, y, z);
  rose.scale.setScalar(scale);
  scene.add(rose);

  const roseColors = [
    color,
    "#e9a8c1",
    "#f4c9d8"
  ];

  for (let layer = 0; layer < 3; layer++) {
    const n = layer === 0 ? 8 : 6;

    for (let i = 0; i < n; i++) {
      const angle =
        (i / n) * Math.PI * 2 +
        layer * 0.28;

      const petal = new THREE.Mesh(
        petalGeometry,
        standard(roseColors[layer], 0.48)
      );

      petal.rotation.z = -angle;

      petal.scale.set(
        0.22 - layer * 0.035,
        0.42 - layer * 0.07,
        0.55
      );

      petal.position.set(
        Math.cos(angle) * (0.08 + layer * 0.025),
        Math.sin(angle) * (0.08 + layer * 0.025),
        layer * 0.055
      );

      rose.add(petal);
    }
  }

  const heart = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 16, 14),
    standard("#a94f70", 0.55)
  );

  heart.position.z = 0.13;
  rose.add(heart);
}

for (let i = 0; i < 18; i++) {
  const side = i % 2 ? 1 : -1;

  makeRose(
    side * rand(2.8, 3.65),
    rand(0.7, 5.1),
    -5 + rand(-0.22, 0.22),
    pick([
      "#b95f83",
      "#d77e9f",
      "#e8a6bd",
      "#c477a2"
    ]),
    rand(0.72, 1.12)
  );
}

// HANGING WISTERIA

function makeWisteriaFlower(x, y, z, color, scale = 1) {
  const group = new THREE.Group();

  group.position.set(x, y, z);
  group.scale.setScalar(scale);
  scene.add(group);

  const center = new THREE.Mesh(
    new THREE.SphereGeometry(0.035, 10, 8),
    standard("#f4d8df", 0.6)
  );

  group.add(center);

  for (let i = 0; i < 5; i++) {
    const petal = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 12, 10),
      standard(color, 0.55)
    );

    const a = (i / 5) * Math.PI * 2;

    petal.position.set(
      Math.cos(a) * 0.075,
      Math.sin(a) * 0.075,
      0.01
    );

    petal.scale.set(1, 0.78, 0.42);
    group.add(petal);
  }
}

for (let c = 0; c < 11; c++) {
  const x = rand(-2.7, 2.7);
  const baseY = 5.45 + rand(-0.1, 0.25);
  const z = -5 + rand(-0.25, 0.25);
  const length = rand(1.0, 2.2);

  const vineCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(x, baseY, z),
    new THREE.Vector3(
      x + rand(-0.12, 0.12),
      baseY - length * 0.45,
      z
    ),
    new THREE.Vector3(
      x + rand(-0.18, 0.18),
      baseY - length,
      z + 0.02
    )
  ]);

  const vine = new THREE.Mesh(
    new THREE.TubeGeometry(vineCurve, 16, 0.018, 5, false),
    stemMaterial
  );

  scene.add(vine);

  for (let j = 0; j < 13; j++) {
    const t = j / 13;

    makeWisteriaFlower(
      x + rand(-0.25, 0.25) * (0.3 + t),
      baseY - t * length + rand(-0.12, 0.12),
      z + rand(-0.12, 0.12),
      pick([
        "#b69bdc",
        "#cbb0e8",
        "#e0c5ec",
        "#d5b8e7"
      ]),
      rand(0.65, 0.95)
    );
  }
}

// DRIFTING PETALS

const driftingPetals = [];

const driftingPetalMaterials = [
  standard("#f3bfd2", 0.55, {
    transparent: true,
    opacity: 0.78,
    depthWrite: false
  }),
  standard("#e6c9ef", 0.55, {
    transparent: true,
    opacity: 0.72,
    depthWrite: false
  }),
  standard("#fff0df", 0.55, {
    transparent: true,
    opacity: 0.72,
    depthWrite: false
  })
];

for (let i = 0; i < 30; i++) {
  const petal = new THREE.Mesh(
    petalGeometry,
    driftingPetalMaterials[i % 3]
  );

  petal.position.set(
    rand(-13, 13),
    rand(0.5, 8),
    rand(-20, 9)
  );

  petal.scale.set(0.12, 0.28, 0.12);
  scene.add(petal);

  driftingPetals.push({
    mesh: petal,
    speed: rand(0.18, 0.42),
    sway: rand(0, Math.PI * 2)
  });
}

// FIREFLIES

const fireflies = [];

for (let i = 0; i < 34; i++) {
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(0.035, 10, 8),
    new THREE.MeshBasicMaterial({
      color: "#ffe5a6",
      transparent: true,
      opacity: 0.85,
      depthWrite: false
    })
  );

  glow.position.set(
    rand(-12, 12),
    rand(0.5, 6),
    rand(-18, 8)
  );

  scene.add(glow);

  const haloSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      color: "#ffd990",
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );

  haloSprite.scale.set(0.48, 0.48, 1);
  glow.add(haloSprite);

  fireflies.push({
    mesh: glow,
    base: glow.position.clone(),
    phase: rand(0, Math.PI * 2),
    speed: rand(0.45, 1.1)
  });
}

// Atmospheric square particles removed completely.

// GARDEN ENTRANCE

let gardenEntered = false;
let entranceProgress = 0;

window.addEventListener("bloom:enter-garden", () => {
  gardenEntered = true;
});

// ANIMATION

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.04);
  const elapsed = clock.elapsedTime;

  // Camera slowly enters the garden

  if (gardenEntered && entranceProgress < 1) {
    entranceProgress = Math.min(
      1,
      entranceProgress + delta * 0.42
    );

    const t =
      entranceProgress *
      entranceProgress *
      (3 - 2 * entranceProgress);

    camera.position.z = THREE.MathUtils.lerp(
      18,
      11.5,
      t
    );

    camera.position.y = THREE.MathUtils.lerp(
      5.1,
      4.25,
      t
    );

    camera.lookAt(0, 3.0, -6);
  }

  // Flowers grow and sway

  if (gardenEntered) {
    for (const flower of growingFlowers) {
      flower.progress += delta * flower.speed * 2.2;

      const p = THREE.MathUtils.clamp(
        (flower.progress - flower.delay) / 1.55,
        0,
        1
      );

      const grow = p * p * (3 - 2 * p);

      flower.stem.scale.y = Math.max(0.001, grow);

      flower.stem.position.y =
        flower.height * grow / 2;

      const leafGrow = THREE.MathUtils.clamp(
        (p - 0.18) * 2.4,
        0,
        1
      );

      flower.leaves.forEach((leaf, index) => {
        leaf.scale.set(
          0.001 + leafGrow * 0.38,
          0.001 + leafGrow * 0.58,
          0.001 + leafGrow * 0.35
        );

        leaf.rotation.z =
          (index === 0 ? -1.12 : 1.12) +
          Math.sin(elapsed * 0.65 + flower.sway) * 0.035;
      });

      const bloom = THREE.MathUtils.clamp(
        (p - 0.34) * 2.0,
        0,
        1
      );

      const bloomEase =
        bloom * bloom * (3 - 2 * bloom);

      flower.head.scale.setScalar(
        Math.max(0.001, bloomEase)
      );

      flower.petals.forEach((petal) => {
        const target = petal.userData.targetScale;

        const open = THREE.MathUtils.clamp(
          bloomEase * 1.15,
          0,
          1
        );

        petal.scale.set(
          target.x * open,
          target.y * open,
          target.z * open
        );
      });

      flower.centre.scale.setScalar(
        Math.max(0.001, bloomEase)
      );

      flower.root.rotation.z =
        Math.sin(elapsed * 0.55 + flower.sway) * 0.018;

      flower.head.rotation.z =
        Math.sin(elapsed * 0.65 + flower.sway) * 0.025;
    }
  }

  // Drifting petals

  driftingPetals.forEach((p) => {
    p.mesh.position.y -= delta * p.speed;

    p.mesh.position.x +=
      Math.sin(elapsed * 0.7 + p.sway) * delta * 0.22;

    p.mesh.rotation.x += delta * 0.35;
    p.mesh.rotation.y += delta * 0.55;
    p.mesh.rotation.z += delta * 0.2;

    if (p.mesh.position.y < -0.1) {
      p.mesh.position.set(
        rand(-13, 13),
        rand(7, 10),
        rand(-20, 9)
      );
    }
  });

  // Firefly movement

  fireflies.forEach((fly) => {
    fly.mesh.position.y =
      fly.base.y +
      Math.sin(elapsed * fly.speed + fly.phase) * 0.34;

    fly.mesh.position.x =
      fly.base.x +
      Math.sin(elapsed * 0.32 + fly.phase) * 0.3;

    const pulse =
      0.55 +
      (Math.sin(elapsed * 2.2 + fly.phase) + 1) * 0.2;

    fly.mesh.material.opacity = pulse;
    fly.mesh.children[0].material.opacity = pulse * 0.24;
  });

  // Gentle environmental movement

  stars.rotation.y = elapsed * 0.002;

  amberLight.intensity =
    2.45 + Math.sin(elapsed * 0.8) * 0.2;

  roseLight.intensity =
    1.35 + Math.sin(elapsed * 0.55 + 1) * 0.16;

  renderer.render(scene, camera);
}

animate();

// RESPONSIVE RESIZE

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, 1.25)
  );
});

console.log("BLOOM enchanted garden ready.");