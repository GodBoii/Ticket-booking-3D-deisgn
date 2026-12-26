import { courtLights, theatreLights } from "./venueLighting";
import * as T from "three";
import { surface } from "./finishes";

export function auditorium(v) {
  const { box, curve, cyl, top, base, canvas, glow, metal, scene } = v;
  const brass = "#ca995c",
    black = "#100e17",
    velvet = surface("fabric");
  const exit = canvas(256, 92, (c) => {
    c.fillStyle = "#077855";
    c.fillRect(0, 0, 256, 92);
    c.fillStyle = "#dcfff0";
    c.font = "bold 64px Arial";
    c.fillText("EXIT →", 20, 69);
  });
  theatreLights(v);
  const speaker = surface("floor");
  for (const k of [-1, 1]) {
    for (let i = 0; i < 46; i++) {
      const x = k * (5.08 + i * 0.032);
      cyl(
        x,
        3.68,
        -10.76 + 0.083 * Math.sin(i * 0.54),
        0.154,
        7.6,
        0.154,
        "#73152a",
        0,
        0,
        0,
        velvet,
      );
    }
    for (let i = 0; i < 9; i++) {
      const z = i * 1.98 - 10;
      box(k * 6.54, 3.6, z, 0.46, 8.7, 1.975, black);
      for (let j = 0; j < 3; j++) {
        box(
          k * 6.26,
          4,
          z - 0.61 + j * 0.61,
          0.13,
          7.9,
          0.593,
          j === 1 ? "#50212d" : "#381b27",
          0,
          0,
          0,
          velvet,
        );
      }
      for (const dx of [-1, 1])
        box(
          k * 6.17,
          4,
          z + dx * 0.92,
          0.077,
          7.91,
          0.022,
          brass,
          0,
          0,
          0,
          metal,
        );
      if (i === 1) {
        box(k * 6.14, 1.16, z, 0.14, 2.34, 1.45, black);
        box(k * 6.05, 1.08, z, 0.05, 0.046, 1.25, brass, 0, 0, 0, metal);
        box(k * 6.02, 2.58, z, 0.016, 0.235, 0.68, "white", 0, 0, 0, exit);
      }
      if (i % 2 === 0) {
        curve(k * 6.08, 5.56, z, 0.434, 0.83, 0.59, black, 0, 0, -k * 0.19);
        box(
          k * 5.859,
          5.512,
          z,
          0.02,
          0.745,
          0.533,
          "#282631",
          0,
          0,
          -k * 0.19,
          speaker,
        );
      } else {
        box(k * 6.135, 4.12, z, 0.129, 1.06, 0.29, brass, 0, 0, 0, metal);
        for (const d of [-1, 1])
          cyl(
            k * 6.034,
            4.12,
            z + d * 0.082,
            0.056,
            0.877,
            0.056,
            "#ffcb84",
            0,
            0,
            0,
            glow,
          );
        const light = new T.PointLight(0xff9044, 6.4, 4.2);
        light.position.set(k * 5.84, 4.12, z);
        scene.add(light);
      }
    }
    for (let i = 0; i < 3; i++) {
      box(k * (5.98 - i * 0.16), 7.5 + i * 0.16, -2, 0.38, 0.24, 18, black);
      box(
        k * (5.8 - i * 0.16),
        7.41 + i * 0.16,
        -2,
        0.033,
        0.037,
        18,
        "#ffa94e",
        0,
        0,
        0,
        glow,
      );
    }
  }
  box(0, 3.7, -11.47, 14, 8.6, 0.32, black);
  for (let j = 0; j < 3; j++)
    box(0, 0.08 + j * 0.114, -10.1 - j * 0.29, 10.55, 0.151, 1.32, black);
  const wash = new T.PointLight(0xa6caff, 21, 14);
  wash.position.set(0, 3, -9.3);
  scene.add(wash);
  top();
  box(0, 4, 7.39, 13, 9, 0.37, black);
  box(0, 5.65, 7.17, 3, 0.69, 0.21, "#2a2b35");
  cyl(0, 5.65, 7.04, 0.2, 0.16, 0.2, "#edf6ff", 1.57, 0, 0, glow);
  box(0, 8.2, 0, 14, 0.38, 25, black);
  for (let j = -5; j <= 3; j++) {
    box(0, 7.94, 2 * j, 12.4, 0.16, 1.94, "#24212c", 0, 0, 0, velvet);
    for (const k of [-1, 1]) {
      box(k * 3.64, 7.84, j * 2, 0.69, 0.12, 0.67, "#0f0f14", 0, 0, 0, speaker);
      cyl(
        k * 4.54,
        7.819,
        j * 2,
        0.092,
        0.095,
        0.092,
        "#ffe9b4",
        0,
        0,
        0,
        glow,
      );
    }
  }
  base();
}

