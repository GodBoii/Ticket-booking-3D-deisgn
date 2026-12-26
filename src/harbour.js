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

export function harbour(scene, source, model) {
  const group = new T.Group(),
    yard = new T.Group();
  scene.add(group, yard);
  const paint = surface("paint"),
    steel = surface("steel"),
    rubber = surface("carpet"),
    stone = surface("stone"),
    tread = surface("floor");
  const glass = new T.MeshStandardMaterial({ roughness: 0.1, metalness: 0.5 });
  const cube = new T.BoxGeometry(),
    rod = new T.CylinderGeometry(0.5, 0.5, 1, 16),
    ring = new T.TorusGeometry(0.32, 0.099, 12, 48);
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
      if (!launch) box(glass, "#153141", x, 2.5, 0.15, 0.07, 1.46, 2 * L - 2);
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
      glass,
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
    if (launch) {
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
    for (let k = -1; k <= 1; k++) {
      line([k * 0.56, 1.01, -L - 0.39], [k * 0.56, 1.92, -L - 0.39]);
      line([k * 0.56, 1.92, -L - 0.39], [k * 0.56, 1.92, -L + 0.98]);
    }
    line([-0.56, 1.92, -L - 0.39], [0.56, 1.92, -L - 0.39]);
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
  parent = yard;
  // Periodic wave slopes allow a seamless reflection across the harbour.
  const pixels = new Uint8Array(256 * 256 * 4);
  for (let j = 0; j < 256; j++)
    for (let i = 0; i < 256; i++) {
      const u = (i * Math.PI) / 128,
        v = (j * Math.PI) / 128;
      let dx = 0,
        dz = 0;
      for (let f = 1; f <= 21; f++) {
        const wave = Math.sin(
          u * (1 + (f % 7)) +
            v * (2 * f + 1) +
            Math.sin(u * 4 + v * 3) * 2 +
            f * f,
        );
        dx += wave * Math.cos(f) * 5;
        dz += wave * 8;
      }
      pixels.set([128 + dx, 128 + dz, 248, 255], 4 * (i + j * 256));
    }
  const normals = new T.DataTexture(pixels, 256, 256);
  normals.wrapS = normals.wrapT = T.RepeatWrapping;
  normals.magFilter = T.LinearFilter;
  normals.minFilter = T.LinearMipmapLinearFilter;
  normals.generateMipmaps = true;
  normals.needsUpdate = true;
  const sea = new Water(new T.PlaneGeometry(420, 420), {
    textureWidth: 768,
    textureHeight: 768,
    waterNormals: normals,
    waterColor: 0x12676e,
    sunDirection: new T.Vector3(-0.6, 0.55, 0.57).normalize(),
    distortionScale: 2.4,
  });
  sea.material.uniforms.size.value = 12;
  sea.rotation.x = -Math.PI / 2;
  sea.position.y = -0.26;
  yard.add(sea);
  // Floating pontoon with tyre fenders, safety nosing and mooring cleats.
  const edge = -beam - 0.72;
  for (let j = -5; j <= 5; j++) {
    const z = j * 3;
    box(stone, "#958d82", edge - 1.7, 0.16, z, 3.4, 1.13, 2.98);
    box(tread, "#e3ab43", edge - 0.13, 0.736, z, 0.19, 0.023, 2.97);
    for (let i = -4; i <= 4; i++)
      box(
        paint,
        i % 2 ? "#946846" : "#a87f59",
        edge - 1.7,
        0.75,
        z + i * 0.33,
        2.98,
        0.061,
        0.316,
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
  for (let i = 0; i < 6; i++) {
    const x = i % 2 ? 19 + i * 4 : -17 - i * 4,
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
  const foliage = new T.IcosahedronGeometry(1, 1);
  for (const x of [-42, 35, 54]) {
    line([x, 0, 57], [x, 21, 57], 0.88, paint, "#ad6230");
    line([x - 12, 17, 57], [x + 5, 17, 57], 0.49, paint, "#e69f3e");
    for (const dx of [-12, -6, 5]) line([x, 21, 57], [x + dx, 17, 57], 0.09);
    line([x - 9, 17, 57], [x - 9, 10, 57], 0.074);
    box(paint, white, x, 16, 57, 2, 2.2, 2);
  }
  for (let i = -22; i <= 22; i++) {
    const h = 3 + 12 * Math.pow(Math.cos(i * 17), 6);
    for (const [x, z] of [
      [i * 5, 72],
      [-78, i * 5],
    ]) {
      box(stone, i % 2 ? "#bbb7ab" : "#9aafba", x, h / 2, z, 4.85, h, 6);
      for (let j = 2; j < h; j += 2)
        box(glass, "#495f69", x, j, z, 4.9, 0.79, 6.04);
      for (let k = -2; k <= 2; k++)
        box(stone, "#cbc6ba", x + k, h / 2, z, 0.19, h, 6.14);
      box(stone, "#686864", x, 0.34, z, 10, 1.6, 13);
      for (let j = 0; j < 3; j++) {
        const r = 1.63 + 0.6 * Math.cos(i * 8 + j * 3);
        put(
          foliage,
          paint,
          j % 2 ? "#35664c" : "#496c40",
          x + 3 + j,
          1.7,
          z - 4,
          r,
          r * 1.44,
          r,
        );
      }
      box(stone, "#e6dfca", x, h + 0.36, z, 2.3, 0.75, 3);
    }
  }
  for (const { g, m, parent, items } of batches.values()) {
    const mesh = new T.InstancedMesh(g, m, items.length);
    items.forEach(([matrix, c], i) => {
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, c);
    });
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
  }
  return {
    group,
    yard,
    dispose() {
      if (original) group.remove(original);
      const resources = new Set([normals]);
      for (const root of [group, yard]) {
        root.removeFromParent();
        for (const mesh of root.children) {
          resources.add(mesh);
          resources.add(mesh.geometry);
          resources.add(mesh.material);
        }
      }
      resources.forEach((r) => r.dispose());
    },
  };
}
