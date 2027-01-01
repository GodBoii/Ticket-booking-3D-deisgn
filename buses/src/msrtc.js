import * as T from "three";
import { surface, vehicleFinish } from "./finishes";
export const marathiStops = [
  ["मुंबई", "पुणे"],
  ["पुणे", "नाशिक"],
  ["पुणे", "सातारा"],
];
const dark = "#131f2b",
  steel = "#b6c2c8",
  ivory = "#eee9dc";

export function fleetSigns(parent, sign, model, labels) {
  const { service, trip } = model;
  const electric = service.model === "electric";
  const classic =
    service.model === "lal-pari" || service.model === "parivartan";
  const destination = service.routes[trip].split(" → ")[1].toUpperCase();
  const gold = "#ffbf48";
  const plate =
    "MH 14  " +
    ["BT 4321", "HE 7524", "GU 1956", "KT 2513", "EV 1288"][model.section - 1];
  sign(
    parent,
    marathiStops[trip][1] + "   " + destination,
    0,
    2.045,
    -6.159,
    1.88,
    0.261,
    Math.PI,
    classic ? "#151b22" : gold,
    classic ? "#f5e9c3" : "#101822",
  );
  sign(
    parent,
    plate,
    0,
    -0.636,
    -6.159,
    0.587,
    0.134,
    Math.PI,
    electric ? "white" : "#161a20",
    electric ? "#008352" : "#ffbe24",
  );
  sign(
    parent,
    "MSRTC",
    0,
    0.136,
    -6.213,
    0.82,
    0.159,
    Math.PI,
    electric ? "#bd1717" : "#fff4d3",
    electric ? "#ffffff" : "#17263a",
  );
  sign(
    parent,
    plate,
    0,
    -0.692,
    6.04,
    0.6,
    0.136,
    0,
    electric ? "white" : dark,
    electric ? "#008352" : gold,
  );
  const title = ["लालपरी", "परिवर्तन", "शिवशाही", "शिवनेरी", "ई-बस"][
    model.section - 1
  ];
  for (const s of [-1, 1]) {
    const angle = (s * Math.PI) / 2;
    if (electric) {
      // Side lettering and plug motif on the sloped white band.
      sign(
        parent,
        "पर्यावरण पूरक",
        s * 1.353,
        0.387,
        0.388,
        1.44,
        0.178,
        angle,
        "#1c3227",
        "#f2f0e7",
      );
      sign(
        parent,
        "⚡  ई-बस",
        s * 1.354,
        -0.104,
        0.388,
        1.36,
        0.361,
        angle,
        "#078539",
        "#f2f0e7",
      );
      if (!labels.has("leaf")) {
        const c = document.createElement("canvas");
        c.width = c.height = 512;
        const g = c.getContext("2d");
        g.fillStyle = "#1ab94a";
        for (const [x, y, a] of [
          [218, 176, -0.49],
          [329, 285, 1.16],
        ]) {
          g.save();
          g.translate(x, y);
          g.rotate(a);
          g.beginPath();
          g.moveTo(0, 100);
          g.bezierCurveTo(-125, 45, -59, -68, 0, -114);
          g.bezierCurveTo(54, -43, 116, 53, 0, 100);
          g.fill();
          g.restore();
        }
        g.strokeStyle = "#2aca54";
        g.lineWidth = 15;
        g.beginPath();
        g.moveTo(92, 408);
        g.quadraticCurveTo(245, 357, 249, 218);
        g.stroke();
        g.font = "bold 41px Arial";
        g.fillStyle = "white";
        g.textAlign = "center";
        g.fillText("Zero Emission", 256, 484);
        const map = new T.CanvasTexture(c);
        map.colorSpace = T.SRGBColorSpace;
        const m = new T.MeshBasicMaterial({
          map,
          transparent: true,
          depthWrite: false,
        });
        labels.set("leaf", m);
      }
      const leaf = new T.Mesh(
        new T.PlaneGeometry(1.13, 1.18),
        labels.get("leaf"),
      );
      leaf.rotation.y = angle;
      leaf.position.set(s * 1.358, 1.313, 5.136);
      parent.add(leaf);
      sign(
        parent,
        "100% ELECTRIC",
        s * 1.35,
        0.205,
        4.898,
        1.674,
        0.262,
        angle,
        "white",
        "#db161d",
      );
    } else {
      const bg = classic
        ? "#bb191f"
        : service.model === "shivneri"
          ? "#219ecd"
          : "#f9f4e8";
      const fg = service.model === "shivshahi" ? "#92222b" : "#fff5d5";
      sign(parent, title, s * 1.358, 0.294, 0, 1.481, 0.374, angle, fg, bg);
      sign(
        parent,
        "महाराष्ट्र राज्य मार्ग परिवहन महामंडळ",
        s * 1.356,
        0.286,
        2.697,
        3.127,
        0.229,
        angle,
        fg,
        bg,
      );
      sign(
        parent,
        "M.S.R.T.C.",
        s * 1.358,
        0.274,
        -2.633,
        1.533,
        0.261,
        angle,
        fg,
        bg,
      );
    }
  }
}

