import * as T from "three";
import { surface } from "./finishes";
import { localStops } from "./mumbai";
import { coachCutaway } from "./expressCabin";

const ivory = "#e3ded0",
  steel = "#d8dedc",
  grey = "#90999c",
  edge = "#3b4647";
const bays = [-6.23, -3.5, 0, 3.5, 6.23];
const half = 8.958;

export function localCabin(v, model, train) {
  const { part, box, curve, cyl, top, base, metal, glow, canvas } = v;
  const floor = surface("floor");
  v.vinyl = v.scan("leather_red_02_rough");
  const rod = (x, y, z, d, h, rx = 0, rz = 0) =>
    cyl(x, y, z, d, h, d, steel, rx, 0, rz, metal);
  const loop = new T.TorusGeometry(1, 0.085, 8, 32);
  const fanRing = new T.TorusGeometry(1, 0.016, 6, 48);
  const [, , to, dev] = localStops[model.trip];
  const display = canvas(1024, 192, (c) => {
    c.fillStyle = "#10171a";
    c.fillRect(0, 0, 1024, 192);
    c.fillStyle = "#ff9f24";
    c.font = "bold 110px Nirmala UI, Arial";
    c.textAlign = "center";
    c.fillText(dev + "   " + to, 512, 137, 954);
    c.fillStyle = "#0005";
    for (let x = 0; x < 1024; x += 7) c.fillRect(x, 0, 2, 192);
  });
  const map = canvas(1536, 208, (c) => {
    c.fillStyle = "#f8f3de";
    c.fillRect(0, 0, 1536, 208);
    c.fillStyle = "#213953";
    c.font = "bold 37px Arial";
    c.fillText(
      model.trip === 0 ? "WESTERN RAILWAY" : "CENTRAL RAILWAY",
      24,
      43,
    );
    c.fillStyle = "#a52556";
    c.fillRect(62, 91, 1410, 9);
    const stops = [
      [
        "Churchgate",
        "Mumbai Central",
        "Dadar",
        "Bandra",
        "Andheri",
        "Borivali",
        "Vasai Road",
        "Virar",
      ],
      [
        "CSMT",
        "Byculla",
        "Dadar",
        "Kurla",
        "Ghatkopar",
        "Vikhroli",
        "Mulund",
        "Thane",
      ],
      [
        "Dadar",
        "Kurla",
        "Ghatkopar",
        "Mulund",
        "Thane",
        "Diva",
        "Dombivli",
        "Kalyan",
      ],
    ][model.trip];
    stops.forEach((name, i) => {
      const x = 69 + 199 * i;
      c.fillStyle = "#173258";
      c.beginPath();
      c.arc(x, 95, 15, 0, Math.PI * 2);
      c.fill();
      c.font = "bold 29px Arial";
      c.textAlign = "center";
      c.fillText(name, x, 148 + 32 * (i % 2), 182);
    });
  });
  coachCutaway(v, train, half);
  base();
  box(0, -0.063, 0, 3.345, 0.126, 2 * half, "#90908a", 0, 0, 0, floor);
  for (let j = -4; j <= 4; j++) box(0, 0.003, j * 2, 3.362, 0.006, 0.021, edge);
  for (const s of [-1, 1]) {
    const x = 1.657 * s;
    for (const [z, width] of [
      [-4.875, 4.91],
      [0, 2.16],
      [4.875, 4.91],
    ]) {
      box(x, 0.379, z, 0.112, 0.754, width, ivory);
      box(x, 0.048, z, 0.14, 0.089, width, grey, 0, 0, 0, metal);
      top();
      box(x, 2.043, z, 0.121, 0.511, width, ivory);
      box(x - s * 0.075, 2.08, z, 0.021, 0.252, 1.836, "white", 0, 0, 0, map);
      const n = width > 3 ? 4 : 2;
      const step = width / n;
      for (let i = 0; i < n; i++) {
        const a = z - width / 2 + (i + 0.5) * step;
        for (const k of [-1, 1]) {
          box(x, 1.271, a + k * (step / 2 - 0.053), 0.112, 1.063, 0.11, ivory);
          curve(
            x,
            1.271,
            a + k * (step / 2 - 0.123),
            0.146,
            1.074,
            0.036,
            grey,
            0,
            0,
            0,
            metal,
          );
          curve(
            x,
            1.27 + k * 0.51,
            a,
            0.15,
            0.043,
            step - 0.219,
            steel,
            0,
            0,
            0,
            metal,
          );
          box(x, 1.27 + k * 0.479, a, 0.125, 0.015, step - 0.224, edge);
        }
        for (let j = 0; j < 8; j++)
          rod(x, 0.818 + j * 0.107, a, 0.019, step - 0.22, Math.PI / 2);
        for (let j = 0; j < 4; j++)
          box(
            x,
            1.638 + j * 0.042,
            a,
            0.123,
            0.024,
            step - 0.232,
            grey,
            0,
            0,
            0.19 * s,
            metal,
          );
        curve(
          x - s * 0.081,
          1.605,
          a,
          0.038,
          0.034,
          0.171,
          steel,
          0,
          0,
          0,
          metal,
        );
      }
      base();
    }
    top();
    for (const [z, w] of [
      [-8.14, 1.62],
      [-1.75, 1.34],
      [1.75, 1.34],
      [8.14, 1.62],
    ]) {
      box(x, 2.163, z, 0.17, 0.247, w, grey, 0, 0, 0, metal);
      box(x, 0.016, z, 0.199, 0.032, w, steel, 0, 0, 0, floor);
      for (const k of [-1, 1]) {
        const a = z + k * (w / 2 - 0.076);
        rod(x - s * 0.127, 1.047, a, 0.043, 2.082);
        box(x, 1.014, a, 0.135, 2.068, 0.091, grey, 0, 0, 0, metal);
        for (let j = 0; j < 8; j++)
          box(
            x - s * 0.073,
            0.48 + j * 0.138,
            a,
            0.012,
            0.071,
            0.087,
            "#f8b729",
            0.27,
          );
      }
      rod(s * 1.183, 1.127, z, 0.049, 2.26);
      for (const y of [0.036, 2.208]) rod(s * 1.183, y, z, 0.114, 0.071);
    }
    // Stainless luggage shelves, bench dividers and a continuous row of hand grips.
    for (const z of bays) {
      for (let i = 0; i < 8; i++)
        rod(s * (0.739 + i * 0.116), 1.928, z, 0.021, 2.075, Math.PI / 2);
      rod(s * 0.737, 2.011, z, 0.027, 2.075, Math.PI / 2);
      for (const k of [-1, 1]) {
        const a = z + k * 1.025;
        rod(s * 1.115, 1.926, a, 0.037, 0.924, 0, Math.PI / 2);
        rod(s * 0.441, 1.171, a, 0.038, 2.241);
        rod(s * 0.608, 2.085, a, 0.035, 0.46, 0, s * 0.755);
        for (let j = 0; j < 3; j++)
          rod(s * 0.999, 1.09 + j * 0.126, a, 0.022, 1.108, 0, Math.PI / 2);
      }
    }
    rod(s * 0.331, 2.09, 0, 0.045, 2 * half, Math.PI / 2);
    for (let j = -19; j <= 19; j++) {
      const z = j * 0.446;
      if (j % 4 === 0) rod(s * 0.331, 2.215, z, 0.03, 0.25);
      rod(s * 0.331, 2.073, z, 0.062, 0.034);
      curve(s * 0.331, 1.989, z, 0.037, 0.17, 0.026, "#777d70", 0, 0, 0, metal);
      part(
        loop,
        s * 0.331,
        1.84,
        z,
        0.077,
        0.092,
        0.071,
        steel,
        0,
        0.23 * Math.sin(j * 33),
        0,
        metal,
      );
    }
    curve(s * 1.439, 2.315, 0, 0.64, 0.103, half * 2, ivory, 0, 0, -s * 0.244);
    curve(s * 0.787, 2.335, 0, 0.23, 0.082, half * 2, grey);
    for (let j = -4; j <= 4; j++) {
      curve(
        s * 0.787,
        2.278,
        j * 1.91,
        0.145,
        0.056,
        1.754,
        "#fffeef",
        0,
        0,
        0,
        glow,
      );
      for (const k of [-1, 1])
        rod(s * 0.784 + k * 0.12, 2.302, j * 1.91, 0.021, 1.899, Math.PI / 2);
    }
    base();
  }
  top();
  for (let j = 0; j < 12; j++)
    box(0, 2.407, (j - 5.5) * 1.49, 2.409, 0.101, 1.485, ivory);
  for (let j = -4; j <= 4; j++) {
    const z = j * 1.925;
    cyl(0, 2.264, z, 0.177, 0.171, 0.177, grey);
    for (let i = 1; i <= 7; i++)
      part(
        fanRing,
        0,
        2.068 + i * 0.009,
        z,
        0.037 * i,
        0.037 * i,
        0.25,
        edge,
        Math.PI / 2,
        0,
        0,
        metal,
      );
    for (let i = 0; i < 6; i++)
      box(
        0,
        2.106,
        z,
        0.01,
        0.009,
        0.519,
        edge,
        0,
        (i * Math.PI) / 6,
        0,
        metal,
      );
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      curve(
        0.134 * Math.sin(a),
        2.159,
        z + 0.134 * Math.cos(a),
        0.094,
        0.024,
        0.197,
        grey,
        0,
        a,
        0.25,
        metal,
      );
    }
    cyl(0, 2.11, z, 0.093, 0.086, 0.093, steel, 0, 0, 0, metal);
  }
  for (const k of [-1, 1]) {
    for (const a of [-0.482, 0.482]) rod(a, 2.214, k * 3.14, 0.026, 0.298);
    const z = k * half;
    box(0, 1.181, z, 3.448, 2.371, 0.12, ivory);
    curve(0, 1.027, z - k * 0.07, 1.04, 2.059, 0.062, grey, 0, 0, 0, metal);
    box(0, 1.38, z - k * 0.11, 0.736, 0.936, 0.036, "#39434a");
    for (let i = 0; i < 7; i++)
      rod(0, 1.052 + i * 0.111, z - k * 0.139, 0.018, 0.726, 0, Math.PI / 2);
    box(0, 2.139, z - k * 0.129, 1.37, 0.258, 0.145, "white", 0, 0, 0, display);
    box(0, 1.984, k * 3.14, 1.134, 0.214, 0.071, "white", 0, 0, 0, display);
  }
  base();
}

