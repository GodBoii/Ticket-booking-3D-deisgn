import { surface, vehicleFinish } from "./finishes";
import * as T from "three";
import { trips } from "./data";

const trim = "#83909b",
  white = "#f4f1e9",
  ink = "#23303b",
  navy = "#1a3759";

function upholstery({ canvas, scan }) {
  const { map } = canvas(512, 512, (c) => {
    c.fillStyle = "#e1e7ed";
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 512; i += 4) {
      c.fillStyle = "rgba(4,18,46,.19)";
      c.fillRect(i, 0, 1, 512);
      c.fillRect(0, i, 512, 1);
    }
    for (let i = -1; i < 9; i++)
      for (let j = -1; j < 13; j++) {
        const x = i * 64 + (j % 2) * 32,
          y = j * 44;
        c.strokeStyle = ["#fff6db", "#76acc5", "#a3cad6"][(i + j + 6) % 3];
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + 9, y - 6);
        c.lineTo(x + 18, y);
        c.stroke();
      }
  });
  const textile = scan("velour_velvet");
  textile.map = map;
  return textile;
}

export function expressCabin(v, model, train) {
  const { part, box, curve, cyl, metal, glow, top, base, canvas } = v;
  const half = 7.32;
  v.weave = upholstery(v);
  const display = canvas(1024, 200, (c) => {
    c.fillStyle = "#111f28";
    c.fillRect(0, 0, 1024, 200);
    c.fillStyle = "#ffc052";
    c.textAlign = "center";
    c.font = "bold 87px Arial";
    c.fillText(trips[1][model.trip].toUpperCase(), 512, 102, 951);
    c.fillStyle = "#f4f3ed";
    c.font = "43px Arial";
    c.fillText("VANDE BHARAT EXPRESS", 512, 169);
  });
  const cover = canvas(512, 176, (c) => {
    c.fillStyle = "#cceaf6";
    c.fillRect(0, 0, 512, 176);
    c.fillStyle = "#204175";
    c.font = "italic bold 54px Arial";
    c.textAlign = "center";
    c.fillText("Vande Bharat", 256, 86);
    c.fillStyle = "#ee9132";
    c.fillRect(116, 103, 280, 4);
    c.fillStyle = "#16855d";
    c.fillRect(116, 114, 280, 4);
  });
  v.cover = cover;
  v.instructions = canvas(512, 104, (c) => {
    c.fillStyle = "#f6f2e8";
    c.fillRect(0, 0, 512, 104);
    c.fillStyle = "#2b4658";
    c.textAlign = "center";
    c.font = "bold 32px Arial";
    c.fillText("वंदे भारत   VANDE BHARAT", 256, 42);
    c.font = "26px Arial";
    c.fillText("Lift latch to open tray", 256, 82);
  });
  coachCutaway(v, train, half);
  const carpet = surface("carpet");
  const glazing = new T.MeshStandardMaterial({
    transparent: true,
    opacity: 0.105,
    roughness: 0.15,
    metalness: 0.32,
    depthWrite: false,
  });
  const anodised = surface("steel");
  box(0, -0.08, 0, 3.344, 0.16, half * 2, "#747882", 0, 0, 0, carpet);
  box(0, 0.004, 0, 0.709, 0.009, half * 2, "#545d68", 0, 0, 0, carpet);
  for (const s of [-1, 1]) {
    const x = s * 1.592;
    box(s * 0.348, 0.009, 0, 0.023, 0.008, half * 2, "#c1c5be");
    box(x, 0.272, 0, 0.133, 0.56, half * 2, "#c8c9c4");
    box(x, 0.07, 0, 0.158, 0.123, half * 2, trim);
    top();
    box(x, 0.616, 0, 0.147, 0.211, half * 2, white);
    curve(x, 0.747, 0, 0.195, 0.072, half * 2, trim);
    box(x, 2.011, 0, 0.159, 0.619, half * 2, white);
    for (let r = 0; r < model.rows; r++) {
      const z = model.seats[r * model.cols].z;
      box(x, 1.237, z, 0.008, 0.932, 1.01, "#538296", 0, 0, 0, glazing);
      for (const d of [-0.39, 0.39])
        curve(
          x - s * 0.095,
          1.653,
          z + d,
          0.031,
          0.042,
          0.049,
          trim,
          0,
          0,
          0,
          anodised,
        );
      const row = canvas(512, 100, (c) => {
        c.fillStyle = "#17385c";
        c.fillRect(0, 0, 512, 100);
        c.fillStyle = "white";
        c.textAlign = "center";
        c.font = "bold 74px Arial";
        const seats = model.seats.slice(
          r * model.cols + (s < 0 ? 0 : 2),
          r * model.cols + (s < 0 ? 2 : 4),
        );
        c.fillText(seats.map((a) => a.id).join("    •    "), 256, 76);
      });
      box(s * 0.778, 1.912, z, 0.009, 0.073, 0.355, "white", 0, 0, 0, row);
      // Deep window reveals, seals, roller blinds and aluminium shelf supports.
      for (const k of [-1, 1]) {
        box(x, 1.251, z + k * 0.566, 0.183, 1.051, 0.09, white);
        curve(x - s * 0.011, 1.26, z + k * 0.512, 0.128, 1.034, 0.037, ink);
        curve(x - s * 0.008, 1.254 + k * 0.476, z, 0.138, 0.049, 1.049, ink);
      }
      curve(x - s * 0.039, 1.725, z, 0.119, 0.102, 1.083, "#d5d1bf");
      box(x - s * 0.092, 1.671, z, 0.034, 0.019, 1.061, steelColor);
      if (r % 2 === 0) {
        curve(s * 1.19, 1.897, z - 0.586, 0.719, 0.059, 0.048, trim);
        curve(
          s * 1.366,
          2.118,
          z - 0.586,
          0.071,
          0.652,
          0.046,
          trim,
          0,
          0,
          -s * 0.68,
        );
      }
      for (let n = 0; n < 2; n++) {
        const a = s * (0.974 + n * 0.292);
        cyl(a, 1.854, z + 0.134, 0.085, 0.034, 0.085, steelColor);
        cyl(a, 1.835, z + 0.134, 0.052, 0.011, 0.052, "#ffecbe", 0, 0, 0, glow);
        box(a, 1.848, z + 0.24, 0.039, 0.012, 0.047, ink);
      }
      if ((r + (s === 1 ? 1 : 0)) % 3 === 0) {
        const c = ["#733834", "#38526a", "#b48852", "#3f4246"][r % 4];
        curve(s * 1.17, 2.078, z, 0.471, 0.316, 0.687, c);
        for (let j = -2; j <= 2; j++)
          curve(s * 0.931, 2.058, z + j * 0.101, 0.021, 0.212, 0.042, c);
        curve(s * 0.915, 2.114, z, 0.026, 0.038, 0.178, ink);
        for (const k of [-1, 1])
          cyl(
            s * 0.979,
            1.967,
            z + k * 0.342,
            0.067,
            0.059,
            0.067,
            ink,
            Math.PI / 2,
          );
      }
    }
    for (let k = 0; k < 5; k++)
      cyl(
        s * (0.887 + k * 0.122),
        1.934,
        0,
        0.021,
        2 * half,
        trim,
        Math.PI / 2,
        0,
        0,
        metal,
      );
    curve(s * 1.168, 1.899, 0, 0.73, 0.067, 2 * half, "#b5c3cb");
    curve(s * 0.819, 1.913, 0, 0.078, 0.108, 2 * half, white);
    cyl(
      s * 0.819,
      2.008,
      0,
      0.035,
      2 * half,
      0.035,
      trim,
      Math.PI / 2,
      0,
      0,
      metal,
    );
    curve(s * 1.34, 2.336, 0, 0.71, 0.161, half * 2, white, 0, 0, -s * 0.283);
    box(s * 0.718, 2.36, 0, 0.285, 0.076, half * 2, trim);
    box(s * 0.715, 2.307, 0, 0.158, 0.035, half * 2, "#fffae4", 0, 0, 0, glow);
    for (let j = 0; j < 6; j++)
      box(s * (0.943 + j * 0.04), 2.325, 0, 0.012, 0.079, half * 2, ink);
    base();
  }
  top();
  for (let j = 0; j < 6; j++)
    curve(0, 2.438, (j - 2.5) * 2.44, 2.44, 0.116, 2.435, white);
  for (const s of [-1, 1]) {
    v.bowl();
    box(0, 1.21, s * half, 3.256, 2.43, 0.081, white);
    top();
    const extension = s < 0 ? 1.08 : 0.56;
    const z = s * (half + extension);
    const mid = s * (half + extension / 2);
    box(0, 1.21, z, 3.256, 2.43, 0.081, white);
    box(0, -0.04, mid, 3.25, 0.08, extension, "#747882");
    box(0, 2.435, mid, 3.25, 0.1, extension, white);
    for (const k of [-1, 1])
      box(k * 1.59, 1.21, mid, 0.13, 2.43, extension, white);
    curve(0, 1.022, z - s * 0.062, 1.105, 2.075, 0.11, trim);
    curve(0, 1.017, z - s * 0.112, 0.983, 2.012, 0.055, "#d8dad6");
    curve(0, 1.27, z - s * 0.151, 0.805, 1.217, 0.043, "#304757");
    box(0, 1.247, z - s * 0.178, 0.79, 0.068, 0.012, "#95abb8");
    box(0, 2.216, z - s * 0.08, 1.28, 0.251, 0.054, "white", 0, 0, 0, display);
    for (const k of [-1, 1]) {
      curve(k * 1.077, 1.203, z - s * 0.061, 0.893, 2.262, 0.09, "#e4ded3");
      cyl(
        k * 0.71,
        1.149,
        z - s * 0.185,
        0.044,
        1.498,
        0.044,
        trim,
        0,
        0,
        0,
        metal,
      );
      curve(k * 1.144, 0.67, z - s * 0.131, 0.661, 0.352, 0.082, navy);
      curve(k * 1.144, 0.67, z - s * 0.168, 0.622, 0.311, 0.056, white);
    }
  }
  base();
}
const steelColor = "#66737e";

