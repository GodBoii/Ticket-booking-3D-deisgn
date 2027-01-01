import { surface, vehicleFinish } from "./finishes";
import { trips } from "./data";
import * as T from "three";

const ivory = "#f4f2ed",
  trim = "#a8b0bb",
  ink = "#142136",
  steel = "#647182";
const pitch = 0.87;

// The side panels and reveals share an opening, so the view outside has
// real parallax as the passenger looks around.
function windowPanel() {
  const shape = new T.Shape();
  shape.moveTo(-pitch / 2, -0.54);
  shape.lineTo(pitch / 2, -0.54);
  shape.lineTo(pitch / 2, 0.54);
  shape.lineTo(-pitch / 2, 0.54);
  shape.closePath();
  const hole = new T.Path();
  hole.absellipse(0, 0, 0.158, 0.221, 0, 2 * Math.PI, true);
  shape.holes.push(hole);
  const panel = new T.ExtrudeGeometry(shape, {
    depth: 0.04,
    bevelEnabled: false,
    curveSegments: 28,
  });
  panel.rotateY(Math.PI / 2);
  const profile = [
    [0.158, 0],
    [0.176, -0.004],
    [0.188, -0.016],
    [0.191, -0.026],
    [0.185, -0.033],
    [0.168, -0.029],
    [0.153, -0.019],
    [0.14, 0.006],
    [0.131, 0.038],
    [0.13, 0.065],
  ];
  const rim = new T.LatheGeometry(
    profile.map(([r, x]) => new T.Vector2(r, x)),
    64,
  );
  rim.rotateZ(-Math.PI / 2);
  rim.scale(1, 1.395, 1);
  return { panel, rim };
}