export function localSeat({ curve, box, cyl, metal, vinyl }, seat) {
  const { x, z, r, c } = seat,
    dir = r % 2 === 0 ? -1 : 1;
  const colour = "#39658a";
  curve(x, 0.438, z, 0.446, 0.114, 0.456, colour, 0, 0, 0, vinyl, seat);
  curve(
    x,
    0.737,
    z + dir * 0.203,
    0.446,
    0.554,
    0.092,
    colour,
    0.091 * dir,
    0,
    0,
    vinyl,
    seat,
  );
  for (let i = 0; i < 6; i++)
    curve(
      x,
      0.547 + i * 0.067,
      z + dir * (0.137 + 0.006 * i),
      0.413,
      0.009,
      0.015,
      "#264862",
    );
  box(x, 0.365, z, 0.448, 0.053, 0.454, grey, 0, 0, 0, metal);
  cyl(
    x,
    1.034,
    z + dir * 0.222,
    0.036,
    0.451,
    0.036,
    steel,
    0,
    0,
    Math.PI / 2,
    metal,
  );
  for (const a of [-0.191, 0.191]) {
    cyl(
      x + a,
      0.373,
      z - dir * 0.232,
      0.018,
      0.017,
      0.018,
      steel,
      Math.PI / 2,
      0,
      0,
      metal,
    );
    cyl(
      x + a,
      0.774,
      z + dir * 0.226,
      0.015,
      0.562,
      0.015,
      steel,
      0,
      0,
      0,
      metal,
    );
  }
  if (c % 3 !== 1) {
    box(x, 0.191, z, 0.053, 0.342, 0.333, steel, 0, 0, 0, metal);
    box(x, 0.034, z, 0.149, 0.052, 0.412, grey, 0, 0, 0, metal);
    for (const a of [-0.148, 0.148])
      for (const b of [-0.054, 0.054])
        cyl(x + b, 0.066, z + a, 0.026, 0.013, 0.026, edge, 0, 0, 0, metal);
  }
}
