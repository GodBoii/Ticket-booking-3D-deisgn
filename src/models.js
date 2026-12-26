import { localCabin, localSeat } from "./localCabin";
import { surface } from "./finishes";
import { expressCabin, expressSeat } from "./expressCabin";
import { airCabin, airSeat } from "./aircraft";
import { busCabin, busSeat, lettering } from "./india";
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { venue } from "./venue";
export const vector = (...args) => new T.Vector3(...args);
export function build(scene, type, model, refresh, recliner, vehicleModel) {
  const batches = new Map(),
    pieces = [],
    textures = [],
    geometry = {},
    materials = {};
  const detailed = type === 0 || type === 1;
  const metal = detailed
    ? surface("steel")
    : new T.MeshStandardMaterial({
        roughness: 0.28,
        metalness: 0.72,
      });
  const satin = detailed
    ? surface("paint")
    : new T.MeshStandardMaterial({ roughness: 0.54, metalness: 0.1 });
  const glow = new T.MeshBasicMaterial();
  const unit = new T.BoxGeometry(),
    soft = new RoundedBoxGeometry(1, 1, 1, detailed ? 2 : 1, 0.18),
    round = new T.CylinderGeometry(0.5, 0.5, 1, 36);
  const rear = new T.Group(),
    bowl = new T.Group(),
    cabin = new T.Group(),
    roof = new T.Group(),
    upper = new T.Group(),
    layers = [cabin, upper];
  scene.add(cabin, roof, upper, rear, bowl);
  let parent = cabin;
  function part(
    g,
    x,
    y,
    z,
    w,
    h,
    d,
    color,
    rx = 0,
    ry = 0,
    rz = 0,
    m = satin,
    seat = null,
  ) {
    const key = [parent.id, g.id, m.id].join(".");
    if (!batches.has(key)) batches.set(key, { parent, g, m, list: [] });
    const obj = new T.Object3D();
    obj.position.set(x, y, z);
    obj.rotation.set(rx, ry, rz);
    obj.scale.set(w, h, d);
    obj.updateMatrix();
    batches.get(key).list.push({ matrix: obj.matrix, color, seat });
  }
  const box = (...p) => part(unit, ...p),
    curve = (...p) => part(soft, ...p),
    cyl = (...p) => part(round, ...p);
  function photo(i) {
    if (!materials[i]) {
      const map = new T.TextureLoader().load("/views.png", refresh);
      map.colorSpace = T.SRGBColorSpace;
      map.repeat.set(0.496, 0.494);
      map.offset.set((i % 2) * 0.5 + 0.002, i >= 2 ? 0.003 : 0.503);
      textures.push(map);
      materials[i] = new T.MeshBasicMaterial({ map, side: T.DoubleSide });
    }
    return materials[i];
  }
  function canvas(w, h, paint) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    paint(c.getContext("2d"), w, h);
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    textures.push(map);
    return new T.MeshBasicMaterial({ map, side: T.DoubleSide });
  }
  const sign = model.bed
    ? new T.MeshBasicMaterial({
        map: lettering("MALABAR    •    SLEEPER", "#e7bf79", "#101c32"),
      })
    : canvas(1024, 128, (c, w, h) => {
        c.fillStyle = "#102045";
        c.fillRect(0, 0, w, h);
        c.fillStyle = "white";
        c.font = "bold 74px Arial";
        c.textAlign = "center";
        c.fillText("S E A T L Y    /    3 D", 512, 91);
      });
  const view = {
    box,
    curve,
    cyl,
    part,
    metal,
    glow,
    satin,
    photo,
    canvas,
    sign,
    bowl: () => (parent = bowl),
    rear: () => (parent = rear),
    top: () => (parent = roof),
    base: () => (parent = cabin),
    scene,
  };
  if (type === 0) airCabin(view, model, vehicleModel);
  else if (model.service?.model === "vande")
    expressCabin(view, model, vehicleModel);
  else if (model.local) localCabin(view, model, vehicleModel);
  else if (model.publicBus) busCabin(view, model);
  else if (type < 4) vehicle(view, type, model);
  else {
    venue(view, type, model);
    if (model.section) {
      const angle = (-model.section * Math.PI) / 2,
        d = type === 4 ? 43 : 17;
      for (const group of [bowl, rear, roof]) {
        group.rotation.y = angle;
        group.position.set(
          d * Math.sin(angle),
          0,
          d * Math.cos(angle) - model.distance,
        );
      }
    }
  }
  const shadow = canvas(64, 64, (c) => {
    const grad = c.createRadialGradient(32, 32, 1, 32, 32, 32);
    grad.addColorStop(0, "rgba(0,0,0,.83)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = grad;
    c.fillRect(0, 0, 64, 64);
  });
  shadow.transparent = true;
  shadow.depthWrite = false;
  const contact = new T.PlaneGeometry(1, 1);
  for (const s of model.seats) {
    parent = layers[s.deck];
    if (type !== 2)
      part(
        contact,
        s.x,
        s.y + 0.016,
        s.z,
        0.97,
        1,
        1,
        "white",
        -Math.PI / 2,
        0,
        0,
        shadow,
      );
    if (type === 0) airSeat(view, s);
    else if (model.service?.model === "vande") expressSeat(view, s);
    else if (model.local) localSeat(view, s);
    else if (model.publicBus) busSeat(view, s);
    else if (!recliner) chair(view, s, type);
    else
      recliner.traverse((o) => {
        if (!o.isMesh) return;
        const fabric = o.material.name === "upholstery";
        const key = "seat" + o.material.id;
        if (!materials[key]) materials[key] = o.material.clone();
        const keyG = "piece" + o.geometry.id;
        if (!geometry[keyG])
          geometry[keyG] = o.geometry.clone().applyMatrix4(o.matrixWorld);
        part(
          geometry[keyG],
          s.x,
          s.y,
          s.z,
          1,
          1,
          1,
          fabric ? (s.premium ? "#92112d" : "#c21731") : "white",
          0,
          0,
          0,
          materials[key],
          fabric ? s : null,
        );
      });
  }
  for (const { parent, g, m, list } of batches.values()) {
    const mesh = new T.InstancedMesh(g, m, list.length);
    list.forEach(({ matrix, color }, i) => {
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, new T.Color(color));
    });
    mesh.castShadow =
      !m.transparent && m !== glow && (!m.map || m.isMeshStandardMaterial);
    mesh.receiveShadow = true;
    parent.add(mesh);
    if (list.some((item) => item.seat)) pieces.push({ mesh, list });
  }
  return {
    bowl,
    rear,
    roof,
    upper,
    pieces,
    dispose() {
      const resources = new Set([
        metal,
        satin,
        glow,
        unit,
        round,
        soft,
        ...textures,
        sign,
      ]);
      scene.traverse((o) => {
        if (o.geometry) resources.add(o.geometry);
        if (o.material) {
          resources.add(o.material);
          if (o.material.map) resources.add(o.material.map);
        }
        if (o.isInstancedMesh) resources.add(o);
      });
      resources.forEach((o) => o.dispose());
    },
  };
}
function chair({ box, curve, cyl, metal, satin, photo }, s, t) {
  const { x, y, z, premium } = s;
  const fabric = [
    "#21477a",
    "#13647b",
    "#294c77",
    "#1c5e89",
    "#bf2436",
    "#1662b4",
    "#6e42a5",
    "#9e152d",
  ][t];
  const color = premium
    ? [
        "#573974",
        "#214276",
        "#386494",
        "#176266",
        "#912233",
        "#173e80",
        "#52258a",
        "#6f1025",
      ][t]
    : fabric;
  const black = "#161d29",
    silver = "#a6adb7";
  const cushion = (a, b, c, w, h, d, angle = 0) =>
    curve(x + a, y + b, z + c, w, h, d, color, angle, 0, 0, satin, s);
  if (t === 2) {
    box(x, y + 0.18, z, 0.74, 0.13, 2.04, black);
    cushion(0, 0.31, 0, 0.725, 0.17, 1.98);
    curve(x, y + 0.46, z + 0.68, 0.58, 0.16, 0.42, "#f3eee5");
    cushion(0, 0.43, -0.47, 0.72, 0.09, 0.88);
    for (let i = 0; i < 4; i++)
      curve(x, y + 0.477, z - 0.16 - i * 0.046, 0.69, 0.012, 0.017, "#adbdcc");
    box(x, y + 0.58, z - 0.99, 0.75, 1.13, 0.065, "#513833");
    box(x, y + 0.83, z - 0.95, 0.46, 0.29, 0.035, black);
    box(x, y + 0.83, z - 0.93, 0.41, 0.24, 0.01, "white", 0, 0, 0, photo(1));
    for (let k of [-1, 1])
      cyl(
        x + k * 0.34,
        y + 0.24,
        z + 0.94,
        0.04,
        1.56,
        0.04,
        silver,
        0,
        0,
        0,
        metal,
      );
    return;
  }
  const w = [0.515, 0.63, 0, 0.58, 0.6, 0.6, 0.62, 0.8][t],
    h = t < 4 ? 1.27 : t === 7 ? 1.12 : 0.98;
  box(x, y + 0.2, z, w * 0.63, 0.4, 0.32, black);
  box(x, y + 0.04, z, w * 0.84, 0.06, 0.47, black);
  cushion(0, 0.45, -0.047, w, 0.16, 0.54);
  cushion(0, (h + 0.4) / 2, 0.24, w, h - 0.33, 0.16, 0.117);
  cushion(0, (h + 0.53) / 2, 0.156, w * 0.8, h - 0.55, 0.09, 0.117);
  curve(
    x,
    y + h - 0.085,
    z + (t === 1 ? 0.204 : 0.235),
    w * 0.89,
    0.225,
    0.24,
    t < 4 ? "#dfe4e9" : color,
    0.11,
    0,
    0,
    satin,
    t >= 4 ? s : null,
  );
  for (const side of [-1, 1]) {
    const edge = x + side * w * 0.5;
    box(edge, y + 0.47, z + 0.09, 0.045, 0.35, 0.08, silver, 0, 0, 0, metal);
    curve(edge, y + 0.64, z, 0.064, 0.065, 0.48, black);
    if (t === 7) {
      cushion(side * w * 0.5, 0.46, 0, 0.133, 0.38, 0.66);
      curve(edge, y + 0.666, z, 0.127, 0.059, 0.65, black);
    }
    if (t === 7) cyl(edge, y + 0.675, z - 0.16, 0.076, 0.024, 0.076, "#070707");
  }
  if (t === 1 && !premium) {
    curve(x, y + 0.943, z + 0.362, 0.508, 0.34, 0.039, "#354352", 0.117);
    curve(x, y + 0.944, z + 0.38, 0.486, 0.319, 0.034, "#bcc7cf", 0.117);
    curve(x, y + 1.073, z + 0.421, 0.087, 0.034, 0.023, "#404952");
    box(x, y + 0.663, z + 0.352, 0.44, 0.145, 0.024, "#1f3349", 0.11);
    for (let i = 0; i < 6; i++)
      box(x, y + 0.607 + i * 0.021, z + 0.378, 0.406, 0.006, 0.012, "#455869");
    for (let j of [-1, 1])
      curve(
        x + j * 0.221,
        y + 0.801,
        z + 0.407,
        0.036,
        0.067,
        0.031,
        "#718294",
      );
  }
  if (t === 1 && premium) {
    curve(x, y + 0.946, z + 0.37, 0.425, 0.276, 0.043, black, 0.12);
    box(
      x,
      y + 0.946,
      z + 0.395,
      0.375,
      0.21,
      0.012,
      "white",
      0.12,
      0,
      0,
      photo(t),
    );
    curve(x, y + 0.667, z + 0.33, 0.42, 0.217, 0.034, "#687484", 0.12);
    box(x, y + 0.74, z + 0.36, 0.07, 0.028, 0.017, silver);
  }
}
function vehicle(v, t, model) {
  const { box, curve, part, cyl, metal, glow, top, base, sign } = v;
  const a = [2.24, 1.91, 1.55, 2.44][t],
    len = [7.6, 7.5, 6.32, 5.9][t],
    H = t === 2 ? 2.64 : 2.28;
  const newGlass = new T.MeshStandardMaterial({
    transparent: true,
    opacity: 0.18,
    metalness: 0.7,
    roughness: 0.21,
    depthWrite: false,
  });
  const white = "#e6ebf0",
    blue = "#153c84",
    glass = "#132843",
    steel = "#99afc3",
    navy = "#121b2b";
  box(0, -0.125, 0, a * 2, 0.25, len * 2, "#323746");
  curve(0, -0.39, 0, a * 2 + 0.18, 0.54, len * 2 + 0.3, t === 2 ? navy : white);
  curve(0, -0.6, 0, a * 2 + 0.16, 0.23, len * 2 + 0.25, blue);
  for (const side of [-1, 1]) {
    const X = a * side;
    box(X, 0.35, 0, 0.12, 0.78, len * 2, white);
    box(X, 0.65, 0, 0.145, 0.07, len * 2, blue);
    box(X, 0.55, 0, 0.145, 0.024, len * 2, blue);
    for (let r = 0; r < 6; r++) {
      const z = (len * (r - 2.5)) / 3;
      box(X, 0.16, z, 0.128, 0.41, len / 3 - 0.025, t === 2 ? navy : "#cdd8e3");
      box(X, 0.22, z, 0.14, 0.026, 0.23, steel, 0, 0, 0, metal);
    }
    box(X + side * 0.075, 0.29, 0, 0.02, 0.31, 2.5, "white", 0, 0, 0, sign);
    box(side * 0.32, 0.006, 0, 0.028, 0.01, len * 2, "#fbe3ad", 0, 0, 0, glow);
    const pitch = (2 * len) / model.rows;
    for (let r = 0; r < model.rows; r++) {
      const z = -len + (r + 0.5) * pitch;
      const gap = pitch - 0.12;
      for (const k of [-1, 1]) {
        const offset = (pitch + gap) / 4;
        box(
          X,
          1.215,
          z + k * offset,
          0.135,
          1.03,
          (pitch - gap) / 2 + 0.012,
          white,
        );
        curve(X, 1.22, z + (k * gap) / 2, 0.17, 1.05, 0.048, steel);
      }
      if (t === 2) {
        box(X, 1.3, z, 0.15, 0.16, pitch, navy);
        for (let i = 0; i < 5; i++)
          cyl(
            X - side * 0.1,
            1.39,
            z + pitch / 2 - 0.05 - i * 0.038,
            0.062,
            2.2,
            0.062,
            i % 2 ? "#7e4433" : "#4a2929",
          );
      }
      top();
      box(
        X + side * 0.043,
        1.23,
        z,
        0.024,
        1.045,
        gap + 0.02,
        glass,
        0,
        0,
        0,
        newGlass,
      );
      base();
    }
    top();
    if (t === 2) {
      box(X, 2.485, 0, 0.13, 0.31, len * 2, navy);
      for (let r = 0; r < model.rows; r++) {
        const z = -len + (r + 0.5) * pitch;
        box(X, 2, z - pitch / 2, 0.16, 0.81, 0.14, navy);
        box(
          X + side * 0.043,
          2,
          z,
          0.024,
          0.81,
          pitch,
          glass,
          0,
          0,
          0,
          newGlass,
        );
      }
    } else box(X, H / 2 + 0.85, 0, 0.13, H - 1.68, len * 2, white);
    curve(
      side * (a - 0.32),
      H - 0.19,
      0,
      0.72,
      0.43,
      len * 2,
      t === 2 ? "#785244" : "#d2dae6",
    );
    for (let r = 0; r < model.rows; r++)
      box(
        side * (a - 0.33),
        H - 0.2,
        -len + pitch * r,
        0.73,
        0.44,
        0.016,
        steel,
      );
    box(
      side * (a - 0.77),
      H - 0.017,
      0,
      0.09,
      0.05,
      len * 2,
      "#ffedc6",
      0,
      0,
      0,
      glow,
    );
    base();
    if (t < 3) {
      for (let k of [-1, 1])
        for (let dz of t === 1 ? [-0.55, 0.55] : [0]) {
          let z = k * (len - 1.6) + dz;
          cyl(X, -0.62, z, 1.09, 0.38, 1.09, "#101217", 0, 0, 1.571);
          cyl(
            X + side * 0.2,
            -0.62,
            z,
            0.68,
            0.08,
            0.68,
            steel,
            0,
            0,
            1.571,
            metal,
          );
          cyl(X + side * 0.26, -0.62, z, 0.3, 0.09, 0.3, navy, 0, 0, 1.571);
        }
      if (t === 1) box(side * 1.37, -1.2, 0, 0.12, 0.14, 43, steel);
      if (t === 2) curve(X + side * 0.2, 1.31, -len - 1, 0.2, 0.43, 0.14, navy);
    } else {
      for (let j = 0; j < 15; j++)
        cyl(X + side * 0.18, 0.37, j - 7, 0.035, 0.95, 0.035, white);
      box(X + side * 0.18, 0.83, 0, 0.055, 0.05, 14.2, white);
      curve(X + side * 0.18, -0.12, 0, 0.45, 0.36, 14.6, white);
    }
  }
  top();
  curve(
    0,
    H + 0.13,
    0,
    2 * a + 0.16,
    0.32,
    len * 2 + 0.4,
    t === 2 ? navy : white,
  );
  if (t === 3) {
    curve(0, H + 0.55, 1, 1.4, 1, 2, blue);
    box(0, H + 0.98, 1, 1.4, 0.14, 2, "#f46829");
  }
  base();
  box(0, H / 2, -len, 2 * a, H, 0.1, t === 2 ? "#483530" : "#acbdcf");
  box(0, H / 2, len, 2 * a, H, 0.1, "#acbdcf");
  box(0, 1.39, -len + 0.06, 2.4, 0.3, 0.02, "white", 0, 0, 0, sign);
  {
    curve(0, 0.69, -len - 0.64, 2 * a + 0.15, 3, 1.36, t === 2 ? navy : white);
    curve(0, 1.14, -len - 1.3, 2 * a - 0.13, 1.52, 0.19, glass);
    for (let k of [-1, 1])
      curve(
        k * a * 0.77,
        0.08,
        -len - 1.34,
        0.51,
        0.13,
        0.17,
        "#ffedc7",
        0,
        0,
        0,
        glow,
      );
    if (t === 3) {
      curve(0, -0.36, -len - 1.28, 5, 0.71, 4, white);
      curve(0, -0.57, 0, 5.25, 0.34, 14, blue);
      curve(0, -0.41, 6.49, 5.3, 0.55, 1.64, white);
      for (let j = -2; j < 3; j++) cyl(j, 0.38, 7, 0.04, 0.91, 0.04, steel);
      box(0, 0.83, 7, 4.87, 0.05, 0.052, white);
    }
  }
}