export function airCabin(v, model, aircraft) {
  const { box, curve, cyl, part, metal, glow, top, base, canvas } = v;
  const len = (model.rows * pitch) / 2;
  v.fabric = v.scan("velour_velvet");
  v.safety = canvas(512, 172, (c) => {
    c.fillStyle = "#fff2d8";
    c.fillRect(0, 0, 512, 172);
    c.fillStyle = "#bf3820";
    c.fillRect(0, 0, 512, 64);
    c.fillStyle = "#fff";
    c.font = "bold 41px Arial";
    c.fillText("SAFETY   A320neo", 24, 49);
    c.fillStyle = "#182a44";
    c.font = "bold 27px Arial";
    c.fillText("VISTA AIR", 23, 108);
  });
  const carpet = surface("carpet");
  const placard = canvas(512, 144, (c) => {
    c.fillStyle = "#ebebe6";
    c.fillRect(0, 0, 512, 144);
    c.fillStyle = "#252d38";
    c.textAlign = "center";
    c.font = "bold 32px Arial";
    c.fillText("CREW ACCESS ONLY", 256, 57);
    c.font = "24px Arial";
    c.fillText("PLEASE KEEP CLEAR", 256, 105);
  });
  const sealRing = new T.TorusGeometry(0.154, 0.007, 6, 48);
  const glass = new T.MeshPhysicalMaterial({
    roughness: 0.08,
    clearcoat: 0.9,
    transparent: true,
    opacity: 0.062,
    depthWrite: false,
  });
  const pane = new T.CircleGeometry(0.15, 48);

  v.glassCover = new T.MeshPhysicalMaterial({
    transparent: true,
    opacity: 0.106,
    depthWrite: false,
    roughness: 0.12,
    clearcoat: 1,
    metalness: 0.16,
  });
  v.flightScreen = canvas(768, 432, (c, w, h) => {
    const gradient = c.createLinearGradient(0, 0, w, h);
    gradient.addColorStop(0, "#0a182d");
    gradient.addColorStop(1, "#155277");
    c.fillStyle = gradient;
    c.fillRect(0, 0, w, h);
    for (let n = 0; n < 15; n++) {
      c.beginPath();
      for (let i = 0; i <= 60; i++)
        c.lineTo(
          (i * w) / 60,
          64 +
            n * 18 +
            Math.sin(i * 0.155 + n * 0.094) * 33 +
            Math.cos(i * 0.38 - n * 0.08) * 7,
        );
      c.lineWidth = 1.5;
      c.strokeStyle = "rgba(129,205,224,.135)";
      c.stroke();
    }
    c.fillStyle = "#e7f6ff";
    c.font = "bold italic 32px Arial";
    c.fillText("VISTA AIR", 44, 61);
    c.textAlign = "center";
    const [origin, destination] = trips[0][model.trip].split(" → ");
    c.font = "bold 38px Arial";
    c.fillText(origin, 156, 296);
    c.fillText(destination, 612, 296);
    c.lineWidth = 3;
    c.strokeStyle = "#5cb8db";
    c.beginPath();
    c.moveTo(156, 220);
    c.quadraticCurveTo(384, 62, 612, 220);
    c.stroke();
    for (const x of [156, 612]) {
      c.beginPath();
      c.arc(x, 220, 8, 0, Math.PI * 2);
      c.fill();
    }
    c.font = "54px Arial";
    c.fillText("✈", 384, 158);
    c.fillStyle = "#b4deef";
    c.font = "24px Arial";
    c.fillText("Welcome aboard", 384, 385);
  });
  const { panel, rim } = windowPanel();
  const exit = canvas(512, 96, (c) => {
    c.fillStyle = "#fffef6";
    c.fillRect(0, 0, 512, 96);
    c.fillStyle = "#b01f24";
    c.font = "bold 73px Arial";
    c.textAlign = "center";
    c.fillText("←  EXIT  →", 256, 75);
  });
  const label = canvas(1024, 256, (c) => {
    c.fillStyle = "#152d55";
    c.fillRect(0, 0, 1024, 256);
    c.font = "italic bold 125px Arial";
    c.fillStyle = "white";
    c.fillText("VISTA", 155, 173);
    c.fillStyle = "#52ccf0";
    c.fillText("AIR", 560, 173);
  });
  box(0, -0.09, 0, 3.72, 0.18, len * 2 + 0.16, "#263044");
  curve(0, -0.29, 0, 3.82, 0.35, len * 2 + 0.2, "#dae0e7");
  curve(0, -0.51, 0, 3.52, 0.21, len * 2 + 0.16, "#163769");
  box(0, 0.003, 0, 0.48, 0.008, len * 2, "#36455e", 0, 0, 0, carpet);
  // Wings are authored in the same metre space as the passenger deck.
  aircraft?.traverse((o) => {
    if (!o.isMesh) return;
    const material = vehicleFinish(o.material.clone());
    if (!material.name.startsWith("wing_")) {
      // Only cut away the occupied section in the seat picker.
      v.bowl();
      material.clippingPlanes = [
        new T.Plane(new T.Vector3(0, 0, 1), -len),
        new T.Plane(new T.Vector3(0, 0, -1), -len),
        new T.Plane(new T.Vector3(0, -1, 0), -0.075),
      ];
      material.clipIntersection = true;
      material.clipShadows = true;
    }
    part(
      o.geometry.clone().applyMatrix4(o.matrixWorld),
      0,
      -0.42,
      0,
      1,
      1,
      1,
      "white",
      0,
      0,
      0,
      material,
    );
    base();
  });
  v.bowl();
  for (const end of [-1, 1]) {
    cyl(0, 0.45, end * (len + 0.01), 3.93, 0.045, 3.93, "#c5cbd3", Math.PI / 2);
  }
  base();
  for (const side of [-1, 1]) {
    const x = side * 1.85;
    box(
      side * 0.247,
      0.009,
      0,
      0.012,
      0.007,
      len * 2,
      "#fcdfa5",
      0,
      0,
      0,
      glow,
    );
    curve(x, 0.316, 0, 0.1, 0.65, len * 2, "#dae1e9");
    box(x, 0.06, 0, 0.13, 0.12, len * 2, steel);
    curve(x, 0.627, 0, 0.12, 0.042, len * 2, trim);
    top();
    for (let r = 0; r < model.rows; r++) {
      const z = (r - (model.rows - 1) / 2) * pitch;
      const rot = side < 0 ? Math.PI : 0;
      const tag = canvas(448, 96, (c) => {
        c.fillStyle = "#29364b";
        c.fillRect(0, 0, 448, 96);
        c.font = "bold 64px Arial";
        c.fillStyle = "#f8f9fb";
        c.textAlign = "center";
        c.fillText(r + 1 + "   " + (side < 0 ? "A B C" : "D E F"), 224, 71);
      });
      box(side * 0.697, 1.704, z, 0.103, 0.016, 0.27, "white", 0, 0, 0, tag);
      part(panel, x, 1.17, z, 1, 1, 1, ivory, 0, rot);
      part(rim, x, 1.17, z, 1, 1, 1, "#e6e8ea", 0, rot);
      part(
        sealRing,
        x + side * 0.026,
        1.17,
        z,
        1,
        1.38,
        1,
        "#39414c",
        0,
        Math.PI / 2,
      );
      part(
        pane,
        x + side * 0.021,
        1.17,
        z,
        1,
        1.384,
        1,
        "#94bbeb",
        0,
        (-side * Math.PI) / 2,
        0,
        glass,
      );
      for (const dz of [-0.307, 0.307]) {
        for (let j = 0; j < 4; j++)
          box(
            x - side * 0.049,
            0.534 + j * 0.017,
            z + dz,
            0.012,
            0.008,
            0.182,
            "#65717f",
          );
      }
      curve(x - side * 0.003, 1.17, z - pitch / 2, 0.009, 1.08, 0.006, trim);
      curve(x - side * 0.027, 1.397, z, 0.027, 0.018, 0.101, trim);
      // Individual service panels, ball vents and recessed reading lights
      curve(side * 1.05, 1.732, z, 0.72, 0.046, pitch - 0.009, "#d9dde1");
      for (let i = 0; i < 3; i++) {
        const a = side * (0.86 + i * 0.184);
        cyl(a, 1.703, z - 0.04, 0.074, 0.016, 0.074, steel);
        cyl(a, 1.694, z - 0.04, 0.051, 0.013, 0.051, ink);
        cyl(a, 1.705, z + 0.068, 0.065, 0.023, 0.065, "#fff3d6", 0, 0, 0, glow);
        box(a, 1.7, z + 0.15, 0.041, 0.009, 0.031, trim);
      }
    }
    curve(
      side * 1.655,
      1.75,
      0,
      0.53,
      0.14,
      2 * len,
      ivory,
      0,
      0,
      -side * 0.28,
    );
    curve(
      side * 1.585,
      1.666,
      0,
      0.29,
      0.025,
      2 * len,
      "#fff6e5",
      0,
      0,
      -side * 0.28,
      glow,
    );
    box(side * 1.05, 1.94, 0, 0.98, 0.39, len * 2, steel);
    for (let i = 0; i < model.rows; i += 2) {
      const z = (i + 1) * pitch - len;
      curve(
        side * 0.649,
        1.958,
        z,
        0.292,
        0.436,
        pitch * 2 - 0.012,
        ivory,
        0,
        0,
        -side * 0.31,
      );
      curve(
        side * 0.53,
        1.849,
        z,
        0.045,
        0.051,
        0.261,
        steel,
        0,
        0,
        -side * 0.31,
      );
      curve(side * 0.506, 1.857, z, 0.026, 0.021, 0.225, ivory);
    }
    box(
      side * 0.415,
      2.151,
      0,
      0.084,
      0.052,
      len * 2,
      "#ffeed0",
      0,
      0,
      0,
      glow,
    );
    base();
  }
  top();
  for (let i = 0; i < model.rows; i += 2)
    curve(
      0,
      2.226,
      (i + 1) * pitch - len,
      1.09,
      0.11,
      2 * pitch - 0.01,
      "#e7eaee",
    );
  box(0, 2.24, 0, 1.55, 0.08, 2 * len, ivory);
  for (const end of [-1, 1]) {
    const depth = end < 0 ? 1.04 : 0.62;
    const z = end * (len + depth);
    const centre = end * (len + depth / 2);
    box(0, -0.052, centre, 3.76, 0.1, depth, "#30394b");
    box(0, 2.21, centre, 3.76, 0.11, depth, ivory);
    for (const side of [-1, 1]) {
      box(side * 1.85, 1.11, centre, 0.11, 2.22, depth, ivory);
      curve(side * 1.14, 2.06, centre, 1.52, 0.34, depth, ivory);
    }
    box(0, 1.12, z, 3.78, 2.24, 0.09, ivory);
    curve(0, 1, z - end * 0.053, 0.73, 2, 0.06, trim);
    curve(0, 0.99, z - end * 0.08, 0.679, 1.935, 0.05, "#d8dce1");
    box(
      0,
      1.49,
      z - end * 0.113,
      0.31,
      0.093,
      0.005,
      "white",
      0,
      end > 0 ? Math.PI : 0,
      0,
      placard,
    );
    for (let i = 0; i < 10; i++)
      box(0, 0.164 + i * 0.024, z - end * 0.112, 0.501, 0.01, 0.013, "#535d68");
    for (const h of [0.52, 1.03, 1.685])
      cyl(
        -0.339,
        h,
        z - end * 0.105,
        0.024,
        0.125,
        0.024,
        steel,
        0,
        0,
        0,
        metal,
      );
    box(0.217, 1, z - end * 0.111, 0.067, 0.241, 0.017, ink);
    box(0.222, 1, z - end * 0.115, 0.112, 0.032, 0.036, steel);
    box(0, 2.066, z - end * 0.065, 0.475, 0.089, 0.025, "white", 0, 0, 0, exit);
    for (const side of [-1, 1]) {
      curve(side * 1.11, 1.02, z - end * 0.071, 1.365, 2.04, 0.102, ink);
      box(
        side * 1.11,
        1.38,
        z - end * 0.13,
        1.07,
        0.267,
        0.014,
        "white",
        0,
        0,
        0,
        label,
      );
      for (let i = 0; i < 3; i++) {
        const dz = z - end * 0.175,
          dy = 0.278 + i * 0.234;
        box(side * 1.11, dy, dz, 0.223, 0.045, 0.024, ink);
        box(
          side * 1.11,
          dy,
          dz - end * 0.016,
          0.169,
          0.019,
          0.012,
          trim,
          0,
          0,
          0,
          metal,
        );
        for (const d of [-1, 1])
          box(
            side * 1.11 + 0.519 * d,
            dy,
            dz,
            0.058,
            0.114,
            0.013,
            "#b4bfca",
            0,
            0,
            0,
            metal,
          );
      }
      for (let j = 0; j < 3; j++)
        curve(
          side * 1.11,
          0.26 + 0.234 * j,
          z - end * 0.139,
          1.22,
          0.222,
          0.044,
          "#344257",
        );
    }
  }
  base();
}