export function stadium(v, football, distance, a, b, section) {
  const { box, cyl, metal, canvas, glow, part } = v;
  const height = football ? 15 : 11;
  const steel = "#acb5bf",
    dark = "#1d2531";
  const ribbon = canvas(1024, 96, (c) => {
    c.fillStyle = football ? "#74142c" : "#123773";
    c.fillRect(0, 0, 1024, 96);
    c.fillStyle = "white";
    c.font = "bold 49px Arial";
    c.textAlign = "center";
    c.fillText(
      football
        ? "C R E S C E N T    /    F O O T B A L L"
        : "H A R B O U R    /    A R E N A",
      512,
      66,
    );
  });
  for (let side = 0; side < 4; side++) {
    if (side === [1, 3, 0, 2][section]) v.rear();
    else v.bowl();
    const along = side < 2,
      k = side % 2 ? 1 : -1,
      span = (along ? a : b) + (football ? 16 : 10),
      reach = (along ? b : a) + (football ? 16 : 10);
    const block = (u, y, r, w, h, d, color, m, tilt = 0) =>
      box(
        along ? u : k * r,
        y,
        -distance + (along ? k * r : u),
        along ? w : d,
        h,
        along ? d : w,
        color,
        along ? -tilt : 0,
        0,
        along ? 0 : tilt,
        m,
      );
    const count = Math.ceil(span / 4);
    for (let i = -count; i < count; i++) {
      const u = ((i + 0.5) * span) / count,
        w = span / count;
      block(u, height - 2, reach + 2, w, 3.15, 0.4, dark);
      block(
        u,
        height - 2,
        reach + 1.75,
        w - 0.18,
        1.88,
        0.15,
        i % 3 ? "#425365" : "#b59972",
        metal,
      );
      block(u, height - 3.26, reach + 1.5, w, 0.63, 0.32, "white", ribbon);
      block(u, height, reach - 3, w, 0.22, 7, "#535969", metal);
      for (let j = 0; j < 4; j++) {
        const p = u + ((j - 1.5) * w) / 4;
        block(
          p,
          height - 0.68,
          reach - 5,
          1.38,
          0.078,
          0.086,
          steel,
          metal,
          j % 2 ? 0.76 : -0.76,
        );
      }
      for (const y of [height - 0.22, height - 1.15])
        block(u, y, reach - 5, w, 0.093, 0.128, steel, metal);
      block(u, height - 0.63, reach - 4, 0.13, 0.16, 6.4, steel, metal);
      if (i % 2 === 0) {
        block(u, height - 1.38, reach - 5, 2.81, 0.7, 0.34, dark);
        for (let j = -4; j <= 4; j++)
          for (let row of [-1, 1])
            block(
              u + j * 0.298,
              height - 1.38 + row * 0.145,
              reach - 5.19,
              0.224,
              0.223,
              0.09,
              "#fffde9",
              glow,
            );
      }
    }
  }
  v.bowl();
  if (!football) {
    courtLights(v.bowlGroup, distance);
    v.top();
    for (let j = -6; j <= 6; j++) {
      for (const dy of [0, 1.1])
        box(
          0,
          15.65 + dy,
          -distance + j * 3.6,
          62,
          0.117,
          0.145,
          steel,
          0,
          0,
          0,
          metal,
        );
      for (let i = -14; i <= 14; i++)
        box(
          i * 2,
          16.2,
          -distance + j * 3.6,
          2.32,
          0.092,
          0.107,
          steel,
          0,
          0,
          i % 2 ? 0.51 : -0.51,
          metal,
        );
    }
    for (const k of [-1, 1]) {
      box(0, 13.2, -distance + k * 6, 34, 0.16, 0.18, steel, 0, 0, 0, metal);
      for (let i = -7; i <= 7; i++) {
        cyl(
          i * 2,
          14.47,
          -distance + k * 6,
          0.037,
          2.75,
          0.037,
          steel,
          0,
          0,
          0,
          metal,
        );
        cyl(i * 2, 13, -distance + k * 6, 0.46, 0.43, 0.46, dark);
        cyl(
          i * 2,
          12.77,
          -distance + k * 6,
          0.4,
          0.044,
          0.4,
          "#fff7df",
          0,
          0,
          0,
          glow,
        );
      }
    }
    v.bowl();
  }
  if (football) {
    const score = canvas(1024, 352, (c) => {
      c.fillStyle = "#101d38";
      c.fillRect(0, 0, 1024, 352);
      c.textAlign = "center";
      c.fillStyle = "#ffd69b";
      c.font = "bold 48px Arial";
      c.fillText("C R E S C E N T    •    00:00", 512, 77);
      c.fillStyle = "white";
      c.font = "bold 100px Arial";
      c.fillText("HOME   0 – 0   AWAY", 512, 235);
    });
    for (const k of [-1, 1]) {
      box(0, 15.4, -distance + k * 50, 18, 6.7, 0.57, dark);
      box(
        0,
        15.4,
        -distance + k * 49.68,
        17.4,
        6,
        0.045,
        "white",
        0,
        k > 0 ? Math.PI : 0,
        0,
        score,
      );
      for (const j of [-1, 1]) {
        const x = j * 62,
          z = -distance + k * 42;
        cyl(x, 16, z, 0.51, 20, 0.51, steel, 0, 0, 0, metal);
        box(x, 25, z, 8, 4, 0.48, dark, 0, -j * k * 0.68);
        for (let r = -2; r <= 2; r++)
          for (let i = -5; i <= 5; i++) {
            box(
              x + i * 0.53 - j * 0.29,
              25 + r * 0.74,
              z + i * 0.43 * j * k - k * 0.36,
              0.52,
              0.54,
              0.17,
              "#fffce5",
              0,
              -j * k * 0.68,
              0,
              glow,
            );
          }
      }
    }
  }
  // Low perimeter boards and technical areas leave the first row clear.
  for (const k of [-1, 1]) {
    const edge = football ? 36 : 9;
    for (let i = -5; i <= 5; i++) {
      const x = (football ? 9.6 : 2.7) * i;
      const z = -distance + k * edge;
      box(x, -0.436, z, football ? 9.55 : 2.66, 0.79, 0.14, dark);
      for (const h of [-0.1, -0.69])
        box(
          x,
          h,
          z + k * 0.079,
          football ? 9.55 : 2.66,
          0.036,
          0.022,
          steel,
          0,
          0,
          0,
          metal,
        );
      for (let j = -1; j <= 1; j++)
        box(
          x + j * (football ? 3.1 : 0.8),
          -0.51,
          z + k * 0.194,
          0.061,
          0.86,
          0.062,
          steel,
          -k * 0.31,
          0,
          0,
          metal,
        );
      box(
        x,
        -0.436,
        z - k * 0.081,
        football ? 9.48 : 2.61,
        0.709,
        0.018,
        "white",
        0,
        k > 0 ? Math.PI : 0,
        0,
        ribbon,
      );
    }
    for (let i = -3; i <= 3; i++) {
      const x = k * (football ? 55 : 16.3),
        z = -distance + i * (football ? 9 : 2.5);
      box(x, -0.419, z, 0.17, 0.82, football ? 8.94 : 2.43, dark);
      box(
        x - k * 0.093,
        -0.419,
        z,
        0.021,
        0.721,
        football ? 8.88 : 2.39,
        "white",
        0,
        0,
        0,
        ribbon,
      );
    }
  }
  const net =
    !football && new T.CylinderGeometry(0.22, 0.127, 0.43, 16, 6, true);
  const mesh = !football && new T.MeshBasicMaterial({ wireframe: true });
  for (const k of [-1, 1]) {
    if (!football) {
      for (const j of [-1, 1]) {
        box(k * 12.75, 2.74, -distance + j * 0.91, 0.071, 1.1, 0.036, "white");
        box(k * 12.75, 2.74 + j * 0.53, -distance, 0.071, 0.036, 1.82, "white");
      }
      part(net, k * 12.48, 2.019, -distance, 1, 1, 1, "white", 0, 0, 0, mesh);
      for (const j of [-1, 1]) {
        box(
          k * 12.69,
          2.64,
          -distance + j * 0.394,
          0.028,
          0.66,
          0.043,
          "#cc3827",
        );
        box(
          k * 12.69,
          2.64 + j * 0.31,
          -distance,
          0.028,
          0.044,
          0.82,
          "#cc3827",
        );
      }
    } else {
      for (const side of [-1, 1]) {
        const x = k * 52.52,
          z = -distance + side * 34;
        cyl(x, -0.004, z, 0.048, 1.67, 0.048, "white");
        box(x + 0.18, 0.67, z, 0.41, 0.27, 0.017, "#ffba29");
        for (let r = 0; r <= 16; r++)
          box(
            x + k * 0.65,
            -0.8 + r * 0.15,
            -distance + side * 3.65,
            1.3,
            0.012,
            0.012,
            "white",
          );
      }
    }
  }
}
