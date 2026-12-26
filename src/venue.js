import { auditorium, stadium } from "./venueDetails";
import { surface } from "./finishes";
import * as T from "three";
export function venue(v, t, model) {
  const { box, curve, photo, glow, top, base, canvas, sign, part, cyl, scene } =
    v;
  const dark = "#171a25",
    steel = "#535768",
    warm = "#ffce8e";
  const cinema = t === 7,
    concert = t === 6,
    football = t === 4;
  const pitch = model.seats[model.cols].z - model.seats[0].z;
  const floorSurface = cinema
    ? v.scan("velour_velvet")
    : concert
      ? surface("stone")
      : v.scan("concrete_floor_02");
  const width = cinema ? 12.6 : 14;
  for (let r = 0; r < model.rows; r++) {
    const { z, y } = model.seats[r * model.cols];
    box(
      0,
      y / 2 - 0.28,
      z,
      width,
      y + 0.55,
      pitch + 0.004,
      cinema ? "#421b29" : "#777880",
      0,
      0,
      0,
      floorSurface,
    );
    for (let x of [0, width / 2 - 0.35, -width / 2 + 0.35]) {
      box(
        x,
        y - 0.155,
        z - pitch * 0.603,
        0.65,
        0.156,
        pitch * 0.22,
        cinema ? "#311524" : "#616269",
        0,
        0,
        0,
        floorSurface,
      );
      for (const j of [0, 1]) {
        box(
          x,
          y - 0.076 * j,
          z - pitch * (0.5 + 0.21 * j),
          0.66,
          0.022,
          0.067,
          cinema ? "#b78753" : "#f1c16e",
          0,
          0,
          0,
          v.metal,
        );
        for (const k of [-1, 1])
          box(
            x + k * 0.237,
            y + 0.011 - 0.076 * j,
            z - pitch * (0.5 + 0.21 * j),
            0.123,
            0.016,
            0.025,
            warm,
            0,
            0,
            0,
            glow,
          );
      }
      if (!cinema && x !== 0) {
        cyl(x, y + 0.481, z, 0.052, 0.98, 0.052, "#bbc4cf", 0, 0, 0, v.metal);
        cyl(
          x,
          y + 0.95,
          z,
          0.062,
          Math.hypot(pitch, 0.42),
          0.062,
          "#c5ccd2",
          Math.atan2(pitch, 0.42),
          0,
          0,
          v.metal,
        );
        cyl(x, y + 0.04, z, 0.168, 0.053, 0.168, steel, 0, 0, 0, v.metal);
      }
    }
  }
  if (!concert) {
    if (cinema) top();
    const back = model.seats.at(-1),
      edge = back.z + pitch * 0.5;
    const rail = cinema ? "#aa7b48" : "#acb8c0";
    for (let i = -6; i <= 6; i++) {
      const x = (i * (width - 0.28)) / 12;
      cyl(x, back.y + 0.55, edge, 0.045, 1.1, 0.045, rail, 0, 0, 0, v.metal);
      cyl(
        x,
        back.y + 0.039,
        edge,
        0.135,
        0.069,
        0.135,
        steel,
        0,
        0,
        0,
        v.metal,
      );
    }
    for (const h of [0.36, 0.7, 1.1])
      cyl(
        0,
        back.y + h,
        edge,
        0.048,
        width,
        0.048,
        rail,
        0,
        0,
        Math.PI / 2,
        v.metal,
      );
    for (const k of [-1, 1]) {
      box(
        k * (width / 2 - 0.15),
        back.y / 2 - 0.28,
        edge + 0.035,
        0.24,
        back.y + 0.55,
        0.14,
        steel,
        0,
        0,
        0,
        v.metal,
      );
    }
    for (let j = 0; j <= back.y; j += 0.48)
      box(0, j - 0.24, edge + 0.018, width, 0.021, 0.031, steel);
    if (cinema) base();
  }
  if (cinema || concert) {
    const festival = concert
      ? canvas(1024, 440, (c, w, h) => {
          const g = c.createLinearGradient(0, 0, w, h);
          g.addColorStop(0, "#311260");
          g.addColorStop(0.6, "#cc206f");
          g.addColorStop(1, "#340d51");
          c.fillStyle = g;
          c.fillRect(0, 0, w, h);
          c.lineWidth = 2;
          for (let j = 0; j < 70; j++) {
            c.strokeStyle = "rgba(255,170,245,.52)";
            c.beginPath();
            for (let i = 0; i < w; i += 5)
              c.lineTo(i, 125 + j * 3 + 99 * Math.sin(i * 0.009 + j * 0.055));
            c.stroke();
          }
          c.fillStyle = "white";
          c.font = "bold 78px Arial";
          c.textAlign = "center";
          c.fillText("S O U N D W A V E", 512, 249);
        })
      : null;
    const Z = cinema ? -11 : -22,
      W = cinema ? 10 : 14;
    box(0, -0.29, Z / 2, cinema ? 13 : 37, 0.5, -Z + 3, dark);
    box(0, 3.6, Z - 0.3, W + 0.55, 6.2, 0.48, "#080815");
    box(
      0,
      3.6,
      Z,
      W,
      5.6,
      0.06,
      "white",
      0,
      0,
      0,
      cinema ? photo(1) : festival,
    );
    if (cinema) {
      auditorium(v);
    } else {
      box(0, 6, Z - 2, 39, 15, 0.41, dark);
      box(0, 0.18, Z + 2, 22, 0.8, 6, dark);
      box(0, 0.18, Z + 7, 2.9, 0.8, 7, dark);
      for (let k of [-1, 1]) {
        box(0, 0.6, Z + 5, 22, 0.06, 0.1, "#ff7ee6", 0, 0, 0, glow);
        box(k * 1.45, 0.59, Z + 7, 0.08, 0.05, 7, "#9567ff", 0, 0, 0, glow);
        box(k * 9, 4, Z + 1, 3.2, 7, 0.2, "white", 0, 0, 0, festival);
        for (let u = 0; u < 8; u++) {
          const height = 1.35 + u * 0.62;
          box(k * 11.07, height, Z + 1.7, 0.69, 0.58, 0.62, "#060610");
          box(k * 11.07, height, Z + 2.02, 0.61, 0.02, 0.018, "#7a7297");
        }
        box(k * 7.46, 4, Z, 0.2, 8, 0.2, steel);
        box(0, 7.88, Z, 23, 0.18, 0.2, steel);
        for (let j = 0; j < 10; j++) {
          const angle = k * (0.13 + j * 0.103),
            color = j % 2 ? "#ff4bad" : "#9a7bff";
          const cone = new T.ConeGeometry(1.05, 22, 20, 1, true);
          const mat = new T.MeshBasicMaterial({
            color,
            transparent: true,
            opacity: 0.095,
            depthWrite: false,
            blending: T.AdditiveBlending,
            side: T.DoubleSide,
          });
          part(
            cone,
            k * (j + 1) + 11 * Math.sin(angle),
            7 + 11 * Math.cos(angle) * 0.83,
            Z + 1 + 6 * Math.cos(angle),
            1,
            1,
            1,
            "white",
            Math.PI + 0.58,
            0,
            angle,
            mat,
          );
          cyl(k * (j + 1), 7, Z + 1, 0.38, 0.42, 0.38, color, 1.57, 0, 0, glow);
        }
        for (let r = 0; r < 12; r++)
          for (let j = 0; j < 17; j++) {
            const x = k * (2.3 + j * 0.68),
              z = -17 + r * 0.95;
            curve(x, 0.64, z, 0.54, 0.59, 0.132, "#381e47");
            box(x, 0.36, z - 0.17, 0.51, 0.092, 0.39, "#261532");
            box(x, 0.17, z - 0.16, 0.29, 0.36, 0.22, "#12101e");
          }
        const lamp = new T.PointLight(k > 0 ? 0x902fff : 0xff167c, 186, 24);
        lamp.position.set(k * 5, 4, -16);
        scene.add(lamp);
        for (let i = 0; i < 6; i++) {
          box(
            k * (2 + i * 1.58),
            0.84,
            -17.58,
            1.1,
            0.48,
            0.67,
            "#100f15",
            -0.11,
          );
          box(
            k * (2 + i * 1.58),
            1.05,
            -17.57,
            0.74,
            0.045,
            0.5,
            "#212035",
            -0.11,
          );
        }
      }
    }
    if (cinema) return;
  }
  v.bowl();
  const distance = football ? 43 : concert ? 16 : 17;
  const a = football ? 58 : concert ? 22 : 20,
    b = football ? 38 : concert ? 13 : 12;
  if (!concert) stadium(v, football, distance, a, b, model.section);
  box(
    0,
    -1.5,
    -distance,
    2 * a + 32,
    1,
    2 * b + 32,
    football ? "#245832" : "#102751",
    0,
    0,
    0,
    floorSurface,
  );
  if (!football && !concert) {
    top();
    box(0, 9.2, -distance, 4.8, 2.5, 4.8, "#080b16");
    const score = canvas(640, 240, (c, w, h) => {
      c.fillStyle = "#131e3b";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "white";
      c.font = "bold 46px Arial";
      c.textAlign = "center";
      c.fillText("HOME        00:00        AWAY", 320, 68);
      c.font = "bold 116px Arial";
      c.fillStyle = "#ffab41";
      c.fillText("00      00", 320, 194);
    });
    for (const k of [-1, 1]) {
      box(
        0,
        9.2,
        -distance + k * 2.43,
        4.76,
        2.35,
        0.06,
        "white",
        0,
        k < 0 ? Math.PI : 0,
        0,
        score,
      );
      box(
        k * 2.43,
        9.2,
        -distance,
        4.76,
        2.35,
        0.06,
        "white",
        0,
        (k * Math.PI) / 2,
        0,
        score,
      );
      cyl(k * 1.25, 13.5, -distance, 0.12, 7, 0.12, steel);
    }
    v.bowl();
  }
  if (!concert) {
    const w = football ? 105 : 28,
      h = football ? 68 : 15;
    const floor = canvas(2048, 1200, (ctx, W, H) => {
      ctx.scale(W / w, H / h);
      ctx.fillStyle = football ? "#558839" : "#dcb481";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < (football ? 14 : 92); i++) {
        ctx.fillStyle = i % 2 ? "#ffffff19" : "#1500000a";
        ctx.fillRect(
          (w * i) / (football ? 14 : 92),
          0,
          w / (football ? 14 : 92),
          h,
        );
      }
      let seed = 813;
      const random = () =>
        (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
      for (let i = 0; i < 28000; i++) {
        ctx.fillStyle = random() > 0.5 ? "#ffffff18" : "#00000014";
        ctx.fillRect(
          random() * w,
          random() * h,
          football ? 0.17 : 0.16,
          football ? 0.13 : 0.009,
        );
      }
      if (!football) {
        for (let i = 0; i < 92; i++)
          for (let j = 0; j < 13; j++) {
            ctx.fillStyle = (i + j) % 3 ? "#69371319" : "#ffeba62b";
            ctx.fillRect(
              (i * w) / 92,
              (j + (i % 3) * 0.3) * 1.32,
              w / 92 - 0.008,
              1.303,
            );
          }
      }
      ctx.lineWidth = football ? 0.19 : 0.08;
      ctx.strokeStyle = "#fff";
      ctx.strokeRect(0.1, 0.1, w - 0.2, h - 0.2);
      ctx.beginPath();
      ctx.moveTo(w / 2, 0);
      ctx.lineTo(w / 2, h);
      ctx.stroke();
      function ring(x, y, r) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ring(w / 2, h / 2, football ? 9.15 : 1.8);
      if (!football) {
        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.beginPath();
        ctx.arc(0, 0, 1.74, 0, Math.PI * 2);
        ctx.fillStyle = "#152a50";
        ctx.fill();
        ctx.fillStyle = "#f5dfae";
        ctx.beginPath();
        ctx.moveTo(-1.41, -0.79);
        ctx.lineTo(1.23, -0.79);
        ctx.lineTo(0.86, -0.27);
        ctx.lineTo(-0.16, -0.27);
        ctx.lineTo(-0.02, 0.02);
        ctx.lineTo(0.68, 0.02);
        ctx.lineTo(0.34, 0.47);
        ctx.lineTo(0.03, 0.47);
        ctx.lineTo(-0.36, 1.19);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      for (let k of [-1, 1]) {
        const x = k === 1 ? 0 : w;
        if (football) {
          ctx.strokeRect(x, h / 2 - 20, k * 16.5, 40);
          ctx.strokeRect(x, h / 2 - 9, k * 5.5, 18);
          ring(x + k * 11, h / 2, 0.19);
          const angle = k > 0 ? 0 : Math.PI;
          ctx.beginPath();
          ctx.arc(x + k * 11, h / 2, 9.15, angle - 0.924, angle + 0.924);
          ctx.stroke();
        } else {
          ctx.fillStyle = "#153878";
          ctx.fillRect(x, 5.05, k * 5.8, 4.9);
          ctx.strokeRect(x, 5.05, k * 5.8, 4.9);
          ring(x + k * 5.8, 7.5, 1.8);
          const corner = 6.6,
            r = 6.75,
            angle = Math.asin(corner / r);
          const hoop = x + k * 1.575,
            heading = k > 0 ? 0 : Math.PI;
          ctx.beginPath();
          ctx.moveTo(x, 7.5 - k * corner);
          ctx.arc(hoop, 7.5, r, heading - angle, heading + angle);
          ctx.lineTo(x, 7.5 + k * corner);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(hoop, 7.5, 1.3, heading - Math.PI / 2, heading + Math.PI / 2);
          ctx.stroke();
          for (const sign of [-1, 1])
            for (const pos of [1.75, 2.65, 3.55, 4.45])
              ctx.fillRect(x + k * pos, 7.5 + sign * 2.45, 0.057, sign * 0.2);
        }
      }
    });
    const finish = v.scan(football ? "grass_ground" : "teak_veneer");
    if (!football) finish.roughness = 0.29;
    finish.map = floor.map;
    floor.dispose();
    box(0, -0.87, -distance, w, 0.08, h, "white", 0, 0, 0, finish);
    const backboard =
      !football &&
      new T.MeshStandardMaterial({
        transparent: true,
        opacity: 0.31,
        roughness: 0.15,
        depthWrite: false,
      });
    for (let k of [-1, 1]) {
      const X = (k * w) / 2;
      if (football) {
        for (let j of [-1, 1])
          box(X, 0.4, -distance + j * 3.66, 0.15, 2.45, 0.15, "white");
        box(X, 1.64, -distance, 0.16, 0.15, 7.5, "white");
        for (let i = 0; i <= 40; i++)
          box(
            X + k * 1.3,
            0.41,
            -distance - 3.65 + i * 0.1825,
            0.012,
            2.4,
            0.012,
            "white",
          );
        for (let i = 0; i <= 16; i++)
          box(
            X + k * 1.3,
            -0.8 + i * 0.15,
            -distance,
            0.012,
            0.012,
            7.3,
            "white",
          );
      } else {
        box(X + k * 0.6, 0.9, -distance, 0.43, 3.5, 0.44, "#143859");
        box(X - k * 0.3, 2.65, -distance, 2, 0.22, 0.25, steel);
        box(
          X - k * 1.25,
          2.74,
          -distance,
          0.08,
          1.05,
          1.82,
          "#bddbee",
          0,
          0,
          0,
          backboard,
        );
        part(
          new T.TorusGeometry(0.25, 0.028, 8, 28),
          X - k * 1.52,
          2.24,
          -distance,
          1,
          1,
          1,
          "#ff480d",
          1.57,
        );
      }
    }
  }
  const colours = football
    ? ["#9b1d2a", "#ba2430", "#8f1724", "#ab1824", "#c72b38"]
    : ["#225892", "#1a477e", "#1f5794", "#154375", "#275698"];
  const passage =
    !concert &&
    canvas(256, 64, (c) => {
      c.fillStyle = "#086345";
      c.fillRect(0, 0, 256, 64);
      c.fillStyle = "#ecfff5";
      c.font = "bold 38px Arial";
      c.textAlign = "center";
      c.fillText("EXIT   ↑", 128, 46);
    });
  for (let side = 0; side < 4; side++) {
    const near = side === [1, 3, 0, 2][model.section];
    if (near) v.rear();
    else v.bowl();
    const along = side < 2,
      k = side % 2 ? 1 : -1,
      span = along ? a : b;
    if (concert && side === 0) continue;
    for (let row = 0; row < (football ? 24 : 15); row++) {
      const dist = (along ? b : a) + row * 0.75,
        y = row * 0.46;
      const block = (p, dy, W, H, D, material, color, setback = 0) => {
        if (near && row < 14 && Math.abs(p) < 7.05 + W / 2) {
          const clipped = Math.abs(p) + W / 2 - 7.05;
          if (clipped <= 0) return;
          p = Math.sign(p) * (7.05 + clipped / 2);
          W = clipped;
        }
        const offset = dist + setback;
        const x = along ? p : k * offset,
          z = -distance + (along ? k * offset : p);
        box(
          x,
          y + dy,
          z,
          along ? W : D,
          H,
          along ? D : W,
          color,
          0,
          0,
          0,
          material,
        );
      };
      const n = Math.floor((span + row * 0.75) / 0.65);
      for (let j = -n; j <= n; j++) {
        const aisle = Math.round(j / 16) * 16;
        if (
          !concert &&
          Math.abs(j - aisle) <= 2 &&
          Math.abs(aisle * 0.65) < span - 1 &&
          row >= 5 &&
          row <= 9
        ) {
          if (j === aisle) {
            const p = j * 0.65;
            if (row === 5) {
              block(p, 1.25, 3.24, 2.55, 0.18, undefined, "#070d17", 0.29);
              block(p, 2.55, 3.36, 0.26, 0.84, floorSurface, "#777c85");
              block(p, 2.53, 0.94, 0.224, 0.06, passage, "white", -0.17);
              for (const k of [-1, 1]) {
                block(
                  p + k * 1.53,
                  1.23,
                  0.195,
                  2.48,
                  0.8,
                  floorSurface,
                  "#686d74",
                );
                block(
                  p + k * 1.28,
                  0.92,
                  0.06,
                  1.84,
                  0.065,
                  v.metal,
                  "#b2bfca",
                  -0.18,
                );
              }
            }
            for (const k of [-1, 1]) {
              block(p + k * 1.52, 0.44, 0.052, 0.91, 0.05, v.metal, "#b4bcca");
              block(p + k * 1.52, 0.91, 0.06, 0.063, 0.79, v.metal, "#c5c7c8");
            }
          }
          continue;
        }
        if (j % 16 === 0) {
          block(j * 0.65, 0.013, 0.62, 0.03, 0.72, floorSurface, "#aaabae");
          block(j * 0.65, 0.032, 0.62, 0.012, 0.054, glow, "#f3cf89");
          if (!concert && row % 3 !== 0) {
            block(j * 0.65, 0.495, 0.038, 0.98, 0.043, v.metal, "#c6c9c9");
            block(j * 0.65, 0.97, 0.04, 0.04, 0.74, v.metal, "#c6c9c9");
          }
          continue;
        }
        if (!concert)
          block(
            j * 0.65,
            0.198,
            0.55,
            0.121,
            0.59,
            undefined,
            football ? "#761227" : "#133d64",
          );
        block(
          j * 0.65,
          0.46,
          0.55,
          0.63,
          concert ? 0.4 : 0.143,
          undefined,
          concert
            ? "#33264c"
            : colours[
                Math.abs((j * 127 + row * 53 + j * row * 17) % 31) %
                  colours.length
              ],
          concert ? 0 : 0.244,
        );
      }
      for (let j = -n; j < n; j += 16) {
        const cells = Math.min(n - j, 16),
          mid = (j + cells / 2) * 0.65;
        block(mid, -0.21, cells * 0.65, 0.49, 0.78, undefined, dark);
        if (row === 0 || (row === 10 && (concert || football)))
          block(mid, 0.28, cells * 0.65, 0.93, 0.86, sign, "white");
      }
    }
    const height = football ? 15 : 11,
      reach = (along ? b : a) + (football ? 15 : 10);
    for (
      let j = -span - (football ? 15 : 10);
      j <= span + (football ? 15 : 10);
      j += 2
    ) {
      const x = along ? j : k * reach,
        z = -distance + (along ? k * reach : j);
      box(x, height, z, along ? 2 : 6, 0.42, along ? 6 : 2, "#242c39");
      box(
        x,
        height + 0.24,
        z,
        along ? 0.049 : 6,
        0.092,
        along ? 6 : 0.049,
        steel,
      );
      box(
        x,
        height + 0.29,
        z,
        along ? 2 : 0.12,
        0.03,
        along ? 0.12 : 2,
        "#65728a",
      );
      box(x, height - 1, z, along ? 2 : 0.24, 0.26, along ? 0.24 : 2, steel);
      box(x, height - 0.53, z, 0.11, 1.11, 0.11, steel);
      box(x, height - 2.5, z, 0.16, 4.88, 0.16, steel);
      box(
        x,
        height - 0.36,
        z,
        along ? 1.8 : 0.21,
        0.31,
        along ? 0.21 : 1.8,
        concert ? "#f5a2ff" : "white",
        0,
        0,
        0,
        glow,
      );
    }
  }
  base();
  if (!football) {
    top();
    box(0, 17, -distance, 78, 0.5, 77, dark);
    base();
  }
}
