import { shoreline } from "./location";
import { scanned } from "./scans";
import { Water } from "three/addons/objects/Water.js";
import * as T from "three";
import { surface } from "./finishes";

// Transverse sections narrow and rise at the stem.
function hull(width, length) {
  const points = [],
    indices = [];
  const stations = [
    [-1, 0.014, 0.52],
    [-0.91, 0.44, 0.3],
    [-0.76, 0.8, 0.14],
    [-0.58, 0.97, 0.03],
    [-0.38, 1, 0],
    [0.82, 1, 0],
    [1, 0.94, 0],
  ];
  for (const [z, w, lift] of stations) {
    const start = points.length / 3;
    for (const [u, h] of [
      [-1, 1],
      [-0.94, 0.28],
      [-0.69, -0.48],
      [0, -0.86],
      [0.69, -0.48],
      [0.94, 0.28],
      [1, 1],
    ])
      points.push(u * w * width, h + lift, z * length);
    if (start)
      for (let i = 0; i < 7; i++) {
        const a = start + i,
          b = start + ((i + 1) % 7);
        indices.push(a, b, a - 7, b, b - 7, a - 7);
      }
  }
  for (const o of [0, 42])
    for (let i = 1; i < 6; i++) indices.push(o, o + i, o + i + 1);
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

export function harbour(scene, source, model, refresh) {
  const group = new T.Group(),
    yard = new T.Group();
  const cutaway = new T.Group();
  scene.add(group, yard, cutaway);
  const textures = [];
  const wood = scanned("teak_veneer", refresh, textures);
  const paint = surface("paint"),
    steel = surface("steel"),
    rubber = surface("vinyl"),
    stone = scanned("concrete_floor_02", refresh, textures),
    tread = surface("floor");
  const glass = new T.MeshStandardMaterial({
    roughness: 0.076,
    metalness: 0.34,
    envMapIntensity: 1.65,
  });
  const cube = new T.BoxGeometry(),
    rod = new T.CylinderGeometry(0.5, 0.5, 1, 16),
    ring = new T.TorusGeometry(0.32, 0.099, 12, 48);
  const ridge = new T.TorusGeometry(0.32, 0.009, 6, 44);
  const batches = new Map(),
    up = new T.Vector3(0, 1, 0);
  let parent = group;
  function put(g, m, color, x, y, z, w = 1, h = 1, d = 1, rotation) {
    const key = [parent.id, g.id, m.id].join("/");
    if (!batches.has(key)) batches.set(key, { g, m, parent, items: [] });
    const obj = new T.Object3D();
    obj.position.set(x, y, z);
    obj.scale.set(w, h, d);
    if (rotation?.isQuaternion) obj.quaternion.copy(rotation);
    else if (rotation) obj.rotation.set(...rotation);
    obj.updateMatrix();
    batches.get(key).items.push([obj.matrix, new T.Color(color)]);
  }
  const box = (...args) => put(cube, ...args);
  function line(a, b, r = 0.036, m = steel, c = "#c6d1d5") {
    const delta = new T.Vector3(...b).sub(new T.Vector3(...a));
    put(
      rod,
      m,
      c,
      ...a.map((v, i) => (v + b[i]) / 2),
      r,
      delta.length(),
      r,
      new T.Quaternion().setFromUnitVectors(up, delta.normalize()),
    );
  }
  const white = "#f2f0e7",
    black = "#20262b",
    orange = "#f15a21";
  const launch = model.section === 2,
    beam = launch ? 1.89 : 2.86,
    L = launch ? 6.5 : 7.5;
  const accent = launch ? "#873b26" : "#007f89";
  const original = model.section ? null : source.clone(true);
  if (!model.section) group.add(original);
  else {
    const windows = new T.MeshPhysicalMaterial({
      transparent: true,
      opacity: launch ? 0.46 : 0.56,
      roughness: 0.074,
      metalness: 0.18,
      clearcoat: 1,
      clearcoatRoughness: 0.045,
      envMapIntensity: 1.8,
      depthWrite: false,
    });
    const shell = surface("paint");
    shell.side = T.DoubleSide;
    const skin = hull(launch ? beam : 0.76, L + 1);
    for (const x of launch ? [0] : [-2.08, 2.08])
      put(skin, shell, launch ? "#112e45" : accent, x, 0, 0);
    box(paint, white, 0, 1, 0.8, 2 * beam, 0.27, 2 * L - 0.58);
    box(paint, accent, 0, 1.45, 0.15, beam * 1.83, 0.72, 2 * L - 2);
    box(paint, white, 0, 3.34, 0.1, beam * 1.94, 0.18, 2 * L - 1.55);
    for (const k of [-1, 1]) {
      const x = k * beam * 0.91;
      if (!launch) {
        for (let i = 0; i < 10; i++) {
          const z = ((i - 4.5) * (L - 1)) / 5 + 0.15;
          box(windows, "#17384c", x, 2.5, z, 0.027, 1.46, (L - 1) / 5 - 0.03);
          for (const y of [1.82, 3.21])
            box(rubber, black, x, y, z, 0.06, 0.046, (L - 1) / 5);
          box(steel, "#849296", x, 2.94, z, 0.05, 0.028, (L - 1) / 5);
        }
        for (let i = 0; i < 4; i++)
          box(
            paint,
            white,
            k * 1.693,
            4.18,
            -3.81 + i * 0.97,
            0.08,
            0.68,
            0.068,
          );
      }
      for (let i = -5; i <= 5; i++)
        line(
          [x, 1.71, (i * (L - 1)) / 5 + 0.15],
          [x, 3.37, (i * (L - 1)) / 5 + 0.28],
          0.095,
          paint,
          launch ? "#b67d4d" : white,
        );
      for (const y of [1.23, 1.68, 3.29])
        box(paint, white, x, y, 0.15, 0.09, 0.065, 2 * L - 2);
      for (let i = 0; i < 12; i++) {
        const z = -L + 1.22 + (i * (2 * L - 2)) / 12;
        line([k * (beam - 0.05), 1.08, z], [k * (beam - 0.05), 1.96, z]);
      }
      for (const y of [1.54, 1.96])
        line(
          [k * (beam - 0.05), y, -L + 1.22],
          [k * (beam - 0.05), y, L - 0.4],
        );
    }
    box(
      windows,
      "#18313c",
      0,
      2.49,
      -L + 1.23,
      beam * 1.81,
      1.51,
      0.12,
      [-0.28, 0, 0],
    );
    for (let j = -2; j <= 2; j++)
      box(
        paint,
        white,
        j * beam * 0.45,
        2.49,
        -L + 1.15,
        0.082,
        1.55,
        0.13,
        [-0.28, 0, 0],
      );
    box(paint, white, 0, 2.52, L - 0.86, 1.24, 1.51, 0.1);
    box(glass, "#17304e", 0, 2.62, L - 0.925, 0.83, 0.79, 0.036);
    box(rubber, black, 0, 1.93, -L + 1.69, 2.92, 0.41, 0.76, [-0.15, 0, 0]);
    for (const k of [-1, 1]) {
      box(
        glass,
        "#313946",
        k * 0.43,
        2.2,
        -L + 1.59,
        0.46,
        0.28,
        0.08,
        [-0.34, 0, 0],
      );
    }
    {
      for (const { x, z } of model.seats) {
        box(
          paint,
          "#1b465f",
          x,
          1.89,
          z + 0.23,
          0.54,
          0.74,
          0.14,
          [0.11, 0, 0],
        );
        box(paint, white, x, 2.195, z + 0.27, 0.49, 0.136, 0.16);
        box(paint, "#1f506b", x, 1.58, z, 0.54, 0.14, 0.52);
      }
    }
    for (const k of [-1, 1]) {
      const x = k * beam * 0.53;
      line(
        [x, 1.96, -L + 1.26],
        [x - 0.32, 2.65, -L + 1.05],
        0.028,
        rubber,
        black,
      );
      line(
        [x - 0.42, 2.45, -L + 1.11],
        [x - 0.13, 2.96, -L + 0.96],
        0.036,
        rubber,
        black,
      );
      for (const y of [1.23, 1.41, 1.59])
        box(paint, white, k * beam * 0.915, y, 0.15, 0.027, 0.026, 2 * L - 2);
    }
    if (!launch) {
      box(paint, white, 0, 3.96, -2.35, 3.3, 1.12, 3);
      box(glass, "#122936", 0, 4.18, -2.35, 3.38, 0.66, 3.08);
      for (let j = -2; j <= 2; j++)
        box(paint, white, j * 0.81, 4.18, -3.9, 0.062, 0.71, 0.063);
      box(paint, accent, 0, 4.6, -2.35, 3.62, 0.16, 3.24);
    }
  }
  if (model.section) {
    const deckWidth = launch ? 2.72 : 4.44;
    box(paint, white, 0, 1.132, -L + 0.27, deckWidth, 0.18, 1.85);
    box(tread, "#81898c", 0, 1.226, -L + 0.27, deckWidth - 0.15, 0.015, 1.67);
    for (const k of [-1, 1]) {
      const x = k * (deckWidth / 2 - 0.07);
      for (const dz of [-0.57, 0.22, 1]) {
        line([x, 1.2, -L + dz], [x, 2.04, -L + dz], 0.05);
        put(rod, steel, "#aeb2b7", x, 1.235, -L + dz, 0.131, 0.034, 0.131);
      }
      for (const y of [1.63, 2.04]) {
        line([x, y, -L - 0.57], [x, y, -L + 1], 0.043);
        line([x, y, -L - 0.57], [0, y, -L - 0.57], 0.043);
      }
      put(rod, steel, "#a3afb4", k * 0.65, 1.4, -L + 0.18, 0.184, 0.38, 0.184);
      line(
        [k * 0.65 - 0.17, 1.56, -L + 0.18],
        [k * 0.65 + 0.17, 1.56, -L + 0.18],
        0.079,
      );
      for (const z of [-4.7, -2.5, 0, 2.5, 4.7]) {
        const edge = k * (beam + 0.015);
        box(rubber, "#25272b", edge, 1.005, z, 0.076, 0.097, 2.47);
        line(
          [edge + k * 0.032, 1.011, z - 1.21],
          [edge + k * 0.032, 1.011, z + 1.21],
          0.026,
        );
      }
    }
    for (const k of [-1, 1])
      for (let i = -3; i <= 4; i++) {
        const x = k * (beam - (launch ? 0.075 : 0.03));
        put(rod, steel, "#c9bda4", x, 0.49, i, 0.29, 0.04, 0.29, [
          0,
          0,
          Math.PI / 2,
        ]);
        put(rod, glass, "#122a34", x + k * 0.024, 0.49, i, 0.22, 0.05, 0.22, [
          0,
          0,
          Math.PI / 2,
        ]);
      }
  }
  const mast = model.section ? (launch ? 3.42 : 4.68) : 5.52,
    mz = model.section ? -2 : -4;
  line([0, mast, mz], [0, mast + 2.22, mz], 0.085);
  for (const k of [-1, 1]) {
    line([0, mast + 1.85, mz], [k * 1.44, mast, mz + 1.36], 0.019);
    line([0, mast + 1, mz], [k * 0.91, mast + 1, mz], 0.065);
    put(
      rod,
      paint,
      k > 0 ? "#009f65" : "#ba221a",
      k * 0.86,
      mast + 1.1,
      mz,
      0.145,
      0.2,
      0.145,
    );
    for (const z of [-4, -1, 2, 5]) {
      const x = k * (beam + 0.07);
      put(ring, rubber, "#15191b", x, 0.73, z, 1, 1, 1, [0, Math.PI / 2, 0]);
      for (const scale of [0.84, 1, 1.16])
        put(
          ridge,
          rubber,
          "#343638",
          x + k * (scale === 1 ? 0.095 : 0.078),
          0.73,
          z,
          scale,
          scale,
          1,
          [0, Math.PI / 2, 0],
        );
      for (let i = 0; i < 46; i++) {
        const a = (i * Math.PI) / 23;
        box(
          rubber,
          "#272b2d",
          x,
          0.73 + 0.412 * Math.cos(a),
          z + 0.412 * Math.sin(a),
          0.086,
          0.014,
          0.032,
          [a, 0.36, 0],
        );
      }
      for (const dz of [-0.11, 0.11])
        line(
          [x, 0.93, z + dz],
          [x - k * 0.18, 1.72, z + dz * 2],
          0.031,
          rubber,
          "#b49368",
        );
    }
    for (const z of [-3, 3]) {
      const x = k * (beam + 0.02),
        y = model.section ? 1.96 : 2.35;
      put(ring, paint, orange, x, y, z, 0.82, 0.82, 0.82, [0, Math.PI / 2, 0]);
      for (const sign of [-1, 1]) {
        box(paint, white, x, y + 0.26 * sign, z, 0.17, 0.17, 0.105);
        box(paint, white, x, y, z + 0.26 * sign, 0.17, 0.105, 0.17);
      }
    }
  }
  // Fairleads, bow rails and lines under their own weight at the berth.
  if (model.section) {
    const plate = document.createElement("canvas");
    plate.width = 1024;
    plate.height = 128;
    const ctx = plate.getContext("2d");
    ctx.fillStyle = "#152e41";
    ctx.fillRect(0, 0, 1024, 128);
    ctx.fillStyle = "#fff7e4";
    ctx.textAlign = "center";
    ctx.font = "bold 79px Arial";
    ctx.fillText(model.service.title.toUpperCase(), 512, 93);
    const lettering = new T.CanvasTexture(plate);
    lettering.colorSpace = T.SRGBColorSpace;
    lettering.anisotropy = 8;
    textures.push(lettering);
    const enamel = new T.MeshStandardMaterial({
      map: lettering,
      roughness: 0.32,
    });
    const y = 1.44;
    const z = -L + 1.136;
    box(enamel, white, 0, y, z, 2.37, 0.296, 0.034, [0, Math.PI, 0]);
  }
  const rope = surface("fabric");
  const ropeColor = "#c1a780";
  const railZ = model.section ? -L + 1.14 : -8.03;
  if (!model.section) {
    for (const k of [-1, 1]) {
      const bow = (i) => [
        k * (2.45 - 2.27 * Math.pow(i / 8, 1.43)),
        1.01,
        -8.05 - i * 0.554,
      ];
      for (let i = 0; i < 8; i++) {
        const [x, y, z] = bow(i);
        line([x, y, z], [x, y + 0.81, z], 0.041);
        for (const h of [0.38, 0.81]) {
          const [u, v, w] = bow(i + 1);
          line([x, y + h, z], [u, v + h, w], 0.038);
        }
      }
    }
  }
  for (const k of [-1, 1]) {
    const z = k < 0 ? railZ : 5.15;
    const x = -beam + 0.11;
    put(rod, steel, "#aab0b3", x, 1.15, z, 0.134, 0.41, 0.134);
    line([x, 1.32, z - 0.21], [x, 1.32, z + 0.21], 0.079);
    const end = k < 0 ? (model.section ? -9 : -12) : 9;
    const point = (t) => [
      x - 1.26 * t,
      1.28 - 0.32 * t - 0.64 * t * (1 - t),
      z + (end - z) * t,
    ];
    for (let i = 0; i < 16; i++)
      line(point(i / 16), point((i + 1) / 16), 0.042, rope, ropeColor);
  }
  const lamps = new T.MeshBasicMaterial();
  const warm = new T.Color(0xffba67).multiplyScalar(3.5);
  const ice = new T.Color(0x85dfff).multiplyScalar(2.8);
  for (const k of [-1, 1]) {
    const height = model.section ? 3.22 : 2.93;
    const side = k * (model.section ? beam * 0.93 : 2.572);
    const start = model.section ? -L + 1.06 : -4.11;
    const end = model.section ? L - 0.89 : 6.14;
    box(
      lamps,
      warm,
      side,
      height,
      (start + end) * 0.5,
      0.066,
      0.035,
      end - start,
    );
    for (let j = 0; j < 9; j++) {
      const z = start + ((j + 0.5) * (end - start)) / 9;
      box(lamps, ice, k * (beam + 0.009), 0.91, z, 0.042, 0.045, 0.22);
    }
    if (!model.section)
      box(lamps, warm, k * 2.47, 4.34, 0.41, 0.054, 0.036, 16.15);
  }
  for (const z of [-3, 3]) {
    const light = new T.PointLight(0xffb564, 7.5, 5);
    light.position.set(0, 2.82, z);
    group.add(light);
  }
  parent = yard;
  // Periodic wave slopes allow a seamless reflection across the harbour.
  const size = 256;
  const pixels = new Uint8ClampedArray(size * size * 4);
  const heights = new Float32Array(size * size);
  // Periodic value noise across four wavelengths, elongated across the wind.
  let seed = 72831;
  for (const n of [8, 16, 32, 64]) {
    const lattice = Float32Array.from(
      { length: n * n * 2 },
      () =>
        (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296 -
        0.5,
    );
    const sample = (x, y) => lattice[(x % n) + (y % (2 * n)) * n];
    const smooth = (x) => x * x * (3 - 2 * x);
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        const u = (x * n) / size,
          v = (y * 2 * n) / size;
        const i = Math.floor(u),
          j = Math.floor(v);
        const a = smooth(u - i),
          b = smooth(v - j);
        const row = (k) => sample(i, k) * (1 - a) + sample(i + 1, k) * a;
        heights[x + y * size] += (row(j) * (1 - b) + row(j + 1) * b) / n;
      }
  }
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const p = x + y * size;
      const dx = heights[((x + 1) % size) + y * size] - heights[p];
      const dy = heights[x + ((y + 1) % size) * size] - heights[p];
      pixels.set([128 + dx * 3100, 128 + dy * 2600, 254, 255], 4 * p);
    }
  const normals = new T.DataTexture(new Uint8Array(pixels.buffer), size, size);
  normals.wrapS = normals.wrapT = T.RepeatWrapping;
  normals.magFilter = T.LinearFilter;
  normals.minFilter = T.LinearMipmapLinearFilter;
  normals.generateMipmaps = true;
  normals.needsUpdate = true;
  const sea = new Water(new T.PlaneGeometry(420, 420), {
    textureWidth: 768,
    textureHeight: 768,
    waterNormals: normals,
    waterColor: 0x083044,
    sunColor: 0x597da4,
    sunDirection: new T.Vector3(0.81, 0.48, 0.37).normalize(),
    distortionScale: 1.96,
  });
  sea.material.uniforms.size.value = 8.5;
  sea.rotation.x = -Math.PI / 2;
  sea.position.y = -0.26;
  sea.receiveShadow = true;
  yard.add(sea);
  // Floating pontoon with tyre fenders, safety nosing and mooring cleats.
  const edge = -beam - 0.72;
  for (let j = -5; j <= 5; j++) {
    const z = j * 3;
    box(lamps, ice, edge, 0.57, z, 0.043, 0.035, 2.91);
    box(lamps, warm, edge - 3.26, 1.807, z, 0.081, 0.061, 0.08);
    if (j % 2 === 0) {
      const light = new T.PointLight(0xffa85d, 6, 5.8);
      light.position.set(edge - 2.84, 1.93, z);
      yard.add(light);
    }
    box(stone, "#958d82", edge - 1.7, 0.16, z, 3.4, 1.13, 2.98);
    box(tread, "#e3ab43", edge - 0.13, 0.736, z, 0.19, 0.023, 2.97);
    for (let i = -4; i <= 4; i++)
      box(
        wood,
        i % 2 ? "#a17f63" : "#ad8a66",
        edge - 1.7,
        0.75,
        z + i * 0.33,
        2.98,
        0.061,
        0.316,
      );
    for (const dx of [-2.95, -0.48])
      for (let i = -4; i <= 4; i++)
        put(
          rod,
          steel,
          "#635948",
          edge + dx,
          0.782,
          z + i * 0.33,
          0.029,
          0.004,
          0.029,
        );
    put(ring, rubber, black, edge + 0.04, 0.25, z, 1, 1, 1, [
      0,
      Math.PI / 2,
      0,
    ]);
    line([edge - 0.43, 0.76, z], [edge - 0.43, 1.07, z], 0.17);
    line([edge - 0.43, 1.06, z - 0.24], [edge - 0.43, 1.06, z + 0.24], 0.105);
    for (const y of [1.29, 1.79])
      line([edge - 3.26, y, z - 1.5], [edge - 3.26, y, z + 1.5], 0.055);
    line([edge - 3.26, 0.76, z], [edge - 3.26, 1.79, z], 0.065);
  }
  // Piers and moored launches sit across the fairway, below the skyline.
  const tender = hull(1.23, 3.26);
  const gel = surface("paint");
  gel.side = T.DoubleSide;
  for (const side of [-1, 1]) {
    const x = side * 26;
    box(wood, "#73543d", x, 0.26, 12, 2.3, 1, 46);
    box(lamps, ice, x - side * 1.15, 0.68, 12, 0.06, 0.044, 46);
    for (let j = -1; j <= 5; j++) {
      const z = j * 6;
      put(rod, steel, "#333e4a", x, 0.97, z, 0.22, 3.6, 0.22);
      put(rod, lamps, warm, x, 2.87, z, 0.26, 0.32, 0.26);
      for (const k of [-1, 1]) {
        if ((j + 2 * side + k) % 5 === 0) continue;
        const dx = x + k * 4.8;
        put(
          tender,
          gel,
          ["#e1ddcf", "#293f56", "#4a8791"][(j + 4 + k) % 3],
          dx,
          -0.35,
          z,
          1,
          1,
          1,
          [0, (-k * Math.PI) / 2, 0],
        );
        for (const sign of [-1, 1]) {
          for (let i = -2; i <= 2; i++)
            line(
              [dx + i, 0.58, z + sign * 1.12],
              [dx + i, 1.17, z + sign * 1.12],
              0.023,
            );
          line(
            [dx - 2, 1.17, z + sign * 1.12],
            [dx + 2, 1.17, z + sign * 1.12],
            0.035,
          );
          line([dx, 3.5 + (j % 3), z], [dx + sign * 2.06, 0.64, z], 0.021);
          for (let i = -1; i <= 1; i++)
            box(
              paint,
              white,
              dx + i * 0.81,
              1.04,
              z + sign * 1.06,
              0.036,
              0.68,
              0.047,
            );
        }
        box(glass, "#122738", dx, 1.04, z, 3.17, 0.76, 2.11);
        box(lamps, j % 2 ? ice : warm, dx, 1.34, z, 3.21, 0.088, 2.14);
        box(paint, white, dx, 1.48, z, 3.32, 0.17, 2.26);
        line([dx, 1.56, z], [dx, 4 + (j % 3), z], 0.048);
      }
    }
  }
  shoreline(yard, refresh, textures);
  // Channel markers set back from the pontoons.
  for (let i = -5; i <= 5; i++) {
    const x = i * 7.63,
      z = 38 + Math.sin(i * 2.71) * 3;
    put(rod, rubber, "#302e32", x, -0.12, z, 0.65, 0.5, 0.65);
    put(
      rod,
      paint,
      i % 2 ? "#ac382c" : "#19896f",
      x,
      0.48,
      z,
      0.26,
      1.26,
      0.26,
    );
    put(
      rod,
      lamps,
      i % 2 ? "#ff3822" : "#3dffbd",
      x,
      1.18,
      z,
      0.18,
      0.18,
      0.18,
    );
  }
  for (let i = 0; i < 6; i++) {
    const x = i % 2 ? 32 + i * 4 : -33 - i * 4,
      z = 15 + i * 2;
    const skin = hull(1.46, 5.6),
      m = surface("paint");
    m.side = T.DoubleSide;
    put(skin, m, [white, "#115177", orange][i % 3], x, -0.37, z);
    box(paint, white, x, 1, z, 2.42, 0.92, 5.6);
    box(glass, "#234456", x, 1.34, z, 2.47, 0.58, 5.64);
    box(paint, white, x, 1.69, z, 2.65, 0.12, 5.91);
    line([x, 1.71, z], [x, 9, z], 0.088);
    for (const s of [-1, 1]) line([x, 8.7, z], [x, 0.64, z + s * 4.77], 0.027);
  }
  for (const { g, m, parent, items } of batches.values()) {
    const mesh = new T.InstancedMesh(g, m, items.length);
    items.forEach(([matrix, c], i) => {
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, c);
    });
    mesh.castShadow = !m.transparent;
    mesh.receiveShadow = true;
    parent.add(mesh);
  }
  // Retain the lower hull and deck fittings when the cabin roof is removed.
  // Clip cloned materials only, so returning to the exterior restores every deck.
  cutaway.position.y = -1.04;
  const deckPlane = new T.Plane(new T.Vector3(0, -1, 0), -0.007);
  const limits = model.section ? [L - 0.94, L - 0.75] : [8.28, 8.83];
  const planes = [
    deckPlane,
    new T.Plane(new T.Vector3(0, 0, -1), -limits[0]),
    new T.Plane(new T.Vector3(0, 0, 1), -limits[1]),
  ];
  // Close the horizontal section under the cabin and keep the bow intact.
  const sole = new T.Mesh(
    new T.BoxGeometry(2 * beam - 0.09, 0.094, limits[0] + limits[1] + 0.16),
    tread,
  );
  sole.position.set(0, 0.983, (limits[1] - limits[0]) * 0.5);
  sole.receiveShadow = true;
  cutaway.add(sole);
  const clipped = new Map();
  const copy = group.clone();
  copy.children
    .filter((child) => child.isLight)
    .forEach((child) => copy.remove(child));
  copy.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const src = mesh.material;
    if (!clipped.has(src)) {
      const m = src.clone();
      m.clippingPlanes = planes;
      m.clipIntersection = true;
      m.clipShadows = true;
      clipped.set(src, m);
    }
    mesh.material = clipped.get(src);
  });
  cutaway.add(copy);
  return {
    update(seconds) {
      sea.material.uniforms.time.value = seconds * 0.21;
      group.position.y = Math.sin(seconds * 1.21) * 0.026;
      group.rotation.z = Math.sin(seconds * 0.91) * 0.0046;
    },
    cutaway,
    group,
    yard,
    dispose() {
      cutaway.removeFromParent();
      sole.geometry.dispose();
      copy.traverse((o) => {
        if (o.isInstancedMesh) o.dispose();
      });
      clipped.forEach((m) => m.dispose());
      if (original) group.remove(original);
      const resources = new Set([normals, ...textures]);
      for (const root of [group, yard]) {
        root.removeFromParent();
        for (const mesh of root.children) {
          if (!mesh.isMesh) continue;
          if (mesh.isInstancedMesh || mesh === sea) resources.add(mesh);
          resources.add(mesh.geometry);
          resources.add(mesh.material);
        }
      }
      resources.forEach((r) => r.dispose());
    },
  };
}