export function expressSeat(
  { curve, box, cyl, metal, weave, cover, instructions },
  s,
) {
  const { x, z, premium } = s;
  const cloth = premium ? "#ae5630" : "#2a547b";
  const pad = (a, y, d, w, h, l, rx = 0, ry = 0) =>
    curve(x + a, y, z + d, w, h, l, cloth, rx, ry, 0, weave, s);
  cyl(x, 0.125, z, 0.276, 0.234, 0.276, trim, 0, 0, 0, metal);
  curve(x, 0.058, z, 0.49, 0.086, 0.397, ink);
  curve(x, 0.311, z, 0.593, 0.135, 0.51, ink);
  pad(0, 0.432, -0.063, 0.583, 0.159, 0.547);
  curve(x, 0.844, z + 0.271, 0.605, 0.992, 0.132, "#343f4d", 0.153);
  pad(0, 1.111, 0.345, 0.582, 0.423, 0.086, 0.153);
  pad(0, 0.856, 0.199, 0.599, 0.991, 0.182, 0.153);
  pad(0, 1.239, 0.224, 0.559, 0.277, 0.195, 0.153);
  curve(x, 1.318, z + 0.304, 0.484, 0.16, 0.259, "#cceaf6", 0.153);
  box(x, 1.302, z + 0.439, 0.453, 0.141, 0.008, "white", 0.153, 0, 0, cover);
  for (const k of [-1, 1]) {
    pad(k * 0.247, 1.177, 0.153, 0.102, 0.315, 0.194, 0.16, k * 0.25);
    curve(x + k * 0.308, 0.475, z + 0.08, 0.052, 0.268, 0.111, trim, -0.14);
    curve(x + k * 0.311, 0.635, z - 0.017, 0.076, 0.068, 0.478, ink);
    curve(x + k * 0.31, 0.596, z - 0.023, 0.069, 0.024, 0.448, trim);
    curve(
      x + k * 0.245,
      0.794,
      z + 0.351,
      0.033,
      0.274,
      0.044,
      steelColor,
      0.14,
    );
    cyl(
      x + k * 0.246,
      0.671,
      z + 0.341,
      0.049,
      0.041,
      0.049,
      ink,
      0,
      0,
      Math.PI / 2,
      metal,
    );
  }
  curve(x, 0.894, z + 0.361, 0.498, 0.413, 0.061, "#a9aca8", 0.153);
  curve(x, 0.895, z + 0.379, 0.479, 0.388, 0.058, "#efeee7", 0.153);
  curve(x, 0.894, z + 0.412, 0.418, 0.329, 0.011, "#d8d7cf", 0.153);
  box(
    x,
    0.974,
    z + 0.433,
    0.185,
    0.038,
    0.004,
    "white",
    0.153,
    0,
    0,
    instructions,
  );
  for (const k of [-1, 1]) {
    cyl(
      x + k * 0.219,
      0.694,
      z + 0.374,
      0.027,
      0.024,
      0.027,
      trim,
      1.57,
      0,
      0,
      metal,
    );
    box(
      x + k * 0.215,
      0.532,
      z + 0.349,
      0.014,
      0.121,
      0.016,
      trim,
      0.155,
      0,
      0,
      metal,
    );
    box(x + k * 0.215, 0.805, z + 0.404, 0.008, 0.093, 0.006, "#7a8280", 0.153);
  }
  curve(x, 1.088, z + 0.441, 0.099, 0.046, 0.034, ink, 0.14);
  for (const k of [-1, 1])
    cyl(
      x + k * 0.203,
      0.744,
      z + 0.406,
      0.016,
      0.009,
      0.016,
      trim,
      Math.PI / 2,
      0,
      0,
      metal,
    );
  curve(x, 0.533, z + 0.308, 0.456, 0.181, 0.067, ink, 0.153);
  box(x - 0.047, 0.622, z + 0.332, 0.263, 0.075, 0.015, "#f4dfba", 0.12);
  box(x - 0.047, 0.642, z + 0.342, 0.212, 0.016, 0.007, "#984025", 0.12);
  for (let j = 0; j < 6; j++)
    box(x, 0.463 + j * 0.025, z + 0.347, 0.445, 0.009, 0.013, steelColor);
  curve(x, 0.205, z + 0.347, 0.353, 0.053, 0.129, ink, -0.336);
}

export function coachCutaway(v, train, half) {
  const { part, box, base, metal } = v;
  // Keep the actual nose, trucks and end doors in the cutaway.
  v.bowl();
  train?.traverse((o) => {
    if (!o.isMesh) return;
    const mat = vehicleFinish(o.material.clone());
    mat.clipIntersection = true;
    mat.clipShadows = true;
    mat.clippingPlanes = [
      new T.Plane(new T.Vector3(0, 0, 1), -half),
      new T.Plane(new T.Vector3(0, 0, -1), -half),
      new T.Plane(new T.Vector3(0, -1, 0), 0.52),
    ];
    part(
      o.geometry.clone().applyMatrix4(o.matrixWorld),
      0,
      0,
      0,
      1,
      1,
      1,
      "white",
      0,
      0,
      0,
      mat,
    );
  });
  for (const x of [-0.873, 0.873])
    box(x, -1.408, 0, 0.085, 0.134, 32, trim, 0, 0, 0, metal);
  for (let j = -25; j <= 25; j++)
    box(0, -1.537, j * 0.625, 2.76, 0.126, 0.256, "#918f86");
  base();
}
