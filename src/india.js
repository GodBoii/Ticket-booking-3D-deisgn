import * as T from "three";
const signs = {
  sarige: ["ಮೈಸೂರು   MYSURU", "ಹಾಸನ   HASSAN", "ತುಮಕೂರು   TUMAKURU"],
  coach: ["ಗೋವಾ   GOA", "ಬೆಂಗಳೂರು   BENGALURU", "ಮುಂಬೈ   MUMBAI"],
};
export function lettering(text, ink, paint) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 144;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = paint;
  ctx.fillRect(0, 0, 1024, 144);
  ctx.fillStyle = ink;
  ctx.font = 'bold 89px "Nirmala UI", Arial, sans-serif';
  ctx.textAlign = "center";
  ctx.fillText(text, 512, 100, 981);
  const map = new T.CanvasTexture(canvas);
  map.anisotropy = 4;
  map.colorSpace = T.SRGBColorSpace;
  return map;
}
export function applySigns(group, model, maps) {
  const code = model.service.model;
  const label = signs[code][model.trip];
  const board = (text, x, y, z, w, h, angle, bg, ink) => {
    const map = lettering(text, ink, bg);
    maps.push(map);
    const plate = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map }),
    );
    plate.position.set(x, y, z);
    plate.rotation.y = angle;
    group.add(plate);
  };
  const black = "#10151d",
    gold = "#ffb113";
  if (code === "sarige") {
    board(
      "ಕರ್ನಾಟಕ ಸಾರಿಗೆ   •   " + label,
      0,
      1.943,
      -5.974,
      2.34,
      0.282,
      Math.PI,
      black,
      "white",
    );
    board(
      "KA 09   F 5478",
      0,
      -0.566,
      -6.031,
      0.51,
      0.166,
      Math.PI,
      gold,
      black,
    );
  } else if (code === "coach") {
    board(label, 0, 1.989, -6.887, 1.61, 0.241, Math.PI, black, gold);
    board(
      "KA 51   D 2937",
      0,
      -0.55,
      -6.905,
      0.42,
      0.118,
      Math.PI,
      gold,
      black,
    );
  }
  for (const k of [-1, 1]) {
    const side = (k * Math.PI) / 2;
    if (code === "sarige")
      board(
        "KSRTC     ಕರ್ನಾಟಕ ಸಾರಿಗೆ",
        k * 1.322,
        0.28,
        -0.35,
        4.832,
        0.423,
        side,
        "#c2c8d0",
        "#103578",
      );
    if (code === "coach")
      board(
        "M A L A B A R    T R A V E L S",
        k * 1.41,
        1.531,
        -0.24,
        6.22,
        0.43,
        side,
        "#101c32",
        "#ffe1a5",
      );
  }
}
export function busCabin(v, model) {
  const { box, curve, cyl, part, metal, glow, top, base } = v;
  const half = 1.64,
    len = 6;
  const white = "#dbdfe0",
    steel = "#bbc5cf",
    red = "#c61827",
    rubber = "#1c2229";

  const led = new T.MeshBasicMaterial({
    map: lettering(
      signs[model.service.model][model.trip],
      "#ffb42b",
      "#101317",
    ),
  });
  const letteringMat = new T.MeshBasicMaterial({
    map: lettering("ಕರ್ನಾಟಕ ಸಾರಿಗೆ   •   KSRTC", "white", red),
  });
  box(0, -0.153, 0, half * 2, 0.3, len * 2, "#535661");
  curve(0, -0.48, 0, half * 2 + 0.1, 0.448, len * 2 + 0.23, red);
  for (const k of [-1, 1]) {
    const x = k * half;
    box(x, 0.365, 0, 0.107, 0.79, len * 2, white);
    box(x, 0.562, 0, 0.133, 0.085, len * 2, red);
    box(x, 0.24, 0, 0.131, 0.42, len * 2, red);
    box(
      x + k * 0.074,
      0.27,
      0,
      3.92,
      0.341,
      0.023,
      "white",
      0,
      (k * Math.PI) / 2,
      0,
      letteringMat,
    );
    box(k * 0.307, 0.006, 0, 0.044, 0.012, len * 2, "#f9b826");
    for (const s of model.seats.filter((s) => s.c === 0)) {
      const z = s.z;
      const size = 0.931;
      box(x, 1.293, z - size / 2, 0.12, 1.12, 0.105, white);
      box(x, 1.813, z, 0.132, 0.109, size, red);
      {
        for (let j = 0; j < 3; j++)
          cyl(
            x,
            0.832 + j * 0.185,
            z,
            0.023,
            size,
            0.023,
            steel,
            Math.PI / 2,
            0,
            0,
            metal,
          );
      }
    }
    top();
    box(x, 2.046, 0, 0.137, 0.518, len * 2, white);
    box(k * 0.89, 2.274, 0, 0.131, 0.036, len * 2, "#fff6d5", 0, 0, 0, glow);
    box(
      k * (half - 0.308),
      1.918,
      0,
      0.62,
      0.067,
      len * 2,
      steel,
      0,
      0,
      0,
      metal,
    );
    cyl(
      k * (half - 0.601),
      1.994,
      0,
      0.051,
      len * 2,
      0.051,
      steel,
      Math.PI / 2,
      0,
      0,
      metal,
    );
    for (let z = -len + 0.36; z < len; z += 1.46)
      box(
        k * (half - 0.26),
        2.108,
        z,
        0.58,
        0.37,
        0.046,
        steel,
        0,
        0,
        0,
        metal,
      );
    {
      cyl(
        k * 0.418,
        2.081,
        0,
        0.041,
        len * 2,
        0.041,
        steel,
        Math.PI / 2,
        0,
        0,
        metal,
      );
      const loop = new T.TorusGeometry(0.082, 0.014, 7, 22);
      for (let z = -len + 0.46; z < len; z += 0.508) {
        cyl(k * 0.418, 1.985, z, 0.026, 0.205, 0.026, steel);
        part(loop, k * 0.418, 1.814, z, 1, 1, 1, "#f7bd35", 0, 0.58);
      }
    }
    base();
    for (let dir of [-1, 1]) {
      const z = dir * (len - 1.921);
      cyl(x, -0.64, z, 1.148, 0.282, 1.148, rubber, 0, 0, Math.PI / 2);
      cyl(
        x + k * 0.151,
        -0.64,
        z,
        0.697,
        0.042,
        0.697,
        steel,
        0,
        0,
        Math.PI / 2,
        metal,
      );
      cyl(
        x + k * 0.183,
        -0.64,
        z,
        0.331,
        0.042,
        0.331,
        rubber,
        0,
        0,
        Math.PI / 2,
      );
    }
  }
  top();
  box(0, 2.416, 0, 2 * half, 0.216, len * 2, white);
  base();
  for (let dir of [-1, 1]) {
    const z = dir * len;
    box(0, 1.14, z, 2 * half, 2.294, 0.115, white);
    box(
      0,
      1.785,
      z - dir * 0.076,
      2.256,
      0.32,
      0.041,
      "white",
      0,
      dir > 0 ? Math.PI : 0,
      0,
      led,
    );
    box(0, 0.76, z - dir * 0.077, 1.129, 1.52, 0.055, steel);
    curve(0, 1.045, z - dir * 0.124, 0.843, 0.721, 0.064, "#27405a");
  }
  curve(0, 0.648, -len - 0.636, 2 * half + 0.056, 2.87, 1.318, red);
  for (let k of [-1, 1]) {
    curve(
      k * half * 0.48,
      1.231,
      -len - 1.297,
      half * 0.903,
      1.154,
      0.157,
      "#142836",
    );
    curve(
      k * half * 0.74,
      0.041,
      -len - 1.321,
      0.534,
      0.174,
      0.122,
      "#ffefc5",
      0,
      0,
      0,
      glow,
    );
  }
}
export function busSeat(v, s) {
  const { box, curve, cyl, metal, satin } = v;
  const { x, z } = s;

  const shade = "#275583";
  const edge = "#3a4451";
  box(x, 0.231, z, 0.315, 0.414, 0.29, edge, 0, 0, 0, metal);
  curve(x, 0.442, z, 0.482, 0.123, 0.458, shade, 0, 0, 0, satin, s);
  curve(x, 0.714, z + 0.197, 0.485, 0.578, 0.093, shade, 0.067, 0, 0, satin, s);
  cyl(x, 1.039, z + 0.208, 0.033, 0.478, 0.033, edge, 0, 0, Math.PI / 2, metal);
  curve(
    x,
    0.897,
    z + 0.133,
    0.43,
    0.127,
    0.061,
    "#477ea7",
    0,
    0,
    0,
    satin,
    s,
  );
}

