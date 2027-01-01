import { surface } from "./finishes";
import * as T from "three";

export function marineCabin(v, model) {
  const { box, curve, cyl, metal, glow, top, base, canvas } = v;
  const open = model.section === 2,
    a = open ? 1.67 : 2.44,
    len = model.rows * 0.56 + 0.3;
  const accent = ["#163d72", "#006a74", "#793c28"][model.section];
  const white = "#eeeae0",
    steel = "#bdc7cd",
    seal = "#262c31";
  const deck = surface("floor"),
    textile = v.scan("velour_velvet"),
    teak = v.scan("teak_veneer", true);
  const glass = new T.MeshStandardMaterial({
    transparent: true,
    opacity: 0.12,
    metalness: 0.6,
    roughness: 0.12,
    depthWrite: false,
  });
  const safety = canvas(640, 180, (c) => {
    c.fillStyle = accent;
    c.fillRect(0, 0, 640, 180);
    c.fillStyle = "white";
    c.textAlign = "center";
    c.font = "bold 54px Arial";
    c.fillText(model.service.title.toUpperCase(), 320, 78);
    c.font = "28px Arial";
    c.fillText("LIFEJACKETS UNDER YOUR SEAT", 320, 138);
  });
  box(0, -0.14, 0, 2 * a, 0.28, len * 2, seal, 0, 0, 0, deck);
  for (const k of [-1, 1]) {
    const x = k * a;
    box(x, 0.34, 0, 0.12, 0.74, len * 2, white);
    box(x, 0.66, 0, 0.146, 0.086, len * 2, accent);
    for (let j = 0; j < Math.floor((a - 0.36) / 0.14); j++)
      box(
        k * (0.43 + j * 0.14),
        0.005,
        0,
        0.133,
        0.01,
        2 * len,
        j % 3 ? "#ab774c" : "#865c3e",
        0,
        0,
        0,
        teak,
      );
    box(k * 0.32, 0.009, 0, 0.033, 0.015, len * 2, "#ffc15c");
    for (let r = 0; r < model.rows; r++) {
      const z = model.seats[r * model.cols].z;
      box(x - k * 0.064, 0.32, z, 0.012, 0.49, 1.095, "#cccac2");
      box(x, 1.49, z - 0.56, 0.135, 1.66, 0.096, open ? accent : white);
      for (const y of [0.79, 1.86]) {
        box(
          x - k * 0.07,
          y,
          z - 0.56,
          0.02,
          0.19,
          0.081,
          steel,
          0,
          0,
          0,
          metal,
        );
        for (const dy of [-0.061, 0.061])
          cyl(
            x - k * 0.087,
            y + dy,
            z - 0.56,
            0.021,
            0.021,
            0.021,
            seal,
            0,
            0,
            Math.PI / 2,
            metal,
          );
      }
      if (!open) {
        for (const y of [0.725, 2.01]) box(x, y, z, 0.09, 0.045, 1.11, seal);
        for (const side of [-1, 1])
          box(x, 1.37, z + side * 0.5, 0.11, 1.29, 0.028, seal);
        top();
        box(x, 1.37, z, 0.014, 1.27, 1.02, "#74acbe", 0, 0, 0, glass);
        base();
      }
    }
    for (const y of [0.77, 2.03])
      cyl(
        x - k * 0.104,
        y,
        0,
        0.052,
        len * 2,
        0.052,
        steel,
        Math.PI / 2,
        0,
        0,
        metal,
      );
    top();
    box(x, 2.18, 0, 0.15, 0.33, len * 2, white);
    box(k * 0.54, 2.296, 0, 0.085, 0.038, len * 2, "#ffefcd", 0, 0, 0, glow);
    for (const { z, c } of model.seats) {
      if (c !== 0) continue;
      box(k * (a - 0.46), 2.19, z, 0.69, 0.23, 1.108, white);
      for (let i = -4; i <= 4; i++)
        box(k * (a - 0.46) + i * 0.046, 2.07, z, 0.017, 0.016, 0.68, seal);
      cyl(
        k * (a - 0.46),
        2.06,
        z + 0.43,
        0.108,
        0.022,
        0.108,
        steel,
        0,
        0,
        0,
        metal,
      );
      cyl(
        k * (a - 0.46),
        2.047,
        z + 0.43,
        0.079,
        0.013,
        0.079,
        "#fff4e2",
        0,
        0,
        0,
        glow,
      );
    }
    base();
  }
  top();
  box(0, 2.4, 0, 2 * a + 0.15, 0.16, len * 2, white);
  for (const { z, c } of model.seats)
    if (c === 0) box(0, 2.317, z - 0.55, a * 2, 0.012, 0.018, steel);
  base();
  for (const k of [-1, 1]) {
    box(0, 0.47, k * len, 2 * a, 0.94, 0.1, white);
    box(0, 2.1, k * len, 2 * a, 0.48, 0.1, white);
    box(0, 1.36, k * len, 1.12, 1.11, 0.1, white);
    box(0, 1.09, k * (len - 0.06), 1.02, 2.16, 0.04, accent);
    curve(0, 1.46, k * (len - 0.09), 0.73, 0.68, 0.04, "#203744");
    box(0, 2.02, k * (len - 0.11), 0.94, 0.26, 0.02, "white", 0, 0, 0, safety);
    for (const j of [-1, 1]) {
      const x = (j * (a + 0.56)) / 2;
      for (const y of [0.952, 1.848])
        box(x, y, k * len, a - 0.56, 0.062, 0.11, seal);
      for (const side of [-1, 1])
        box(
          x + (side * (a - 0.61)) / 2,
          1.4,
          k * len,
          0.067,
          0.92,
          0.127,
          seal,
        );
      box(x, 1.4, k * len, a - 0.61, 0.9, 0.014, "#84bacc", 0, 0, 0, glass);
      cyl(
        x,
        1.005,
        k * (len - 0.1),
        0.035,
        a - 0.61,
        0.035,
        steel,
        0,
        0,
        Math.PI / 2,
        metal,
      );
    }
  }
  for (const j of [-1, 0, 1]) {
    const lamp = new T.SpotLight(0xffeacb, 3.6, 5, 1.17, 0.8);
    lamp.position.set(0, 2.17, j * len * 0.62);
    lamp.target.position.set(0, 0, j * len * 0.62);
    v.scene.add(lamp, lamp.target);
  }
  v.seatFabric = textile;
  v.safety = safety;
}