export function stateCabin(v, model, source) {
  const { box, curve, part, cyl, metal, glow, canvas, base, top } = v;
  const { service } = model;
  const classic =
    service.model === "lal-pari" || service.model === "parivartan";
  const premium = service.model === "shivneri";
  const half = 4.477;
  const colour = service.colour;
  v.seatFinish = v.scan(classic ? "leather_red_02_rough" : "velour_velvet");
  v.busStyle = {
    classic,
    premium,
    colour,
    width: service.cols === 5 ? 0.392 : 0.465,
  };
  const deck = surface("floor");
  const pane = new T.MeshStandardMaterial({
    transparent: true,
    opacity: 0.14,
    roughness: 0.32,
    metalness: 0.13,
    depthWrite: false,
  });
  const route = canvas(1024, 180, (c) => {
    c.fillStyle = "#0e1a26";
    c.fillRect(0, 0, 1024, 180);
    c.textAlign = "center";
    c.fillStyle = "#ffb847";
    c.font = "bold 92px Nirmala UI";
    c.fillText(marathiStops[model.trip].join("   →   "), 512, 88, 977);
    c.font = "bold 42px Arial";
    c.fillStyle = "#fff3cf";
    c.fillText(service.routes[model.trip].toUpperCase(), 512, 152);
  });
  v.bowl();
  source?.traverse((o) => {
    if (!o.isMesh) return;
    const m = vehicleFinish(o.material.clone());
    m.clipIntersection = true;
    m.clipShadows = true;
    m.clippingPlanes = [
      new T.Plane(new T.Vector3(0, 0, 1), -half),
      new T.Plane(new T.Vector3(0, 0, -1), -half),
      new T.Plane(new T.Vector3(0, -1, 0), 0.252),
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
      m,
    );
  });
  base();
  box(0, -0.043, 0, 2.474, 0.086, 2 * half, "#737d80", 0, 0, 0, deck);
  const ring = new T.TorusGeometry(0.069, 0.011, 8, 28);
  const aisle = model.cols === 5 ? -0.196 : 0;
  for (const s of [-1, 1]) {
    const x = s * 1.215;
    box(x, 0.303, 0, 0.087, 0.606, half * 2, ivory);
    box(x, 0.111, 0, 0.109, 0.134, half * 2, colour);
    box(
      aisle + s * 0.193,
      0.006,
      0,
      0.019,
      0.012,
      half * 2,
      classic ? "#ffbd31" : "#ffdfab",
    );
    top();
    box(x, 2.021, 0, 0.113, 0.428, half * 2, ivory);
    curve(x, 0.646, 0, 0.128, 0.106, half * 2, steel, 0, 0, 0, metal);
    for (let r = 0; r < model.rows; r++) {
      const z = model.seats[r * model.cols].z;
      box(x, 1.247, z - 0.407, 0.129, 1.189, 0.063, dark);
      curve(
        x - s * 0.042,
        1.242,
        z - 0.407,
        0.081,
        1.154,
        0.041,
        steel,
        0,
        0,
        0,
        metal,
      );
      for (const k of [-1, 1])
        box(x, 1.254 + k * 0.546, z, 0.111, 0.044, 0.821, dark);
      if (classic) {
        for (const h of [0.896, 1.092, 1.274, 1.684])
          cyl(x, h, z, 0.021, 0.803, 0.021, steel, Math.PI / 2, 0, 0, metal);
        box(x, 1.241, z, 0.066, 1.061, 0.027, steel, 0, 0, 0, metal);
        part(ring, aisle + s * 0.231, 1.819, z, 1, 1, 1, "#ffb213", 0, 0.375);
        cyl(
          aisle + s * 0.231,
          1.938,
          z,
          0.029,
          0.115,
          0.029,
          steel,
          0,
          0,
          0,
          metal,
        );
      } else {
        box(x, 1.241, z, 0.01, 1.071, 0.758, "#7394a6", 0, 0, 0, pane);
        for (let j = 0; j < 6; j++) {
          curve(
            x - s * (0.081 + 0.016 * (j % 2)),
            1.247,
            z - 0.364 + j * 0.021,
            0.051,
            1.089,
            0.036,
            colour,
            0,
            0,
            0,
            v.seatFinish,
          );
        }
        curve(x - s * 0.094, 1.202, z - 0.311, 0.092, 0.046, 0.172, ivory);
        for (const a of [0.623, 0.934]) {
          cyl(s * a, 1.872, z, 0.089, 0.03, 0.089, steel, 0, 0, 0, metal);
          cyl(s * a, 1.854, z, 0.058, 0.015, 0.058, dark);
          cyl(
            s * a,
            1.855,
            z + 0.121,
            0.044,
            0.016,
            0.044,
            "#ffefcc",
            0,
            0,
            0,
            glow,
          );
        }
      }
      curve(
        s * 0.831,
        2.023,
        z - 0.38,
        0.697,
        0.243,
        0.05,
        steel,
        0,
        0,
        0,
        metal,
      );
      if (r % 3 === 1) {
        curve(
          s * 0.873,
          2.038,
          z,
          0.42,
          0.201,
          0.594,
          ["#4c555b", "#956242", "#263549"][Math.floor(r / 3) % 3],
        );
        for (const k of [-1, 1])
          curve(s * 0.871, 2.041, z + k * 0.171, 0.435, 0.21, 0.029, dark);
      }
    }
    if (classic) {
      cyl(
        aisle + s * 0.231,
        2.009,
        0,
        0.043,
        2 * half,
        0.043,
        steel,
        Math.PI / 2,
        0,
        0,
        metal,
      );
      for (let i = 0; i < 8; i++)
        cyl(
          s * (0.561 + i * 0.084),
          1.906,
          0,
          0.029,
          2 * half,
          0.029,
          steel,
          Math.PI / 2,
          0,
          0,
          metal,
        );
    } else curve(s * 0.841, 1.926, 0, 0.714, 0.098, half * 2, "#d0d6da");
    cyl(
      s * 0.52,
      1.991,
      0,
      0.037,
      2 * half,
      0.037,
      steel,
      Math.PI / 2,
      0,
      0,
      metal,
    );
    curve(
      s * 0.403,
      2.154,
      0,
      0.079,
      0.042,
      2 * half,
      "#fff6dc",
      0,
      0,
      0,
      glow,
    );
    base();
  }
  top();
  box(0, 2.243, 0, 2.54, 0.128, 11.684, ivory);
  box(0, 1.101, half, 2.451, 2.202, 0.125, ivory);
  curve(0, 1.312, half - 0.091, 1.977, 0.955, 0.042, dark);
  // Front steps and partition, with a view past the driver's seat.
  box(0, -0.062, -5.14, 2.451, 0.113, 1.454, "#616367", 0, 0, 0, deck);
  for (const s of [-1, 1]) {
    box(s * 1.212, 0.369, -5.156, 0.107, 0.752, 1.46, ivory);
    box(s * 1.212, 1.398, -5.156, 0.036, 1.333, 1.46, "#507288", 0, 0, 0, pane);
    for (const dz of [-5.831, -4.478])
      box(s * 1.196, 1.117, dz, 0.127, 2.237, 0.089, dark);
  }
  box(0, 0.294, -5.749, 2.4, 0.743, 0.324, dark);
  box(0, 1.316, -5.831, 2.352, 1.331, 0.019, "#758aa2", 0, 0, 0, pane);
  box(0, 2.026, -5.831, 2.45, 0.362, 0.148, dark);
  box(0, 1.949, -4.461, 1.391, 0.242, 0.085, "white", 0, 0, 0, route);
  for (const s of [-1, 1])
    cyl(s * 0.371, 1.08, -4.581, 0.041, 2.141, 0.041, steel, 0, 0, 0, metal);
  curve(0.701, 0.851, -4.885, 0.531, 0.948, 0.166, dark, 0.113);
  curve(0.704, 0.438, -5.051, 0.578, 0.126, 0.479, dark);
  part(ring, 0.702, 0.941, -5.474, 2.87, 2.87, 1.45, dark, -0.69);
  cyl(0.702, 0.697, -5.573, 0.061, 0.516, 0.061, dark, 0.41);
  for (let i = 0; i < 3; i++)
    box(-0.784, 0.021, -4.821 - i * 0.278, 0.624, 0.043, 0.049, "#ffc740");
  base();
}