export function palms(group, groundY) {
  const leaves = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1, 6, 1),
    new T.MeshStandardMaterial({ side: T.DoubleSide }),
    420,
  );
  const pos = leaves.geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) + 0.5;
    pos.setXYZ(
      i,
      u,
      Math.sin(Math.PI * u) * 0.25 - u * 0.15,
      pos.getY(i) * Math.sin(Math.PI * u) * 0.26,
    );
  }
  leaves.geometry.computeVertexNormals();
  const trunk = new T.InstancedMesh(
    new T.CylinderGeometry(0.125, 0.24, 1, 8),
    new T.MeshStandardMaterial({ color: "#66533c" }),
    30,
  );
  for (let i = 0; i < 30; i++) {
    const x = -10 - Math.random() * 15,
      z = i * 5 - 70,
      h = 4 + Math.random() * 5;
    trunk.setMatrixAt(
      i,
      new T.Matrix4().makeScale(1, h, 1).setPosition(x, groundY + h / 2, z),
    );
    for (let j = 0; j < 14; j++) {
      const m = new T.Matrix4().makeRotationFromEuler(
        new T.Euler(0, 2.399 * j, 0.4 - Math.random() * 0.96, "YXZ"),
      );
      leaves.setMatrixAt(
        i * 14 + j,
        m.scale(new T.Vector3(3, 3, 3)).setPosition(x, groundY + h, z),
      );
      leaves.setColorAt(
        i * 14 + j,
        new T.Color().setHSL(0.221, 0.52, 0.142 + Math.random() * 0.149),
      );
    }
  }
  const shrubs = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 1),
    new T.MeshStandardMaterial({ flatShading: true }),
    680,
  );
  for (let i = 0; i < 680; i++) {
    const h = Math.random() * 3 + 1.1;
    shrubs.setMatrixAt(
      i,
      new T.Matrix4()
        .makeScale(2.3, h, 2.4)
        .setPosition(-16 - Math.random() * 26, groundY, i * 0.26 - 84),
    );
    shrubs.setColorAt(
      i,
      new T.Color().setHSL(
        0.217 + Math.random() * 0.08,
        0.4,
        0.094 + Math.random() * 0.116,
      ),
    );
  }
  group.add(leaves, trunk, shrubs);
}
