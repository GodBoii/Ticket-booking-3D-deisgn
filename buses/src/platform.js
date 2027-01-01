import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { surface } from "./finishes";

// Coordinates use the edge of the boarding platform. The two terminals have
// different platform elevations and canopy spans.
export function platform(yard, rail, night, maps) {
  const y = rail ? -0.307 : -1.017,
    edge = rail ? -2.08 : -1.96;
  const step = rail ? 8 : 6.04;
  const base = rail ? 1 : 0;
  const steel = surface("steel"),
    enamel = surface("paint"),
    rubber = surface("vinyl");
  const lamp = new T.MeshBasicMaterial(),
    boxes = new T.BoxGeometry();
  const rounded = new RoundedBoxGeometry(1, 1, 1, 1, 0.1);
  const round = new T.CylinderGeometry(0.5, 0.5, 1, 16);
  const batches = new Map();
  const item = new T.Object3D();
  function add(g, m, c, x, h, z, w, height, d, rz = 0, rx = 0) {
    const key = g.id + "." + m.id;
    if (!batches.has(key)) batches.set(key, { g, m, parts: [] });
    item.position.set(edge - x, y + h, z);
    item.scale.set(w, height, d);
    item.rotation.set(rx, 0, rz);
    item.updateMatrix();
    batches.get(key).parts.push([item.matrix.clone(), new T.Color(c)]);
  }
  const bar = (...args) => add(boxes, steel, ...args);
  const panel = (...args) => add(boxes, enamel, ...args);
  const dark = "#283038",
    alloy = "#9ca7aa",
    gold = "#ffb63b";
  const clock = document.createElement("canvas");
  clock.width = clock.height = 256;
  const ctx = clock.getContext("2d");
  ctx.fillStyle = "#fff9dc";
  ctx.fillRect(0, 0, 256, 256);
  ctx.translate(128, 128);
  ctx.fillStyle = "#141c29";
  for (let i = 0; i < 60; i++) {
    ctx.fillRect(-2, -119, i % 5 ? 2 : 5, i % 5 ? 8 : 21);
    ctx.rotate(Math.PI / 30);
  }
  ctx.rotate(rail ? 1.06 : 1.66);
  ctx.fillRect(-4, -91, 8, 98);
  ctx.rotate(rail ? 2.19 : 1.43);
  ctx.fillRect(-6, -69, 12, 77);
  ctx.fillStyle = "#c63521";
  ctx.fillRect(-1, -111, 3, 135);
  const time = new T.CanvasTexture(clock);
  time.colorSpace = T.SRGBColorSpace;
  maps.push(time);
  const dial = new T.MeshBasicMaterial({ map: time });
  const column = rail ? 4.88 : 3.725;
  for (let bay = -4; bay <= 5; bay++) {
    const z = base + step * bay;
    // Platform bins, service hatches and a framed, double-sided clock.
    const x = column - 0.5;
    if (bay % 2 === 0) {
      bar(dark, x, 3.12, z - 1.84, 0.042, 1.08, 0.046);
      add(
        round,
        steel,
        dark,
        x,
        2.58,
        z - 1.84,
        0.68,
        0.135,
        0.68,
        Math.PI / 2,
      );
      add(
        round,
        dial,
        "white",
        x - 0.074,
        2.58,
        z - 1.84,
        0.596,
        0.013,
        0.596,
        Math.PI / 2,
      );
      for (const k of [-1, 1]) {
        const dz = z + 0.55 + k * 0.217,
          c = k === 1 ? "#2c684c" : "#226990";
        add(round, enamel, c, column - 0.7, 0.381, dz, 0.378, 0.706, 0.378);
        for (const h of [0.069, 0.68, 0.79])
          add(round, steel, alloy, column - 0.7, h, dz, 0.398, 0.041, 0.398);
        add(round, rubber, dark, column - 0.7, 0.76, dz, 0.379, 0.086, 0.379);
        panel("#efead9", column - 0.89, 0.49, dz, 0.018, 0.14, 0.16);
      }
    }
    for (const k of [-1, 1]) {
      const dx = column + k * 0.26;
      bar(alloy, dx, 1.91, z, 0.043, 1.87, 0.044);
      for (let n = 0; n < 4; n++)
        bar(dark, dx, 1.16 + n * 0.47, z, 0.069, 0.038, 0.105);
    }
    panel("#ad3421", column - 0.19, 1.55, z, 0.109, 0.59, 0.4);
    panel("#f0eadc", column - 0.253, 1.59, z, 0.024, 0.253, 0.298);
    panel("#ba3020", column - 0.271, 1.6, z, 0.012, 0.19, 0.048);
    panel("#ba3020", column - 0.271, 1.6, z, 0.012, 0.048, 0.19);
    // Stainless drain grates, expansion joints and raised tactile studs.
    for (let j = 0; j < 6; j++) {
      const at = z + ((j - 3) * step) / 6;
      panel(dark, 0.26, 0.009, at, 0.14, 0.014, 0.337);
      for (let n = -4; n <= 4; n++)
        bar("#6e7374", 0.26, 0.021, at + n * 0.038, 0.139, 0.015, 0.014);
    }
    for (let j = 0; j < step / 0.137; j++)
      for (const dx of [0.49, 0.587])
        add(
          round,
          enamel,
          gold,
          dx,
          0.016,
          z - step / 2 + j * 0.137,
          0.048,
          0.023,
          0.048,
        );
    if (bay % 2 !== 0) {
      for (let i = 0; i < 2; i++) {
        const at = z - 1.93 + i * 0.52,
          h = i ? 0.59 : 0.76;
        const sx = rail ? 3.38 : 2.94;
        const colour = i ? "#94512b" : bay < 0 ? "#2f5063" : "#68343a";
        add(rounded, rubber, colour, sx, h / 2 + 0.068, at, 0.29, h, 0.43);
        for (let j = -2; j <= 2; j++)
          bar(
            dark,
            sx - 0.147,
            h / 2 + 0.068,
            at + j * 0.066,
            0.012,
            h - 0.092,
            0.017,
          );
        for (const k of [-1, 1]) {
          bar(alloy, sx + 0.09, h + 0.22, at + k * 0.082, 0.02, 0.35, 0.018);
          add(
            round,
            rubber,
            dark,
            sx,
            0.049,
            at + k * 0.149,
            0.093,
            0.185,
            0.093,
            Math.PI / 2,
          );
        }
        bar(dark, sx + 0.09, h + 0.395, at, 0.043, 0.039, 0.2);
      }
    }
    // Suspended platform luminaire and ribbed diffuser.
    const h = rail ? 3.49 : 3.64;
    bar(dark, 1.63, h, z, 0.22, 0.086, 2.53);
    add(
      boxes,
      lamp,
      night ? "#ffcf8b" : "#fff5d9",
      1.63,
      h - 0.056,
      z,
      0.155,
      0.031,
      2.44,
    );
    for (const k of [-1, 1])
      bar(alloy, 1.63, h + 0.245, z + k, 0.022, 0.52, 0.022);
    if (Math.abs(bay) <= 1) {
      const light = new T.PointLight(
        night ? 0xffbc74 : 0xffecd5,
        night ? 13 : 8,
        6,
      );
      light.position.set(edge - 1.63, y + h - 0.24, z);
      yard.add(light);
    }
  }
  // Street traffic outside the bus stands, facing the terminal exit.
  if (!rail)
    for (let i = -3; i <= 4; i++) {
      const z = i * 8.7 + 4.4,
        sx = -12.45 - (i % 3) * 0.21;
      const c = ["#d6d2c7", "#294158", "#7d2935", "#b3b6b9"][(i + 3) & 3];
      add(rounded, enamel, c, sx, 0.368, z, 1.81, 0.676, 4.18);
      add(rounded, steel, "#253344", sx, 0.875, z + 0.12, 1.64, 0.75, 2.56);
      add(rounded, enamel, c, sx, 1.246, z + 0.165, 1.53, 0.093, 2.17);
      for (const k of [-1, 1]) {
        bar(c, sx + k * 0.816, 0.967, z + 0.12, 0.054, 0.568, 0.108);
        add(
          boxes,
          lamp,
          "#fff5ce",
          sx + k * 0.589,
          0.478,
          z - 2.08,
          0.462,
          0.141,
          0.053,
        );
        add(
          boxes,
          lamp,
          "#e04829",
          sx + k * 0.58,
          0.46,
          z + 2.084,
          0.417,
          0.141,
          0.041,
        );
        for (const j of [-1, 1]) {
          add(
            round,
            rubber,
            "#1d2022",
            sx + k * 0.819,
            0.127,
            z + j * 1.317,
            0.638,
            0.252,
            0.638,
            Math.PI / 2,
          );
          add(
            round,
            steel,
            alloy,
            sx + k * 0.949,
            0.127,
            z + j * 1.317,
            0.417,
            0.021,
            0.417,
            Math.PI / 2,
          );
        }
      }
    }
  for (const { g, m, parts } of batches.values()) {
    const mesh = new T.InstancedMesh(g, m, parts.length);
    parts.forEach(([matrix, c], i) => {
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, c);
    });
    mesh.castShadow = !m.isMeshBasicMaterial;
    mesh.receiveShadow = true;
    yard.add(mesh);
  }
}