export function marineSeat({ box, curve, cyl, metal, seatFabric, safety }, s) {
  const { x, y, z } = s,
    steel = "#b6c2ca",
    plastic = "#24323c";
  curve(x, y + 0.853, z + 0.333, 0.51, 0.59, 0.088, plastic, 0.117);
  curve(x, y + 0.85, z + 0.375, 0.459, 0.301, 0.034, "#abb9bd", 0.117);
  box(
    x,
    y + 0.86,
    z + 0.394,
    0.351,
    0.099,
    0.009,
    "white",
    0.117,
    0,
    0,
    safety,
  );
  curve(x, y + 1.034, z + 0.408, 0.102, 0.038, 0.031, steel, 0, 0, 0, metal);
  curve(
    x,
    y + 0.604,
    z + 0.33,
    0.423,
    0.135,
    0.044,
    "#112c41",
    0.117,
    0,
    0,
    seatFabric,
  );
  for (let j = -8; j <= 8; j++)
    box(
      x + 0.022 * j,
      y + 0.605,
      z + 0.354,
      0.005,
      0.124,
      0.005,
      "#4e697d",
      0.117,
    );
  for (const k of [-1, 1]) {
    cyl(
      x + k * 0.198,
      y + 0.704,
      z + 0.37,
      0.029,
      0.02,
      0.029,
      steel,
      1.57,
      0,
      0,
      metal,
    );
    curve(x + k * 0.247, y + 1.115, z + 0.37, 0.03, 0.109, 0.051, plastic);
  }
  curve(x, y + 1.16, z + 0.387, 0.509, 0.038, 0.047, steel, 0, 0, 0, metal);
  curve(
    x,
    y + 0.334,
    z - 0.12,
    0.48,
    0.095,
    0.35,
    "#ed6929",
    0,
    0,
    0,
    seatFabric,
  );
}