export function stateSeat({ curve, cyl, box, metal, busStyle, seatFinish }, s) {
  const { classic, premium, width: w, colour } = busStyle,
    { x, z } = s;
  const pad = (y, d, h, l) =>
    curve(x, y, z + d, w, h, l, colour, 0.098, 0, 0, seatFinish, s);
  for (const k of [-1, 1]) {
    const a = x + k * w * 0.389;
    box(a, 0.219, z, 0.036, 0.374, 0.289, steel, 0, 0, 0, metal);
    box(a, 0.045, z, 0.071, 0.056, 0.391, dark);
    if (!classic) {
      curve(x + k * w * 0.479, 0.554, z, 0.031, 0.207, 0.061, steel, -0.14);
      curve(x + k * w * 0.479, 0.635, z - 0.034, 0.042, 0.049, 0.342, dark);
    }
  }
  pad(0.443, -0.031, 0.132, 0.451);
  const h = classic ? 0.61 : 0.818;
  pad(0.478 + h / 2, 0.188, h, 0.117);
  cyl(
    x,
    0.484 + h,
    z + 0.211,
    0.032,
    w,
    0.032,
    steel,
    0,
    0,
    Math.PI / 2,
    metal,
  );
  if (classic) {
    for (const k of [-1, 1]) {
      cyl(
        x + k * w * 0.401,
        0.826,
        z + 0.251,
        0.016,
        0.481,
        0.016,
        steel,
        0.098,
        0,
        0,
        metal,
      );
      for (const h of [0.619, 0.99])
        cyl(
          x + k * w * 0.401,
          h,
          z + 0.27 + (h - 0.82) * 0.098,
          0.026,
          0.014,
          0.026,
          steel,
          1.57,
          0,
          0,
          metal,
        );
    }
    curve(x, 0.888, z + 0.26, w * 0.67, 0.026, 0.024, "#613624", 0.098);
    for (let j = 0; j < 5; j++)
      curve(
        x,
        0.613 + j * 0.079,
        z + 0.125 + j * 0.007,
        w * 0.89,
        0.009,
        0.014,
        "#be9b73",
      );
    return;
  }
  curve(
    x,
    1.203,
    z + 0.189,
    w * 0.782,
    0.196,
    0.178,
    premium ? "#d7eaf6" : "#f6f2ea",
    0.114,
  );
  curve(x, 0.851, z + 0.256, w * 0.9, 0.567, 0.055, "#303b49", 0.092);
  curve(x, 0.795, z + 0.293, w * 0.744, 0.268, 0.022, "#b4bdc6", 0.092);
  curve(x, 0.937, z + 0.321, 0.077, 0.037, 0.019, dark, 0.094);
  for (let j = 0; j < 5; j++)
    box(x, 0.526 + j * 0.024, z + 0.271, w * 0.707, 0.007, 0.019, steel);
}
