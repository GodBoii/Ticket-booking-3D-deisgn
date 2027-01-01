import { stationFronts } from "./location";
import { platform } from "./platform";
import { scanned } from "./scans";
import { localStops, localSigns, mumbaiDistrict } from "./mumbai";
import { surface } from "./finishes";
import * as T from "three";
import { lettering } from "./india";

const stations = [
  ["मुंबई छत्रपति शिवाजी महाराज टर्मिनस", "MUMBAI CSMT", "PUNE"],
  ["नई दिल्ली", "NEW DELHI", "VARANASI"],
  ["சென்னை சென்ட்ரல்", "CHENNAI CENTRAL", "MYSURU"],
];

export function railStation(scene, source, coach, model, maps, refresh) {
  const group = new T.Group(),
    yard = new T.Group();
  scene.add(group, yard);
  const [local, name, destination] = (model.local ? localStops : stations)[
    model.trip
  ];
  const steel = "#555d62",
    cream = "#efe5cf",
    blue = model.local ? "#386276" : "#164881",
    red = "#a73d30";
  const geometry = new T.BoxGeometry(),
    batches = new Map();
  const paint = surface("stone");
  const iron = surface("steel");
  const light = new T.MeshBasicMaterial();
  const helper = new T.Object3D();
  function block(x, y, z, w, h, d, color, mat = paint, rz = 0, rx = 0) {
    helper.position.set(x, y, z);
    helper.scale.set(w, h, d);
    helper.rotation.set(rx, 0, rz);
    helper.updateMatrix();
    if (!batches.has(mat)) batches.set(mat, []);
    batches.get(mat).push([helper.matrix.clone(), new T.Color(color)]);
  }
  function beam(a, b, r, color) {
    const v = new T.Vector3(...b).sub(new T.Vector3(...a));
    const size = v.length();
    helper.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
    helper.position.set(...a).addScaledVector(v, size / 2);
    helper.scale.set(r, size, r);
    helper.updateMatrix();
    const m = a[1] > 4.1 ? wires : iron;
    if (!batches.has(m)) batches.set(m, []);
    batches.get(m).push([helper.matrix.clone(), new T.Color(color)]);
  }
  const labels = new Map();
  function sign(parent, text, x, y, z, w, h, angle, bg, fg) {
    const key = text + bg + fg;
    if (!labels.has(key)) {
      const map = lettering(text, fg, bg);
      // The shared lettering atlas is wide. Crop short badges around the text.
      const span = text.length <= 3 ? Math.min(1, w / h / 6) : 1;
      map.repeat.x = span;
      map.offset.x = (1 - span) / 2;
      maps.push(map);
      labels.set(key, new T.MeshBasicMaterial({ map }));
    }
    const plate = new T.Mesh(new T.PlaneGeometry(w, h), labels.get(key));
    plate.position.set(x, y, z);
    plate.rotation.y = angle;
    parent.add(plate);
  }
  group.add(source.clone());
  for (let i = 1; i <= 6; i++) {
    const car = coach.clone();
    car.position.z = i * 21.18;
    group.add(car);
  }
  const rear = source.clone();
  rear.rotation.y = Math.PI;
  rear.position.z = 7 * 21.18;
  group.add(rear);
  if (model.local) localSigns(group, sign, model.trip);
  else {
    for (const s of [-1, 1]) {
      const angle = (s * Math.PI) / 2;
      sign(
        group,
        "वंदे भारत",
        s * 1.748,
        0.718,
        -9.37,
        1.45,
        0.356,
        angle,
        "#ffffff",
        "#163877",
      );
      for (let i = 0; i <= 6; i++) {
        const z = i * 21.18;
        sign(
          group,
          "भारतीय रेल    INDIAN RAILWAYS",
          s * 1.724,
          0.195,
          z,
          4.05,
          0.28,
          angle,
          "#ffffff",
          "#113c89",
        );
        sign(
          group,
          "C" + (i + 1) + "   •   " + destination,
          s * 1.729,
          1.991,
          z - 6.42,
          1.93,
          0.227,
          angle,
          "#0b1016",
          "#ffae26",
        );
      }
    }
    // Small builder badge below the national colours.
    sign(
      group,
      "ICF",
      0,
      0.527,
      -12.694,
      0.322,
      0.125,
      Math.PI,
      "#ffffff",
      "#103579",
    );
  }
  // Soft occlusion under the chassis in addition to the directional shadows.
  const contact = document.createElement("canvas");
  contact.width = 128;
  contact.height = 256;
  const ctx = contact.getContext("2d");
  for (let i = 0; i < 23; i++) {
    ctx.fillStyle = "rgba(17,14,19,.064)";
    ctx.fillRect(i, i, 128 - i * 2, 256 - i * 2);
  }
  const contactMap = new T.CanvasTexture(contact);
  maps.push(contactMap);
  const shade = new T.MeshBasicMaterial({
    map: contactMap,
    transparent: true,
    depthWrite: false,
  });
  labels.set("contact", shade);
  for (let car = 0; car <= 7; car++) {
    const shadow = new T.Mesh(new T.PlaneGeometry(4.85, 24.4), shade);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(0, -1.476, car * 21.18);
    group.add(shadow);
  }
  // Railhead at -1.344 m, 1676 mm between the inner faces.
  const ballast = scanned("gravel_floor", refresh, maps);
  ballast.color.set("#69615c");
  const paving = scanned("concrete_floor_02", refresh, maps);
  paving.color.set("#c8b9a2");
  const wires = surface("steel");
  const overhead = new T.Group();
  yard.add(overhead);
  platform(yard, true, false, maps);
  stationFronts(yard, true, false, maps, refresh);
  block(0, -1.765, 44, 320, 0.18, 330, "#a49e89");
  for (const x of [0, 5.38, 10.76, -14.7]) {
    block(x, -1.632, 46, 5.38, 0.143, 277, "white", ballast);
    for (const s of [-1, 1]) {
      const a = x + s * 0.873;
      block(a, -1.49, 46, 0.153, 0.031, 277, "#78513b", iron);
      block(a, -1.426, 46, 0.026, 0.135, 277, "#8a573e", iron);
      block(a, -1.365, 46, 0.07, 0.042, 277, "#d3d6d8", iron);
      for (const dx of [-0.092, 0.092])
        for (let j = -57; j <= 77; j++)
          block(a + dx, -1.469, j * 0.625, 0.05, 0.079, 0.139, "#633728", iron);
    }
    for (let j = -145; j < 290; j++)
      block(
        x,
        -1.556,
        j * 0.625,
        2.78,
        0.127,
        0.253,
        j % 4 ? "#aaa397" : "#898783",
      );
    block(x, 4.19, 46, 0.018, 0.018, 277, "#584637", wires);
    // Parabolic messenger between portals, with droppers to the contact wire.
    for (let z = -95; z < 180; z += 25) {
      const height = (i) => 5.24 - (0.57 * 4 * i * (10 - i)) / 100;
      for (let i = 0; i < 10; i++) {
        const a = z + i * 2.5,
          h = height(i);
        beam([x, h, a], [x, height(i + 1), a + 2.5], 0.021, "#403a34");
        if (i % 2 === 1)
          block(x, (h + 4.19) / 2, a, 0.011, h - 4.19, 0.011, steel, wires);
      }
    }
  }
  for (let z = -70; z < 180; z += 25) {
    for (const x of [-2.95, 13.74]) {
      for (const dz of [-0.16, 0.16])
        block(x, 1.99, z + dz, 0.145, 7.63, 0.077, steel, wires);
      for (let j = 0; j < 13; j++)
        block(x, -1.36 + j * 0.565, z, 0.08, 0.048, 0.35, steel);
      block(x, -0.54, z, 0.46, 1.12, 0.6, "#918a80");
    }
    for (const y of [5.48, 5.99])
      block(5.395, y, z, 16.96, 0.083, 0.16, steel, wires);
    for (let j = 0; j < 32; j++)
      block(
        -2.8 + j * 0.53,
        5.735,
        z,
        0.069,
        0.734,
        0.09,
        steel,
        wires,
        j % 2 ? 0.8 : -0.8,
      );
    for (const x of [0, 5.38, 10.76]) {
      block(x + 0.58, 4.88, z, 0.061, 1.27, 0.062, steel, wires);
      beam([x + 0.58, 4.94, z], [x, 4.19, z], 0.036, steel);
      for (let i = 0; i < 6; i++)
        block(
          x + 0.58,
          5.25 + i * 0.043,
          z,
          0.134,
          0.027,
          0.134,
          "#613724",
          wires,
        );
    }
  }
  for (const side of [-1, 1]) {
    const edge = side < 0 ? -2.08 : 12.91;
    const X = (d) => edge + side * d;
    const face = (-side * Math.PI) / 2;
    block(X(4.85), -1.01, 37, 9.7, 1.28, 225, "#786d60");
    block(X(4.85), -0.339, 37, 9.7, 0.064, 225, "white", paving);
    for (let d = 1.5; d < 9.6; d += 0.75)
      block(X(d), -0.303, 37, 0.015, 0.006, 225, "#776757");
    for (let j = -49; j < 100; j++) {
      block(edge, -0.821, 1.5 * j, 0.104, 0.862, 1.498, j % 2 ? cream : red);
      block(X(0.169), -0.355, j * 1.5, 0.416, 0.112, 1.485, "#c1b7a5");
      block(X(4.8), -0.302, j * 1.5, 9.4, 0.006, 0.014, "#796d63");
    }
    for (const d of [0.651, 0.715, 0.779, 0.843])
      block(X(d), -0.289, 37, 0.057, 0.024, 225, "#ffc22d");
    for (let j = -7; j < 17; j++) {
      const z = 8 * j + 1;
      const c = X(4.88);
      block(c, 1.75, z, 0.24, 4.1, 0.25, blue, iron);
      block(c, 0.39, z, 0.45, 1.4, 0.46, cream);
      block(c, 0.104, z, 0.47, 0.81, 0.48, red);
      block(c, 3.36, z, 8.97, 0.129, 0.137, steel);
      for (const k of [-1, 1]) {
        beam([c, 2.28, z], [c + k * 1.86, 3.36, z], 0.14, blue);
        beam([c, 3.36, z], [c + k * 4.56, 4.05, z], 0.122, steel);
        block(
          c + k * 2.29,
          3.82,
          z,
          4.68,
          0.108,
          8.01,
          "#b8cbd4",
          paint,
          k * 0.147,
        );
        block(c + k * 4.58, 4.03, z, 0.095, 0.37, 8.01, blue);
        for (let l = 1; l < 5; l++)
          block(c + k * l, 3.54 + l * 0.147, z, 0.074, 0.112, 8, steel);
        block(c + k * 2.64, 3.27, z, 0.11, 0.064, 2.27, "#fff4d2", light);
      }
      if (!model.local && (j % 3 === 0 || j === -2)) {
        const a = X(1.78);
        for (const dz of [-1.931, 1.931])
          block(a, 0.947, z + dz, 0.084, 2.51, 0.083, "#353432");
        block(a, 1.574, z, 0.109, 1.34, 4.13, "#342e25");
        sign(
          yard,
          local,
          a - side * 0.06,
          1.88,
          z,
          3.99,
          0.61,
          face,
          "#ffc629",
          "#171717",
        );
        sign(
          yard,
          name,
          a - side * 0.06,
          1.274,
          z,
          3.99,
          0.61,
          face,
          "#ffc629",
          "#171717",
        );
      } else {
        for (let l = 0; l < 5; l++) {
          block(
            X(3.52 + l * 0.088),
            0.17,
            z + 1.93,
            0.075,
            0.061,
            2.36,
            "#a86540",
          );
          block(
            X(3.96),
            0.327 + l * 0.087,
            z + 1.93,
            0.065,
            0.071,
            2.36,
            "#9b5938",
          );
        }
        for (const dz of [1, 2.85])
          block(X(3.77), -0.059, z + dz, 0.494, 0.435, 0.122, steel);
        block(X(1.997), 2.778, z, 0.172, 0.799, 0.771, blue);
        sign(
          yard,
          side < 0 ? "1" : "2",
          X(1.903),
          2.778,
          z,
          0.64,
          0.7,
          face,
          "#163979",
          "white",
        );
        block(X(2), 3.238, z, 0.05, 0.303, 0.05, steel);
      }
      if (j % 4 === -1 || j % 4 === 2) {
        block(X(6.33), 0.955, z + 3.32, 2.85, 2.5, 4.2, "#8c4332");
        block(X(4.89), 1.198, z + 3.32, 0.082, 1.06, 3.82, "#302729");
        block(X(4.72), 0.67, z + 3.32, 0.53, 0.095, 4.1, "#e0ddd4");
        sign(
          yard,
          "चाय   •   TEA & SNACKS",
          X(4.853),
          1.975,
          z + 3.32,
          4.03,
          0.486,
          face,
          "#9f2c1b",
          "white",
        );
        block(X(4.73), 1.713, z + 3.32, 0.164, 0.032, 3.85, "#ffdc98", light);
        for (const k of [-1, 1]) {
          block(
            X(4.78),
            1.21,
            z + 3.32 + k * 1.89,
            0.125,
            1.058,
            0.059,
            steel,
            iron,
          );
          block(
            X(4.685),
            0.747,
            z + 3.32 + k * 1.33,
            0.213,
            0.056,
            0.51,
            "#694534",
          );
        }
      }
      // Recessed station facade and clerestory glazing.
      block(X(9.43), 1.78, z, 0.337, 4.23, 8, "#d7c1a1");
      for (let k = 0; k < 4; k++) {
        block(X(9.209), 1.34, z + k * 2 - 3, 0.14, 2.83, 1.67, "#554a3f");
        block(X(9.11), 1.34, z + k * 2 - 3, 0.082, 2.62, 1.44, "#40505a");
        block(X(9.04), 2.18, z + k * 2 - 3, 0.075, 0.081, 1.47, cream);
      }
      block(X(9.18), 3.47, z, 0.743, 0.234, 8, cream);
    }
  }
  if (model.local)
    mumbaiDistrict({ block, beam, sign, iron, yard, maps, labels, model });
  // Cross ties, insulated pads and adjacent cable runs at the visible switch end.
  for (const x of [0, 5.38, 10.76]) {
    for (const k of [-1, 1]) {
      const rail = x + 0.873 * k;
      for (let j = -43; j <= 23; j++) {
        const z = j * 0.625;
        block(rail, -1.506, z, 0.432, 0.027, 0.183, "#282522");
        for (const side of [-1, 1]) {
          block(
            rail + side * 0.129,
            -1.45,
            z,
            0.063,
            0.036,
            0.091,
            "#77625a",
            iron,
          );
          block(
            rail + side * 0.129,
            -1.423,
            z,
            0.034,
            0.024,
            0.033,
            "#ad9b84",
            iron,
          );
        }
      }
    }
  }
  // Trackside cable ducts and inspection covers.
  for (const x of [2.68, 8.05]) {
    block(x, -1.537, 24, 0.421, 0.079, 174, "#7f776b");
    for (let j = -49; j < 82; j++)
      block(
        x,
        -1.472,
        j * 1.31,
        0.395,
        0.068,
        1.299,
        j % 3 ? "#948f84" : "#a49d93",
      );
  }
  // Footbridge across the platforms
  for (const z of [28, 92, -48]) {
    block(4, 6.76, z, 34, 0.352, 3.46, steel);
    block(4, 9.54, z, 34, 0.172, 4.04, blue);
    for (const x of [-8, 16]) block(x, 3.21, z, 0.86, 7.04, 2.11, "#8b8780");
    for (const dz of [-1.64, 1.64]) {
      block(4, 7.41, z + dz, 34, 1.13, 0.095, "#c5c5bb");
      for (let i = 0; i < 22; i++)
        block(
          -12 + i * 1.54,
          8.22,
          z + dz,
          0.134,
          3.119,
          0.15,
          steel,
          iron,
          i % 2 ? 0.515 : -0.515,
        );
    }
  }
  for (const z of [-31, 17, 49]) {
    const x = 2.72;
    block(x, 0.165, z, 0.114, 3.48, 0.114, steel);
    block(x, -1.109, z, 0.36, 0.92, 0.36, "#8c8076");
    block(x, 2.024, z, 0.488, 1.54, 0.321, "#212429");
    for (let j = 0; j < 3; j++) {
      const y = 1.602 + j * 0.43;
      block(x, y + 0.144, z - 0.206, 0.329, 0.065, 0.361, "#1a1b1f");
      block(
        x,
        y,
        z - 0.172,
        0.188,
        0.188,
        0.024,
        j === 2 ? "#ff4624" : "#3c4144",
        light,
      );
    }
  }
  // Two sizes of granite ballast break up the straight edge of the sleeper bed.
  for (let i = 1; i < 4200; i++) {
    const x = ((i * 1.324717957) % 1) * 15 - 2.2,
      z = ((i * 0.75487766) % 1) * 51 - 32;
    const r = 0.027 + (0.03 * (i % 7)) / 7;
    block(
      x,
      -1.542,
      z,
      r,
      0.033,
      r * 1.18,
      ["#635e59", "#787572", "#514e48", "#908c80"][i % 4],
      paint,
      i * 0.4,
      i * 0.17,
    );
  }
  for (const [mat, items] of batches) {
    const mesh = new T.InstancedMesh(geometry, mat, items.length);
    items.forEach(([matrix, color], i) => {
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, color);
    });
    mesh.castShadow = mat !== light;
    mesh.receiveShadow = true;
    (mat === wires ? overhead : yard).add(mesh);
  }
  // One probe beside the cab captures the real canopies, wires and platform.
  // Clone only glazing, since the rest of the coach materials are cached.
  const glazing = new Map();
  group.traverse((o) => {
    if (!o.isMesh || !["windscreen", "visor"].includes(o.material.name)) return;
    if (!glazing.has(o.material)) {
      const glass = o.material.clone();
      glass.metalness = 0.22;
      glass.roughness = 0.105;
      glass.envMapIntensity = 1.62;
      glazing.set(o.material, glass);
    }
    o.material = glazing.get(o.material);
  });
  let probe;
  yard.visible = false;
  return {
    group,
    yard,
    overhead,
    reflect(renderer) {
      if (probe || !group.visible || !yard.visible || !scene.background?.image)
        return;

      probe = new T.WebGLCubeRenderTarget(256, {
        generateMipmaps: true,
        minFilter: T.LinearMipmapLinearFilter,
      });
      const camera = new T.CubeCamera(0.15, 115, probe);
      camera.position.set(1.83, 1.47, -10.9);
      group.visible = false;

      try {
        camera.update(renderer, scene);
      } finally {
        group.visible = true;
        renderer.shadowMap.needsUpdate = true;
      }
      for (const glass of glazing.values()) {
        glass.envMap = probe.texture;
        glass.needsUpdate = true;
      }
    },
    dispose() {
      probe?.dispose();
      for (const glass of glazing.values()) glass.dispose();
      for (const obj of [...group.children]) if (obj.isGroup) group.remove(obj);
      for (const root of [yard, group]) {
        root.traverse((o) => {
          if (o.isInstancedMesh) {
            o.dispose();
            if (o.geometry !== geometry) o.material.dispose();
          }
          if (o.isMesh && o.geometry !== geometry) o.geometry.dispose();
        });
        scene.remove(root);
      }
      geometry.dispose();
      for (const mat of [...labels.values(), ...batches.keys()]) mat.dispose();
      maps.forEach((t) => t.dispose());
    },
  };
}