export function airSeat(
  { curve, box, flightScreen, metal, fabric, safety, glassCover, cyl },
  s,
) {
  const { x, z, premium } = s;
  const cloth = premium ? "#61395c" : "#1c426d";
  const pad = (a, y, d, w, h, l, rx = 0, ry = 0) =>
    curve(x + a, y, z + d, w, h, l, cloth, rx, ry, 0, fabric, s);
  for (const side of [-1, 1]) {
    // Webbing, buckle and seat rails.
    box(
      x + side * 0.128,
      0.502,
      z - 0.045,
      0.173,
      0.009,
      0.04,
      ink,
      0,
      -side * 0.38,
      0,
      fabric,
    );
    curve(
      x + side * 0.046,
      0.509,
      z - 0.078,
      0.052,
      0.018,
      0.054,
      "#d7dadf",
      0,
      -side * 0.38,
      0,
      metal,
    );
    box(
      x + side * 0.181,
      0.821,
      z + 0.312,
      0.012,
      0.289,
      0.023,
      steel,
      0.122,
      0,
      0,
      metal,
    );
    const a = x + side * 0.163;
    box(a, 0.201, z + 0.042, 0.029, 0.393, 0.068, steel, 0.19, 0, 0, metal);
    box(a, 0.04, z, 0.04, 0.063, 0.43, steel, 0, 0, 0, metal);
    pad(side * 0.178, 1.153, 0.157, 0.072, 0.203, 0.103, -0.08, side * 0.38);
    if (side === 1 && s.c !== 2 && s.c !== 5) continue;
    const b = x + side * 0.256;
    curve(b, 0.485, z + 0.094, 0.033, 0.215, 0.071, steel, -0.13);
    curve(b, 0.621, z - 0.03, 0.05, 0.054, 0.369, ink);
    curve(b, 0.591, z - 0.035, 0.048, 0.018, 0.354, trim);
  }
  curve(x, 0.365, z, 0.455, 0.065, 0.457, ink);
  pad(0, 0.438, -0.02, 0.452, 0.117, 0.462);
  curve(x, 0.806, z + 0.218, 0.457, 0.793, 0.105, ink, 0.122);
  pad(0, 0.808, 0.153, 0.444, 0.74, 0.115, 0.122);
  pad(0, 1.161, 0.201, 0.421, 0.252, 0.131, 0.122);
  curve(
    x,
    1.22,
    z + 0.197,
    0.33,
    0.116,
    0.153,
    premium ? "#f4c58a" : "#aec8da",
    0.122,
  );
  // Rear shell with a recessed display, stowed tray, latch and magazine pocket.
  curve(x, 0.869, z + 0.275, 0.43, 0.67, 0.072, "#c2c9d0", 0.122);
  curve(x, 1.043, z + 0.331, 0.383, 0.238, 0.041, ink, 0.122);
  box(
    x,
    1.044,
    z + 0.355,
    0.336,
    0.187,
    0.006,
    "white",
    0.122,
    0,
    0,
    flightScreen,
  );
  box(
    x,
    1.044,
    z + 0.36,
    0.338,
    0.189,
    0.002,
    "#87bcd9",
    0.122,
    0,
    0,
    glassCover,
  );
  for (const k of [-1, 1]) {
    for (const y of [0.701, 0.824])
      cyl(
        x + k * 0.173,
        y,
        z + 0.333 + (y - 0.76) * 0.121,
        0.012,
        0.011,
        0.012,
        "#746d68",
        1.57,
        0,
        0,
        metal,
      );
    curve(x + k * 0.17, 0.873, z + 0.34, 0.026, 0.012, 0.013, "#20252f");
    box(x + k * 0.058, 0.933, z + 0.345, 0.017, 0.004, 0.003, "#84929e");
  }
  curve(x, 0.767, z + 0.301, 0.379, 0.218, 0.036, steel, 0.122);
  curve(x, 0.767, z + 0.311, 0.365, 0.207, 0.035, "#dfe3e6", 0.122);
  curve(x, 0.87, z + 0.34, 0.071, 0.032, 0.019, steel, 0.122);
  curve(x, 0.568, z + 0.276, 0.375, 0.133, 0.052, ink, 0.122);
  box(
    x - 0.037,
    0.632,
    z + 0.301,
    0.223,
    0.073,
    0.006,
    "white",
    0.121,
    0,
    0,
    safety,
  );
  for (let j = 0; j < 6; j++)
    box(x, 0.514 + j * 0.018, z + 0.302, 0.34, 0.004, 0.006, "#374254", 0.12);
  curve(x, 0.761, z + 0.333, 0.316, 0.158, 0.01, "#c8d1d9", 0.122);
  box(x, 0.934, z + 0.345, 0.044, 0.005, 0.005, "#78c3d9");
}
