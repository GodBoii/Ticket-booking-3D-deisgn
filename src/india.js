import * as T from "three";
const signs = {
  vande: ["पुणे   PUNE", "वाराणसी   VARANASI", "मैसूरु   MYSURU"],
  suburban: ["विरार   VIRAR", "ठाणे   THANE", "कल्याण   KALYAN"],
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
  } else if (code === "suburban") {
    board(label, 0, 0.387, -10.631, 1.484, 0.287, Math.PI, black, gold);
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
    if (code === "vande") {
      board(
        "वंदे भारत",
        k * 1.719,
        0.43,
        -9.28,
        1.77,
        0.418,
        side,
        "#f1f4fa",
        "#113273",
      );
      board(
        "भारतीय रेल   INDIAN RAILWAYS",
        k * 1.695,
        0.04,
        -2.25,
        4.69,
        0.32,
        side,
        "#f1f4fa",
        "#163981",
      );
    }
    if (code === "suburban")
      board(
        "प रे   •   WR",
        k * 1.74,
        -0.066,
        3.47,
        2.82,
        0.49,
        side,
        "#71206f",
        "white",
      );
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
export function indiaCabin(v, t, model) {
  const { box, curve, cyl, part, metal, glow, top, base } = v;
  const { local, publicBus } = model,
    rail = t === 1;
  const half = rail ? 1.99 : 1.64,
    len = local ? 7.74 : rail ? 7.5 : 6;
  const white = "#dbdfe0",
    steel = "#bbc5cf",
    blue = "#1858a0",
    red = "#c61827",
    rubber = "#1c2229";
  const band = local ? "#932689" : rail ? blue : red;
  const led = new T.MeshBasicMaterial({
    map: lettering(
      signs[model.service.model][model.trip],
      "#ffb42b",
      "#101317",
    ),
  });
  const letteringMat = new T.MeshBasicMaterial({
    map: lettering(
      local
        ? "मुंबई लोकल   •   MUMBAI LOCAL"
        : rail
          ? "वंदे भारत   •   VANDE BHARAT"
          : "ಕರ್ನಾಟಕ ಸಾರಿಗೆ   •   KSRTC",
      "white",
      band,
    ),
  });
  box(
    0,
    -0.153,
    0,
    half * 2,
    0.3,
    len * 2,
    local ? "#898c92" : rail ? "#404868" : "#535661",
  );
  curve(0, -0.48, 0, half * 2 + 0.1, 0.448, len * 2 + 0.23, band);
  for (const k of [-1, 1]) {
    const x = k * half;
    box(x, 0.365, 0, 0.107, 0.79, len * 2, white);
    box(x, 0.562, 0, 0.133, 0.085, len * 2, band);
    box(x, 0.24, 0, 0.131, 0.42, len * 2, local ? band : rail ? white : red);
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
    box(
      k * 0.307,
      0.006,
      0,
      0.044,
      0.012,
      len * 2,
      rail ? "#d4d9da" : "#f9b826",
    );
    for (const s of model.seats.filter((s) => s.c === 0)) {
      const z = s.z;
      const size = local ? 1.42 : rail ? 1.21 : 0.931;
      box(x, 1.293, z - size / 2, 0.12, 1.12, 0.105, white);
      box(x, 1.813, z, 0.132, 0.109, size, band);
      if (local || publicBus) {
        for (let j = 0; j < (local ? 7 : 3); j++)
          cyl(
            x,
            0.832 + j * (local ? 0.133 : 0.185),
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
      } else curve(x - 0.08 * k, 1.746, z, 0.08, 0.123, size - 0.08, "#96acc9");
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
    if (rail && !local) {
      for (let i = 0; i < 7; i++) {
        if ((i + k + 2) % 3 === 0) continue;
        const z = -len + 1.22 + i * 2.06,
          x = k * (half - 0.33);
        curve(
          x,
          2.091,
          z,
          0.442,
          0.251,
          0.73,
          ["#a34b27", "#18314d", "#4d5859", "#64313d"][i % 4],
        );
        for (const offset of [-0.21, 0.21])
          curve(x, 2.09, z + offset, 0.461, 0.269, 0.039, "#222633");
        box(x - k * 0.246, 2.1, z, 0.035, 0.062, 0.2, steel);
      }
    }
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
    if (local || publicBus) {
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
        part(
          loop,
          k * 0.418,
          1.814,
          z,
          1,
          1,
          1,
          local ? "#244c91" : "#f7bd35",
          0,
          0.58,
        );
      }
    }
    base();
    if (local)
      for (let z of [-5.96, -2.98, 0, 2.98, 5.96])
        cyl(k * 0.48, 1.075, z, 0.039, 2.15, 0.039, steel, 0, 0, 0, metal);
    for (let dir of [-1, 1]) {
      for (let offset of rail ? [-0.64, 0.64] : [0]) {
        const z = dir * (len - 1.921) + offset;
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
    if (rail) box(k * 1.304, -1.253, 0, 0.154, 0.113, 38, steel);
  }
  top();
  box(0, 2.416, 0, 2 * half, 0.216, len * 2, white);
  if (local)
    for (let z = -6; z <= 6; z += 3) {
      cyl(0, 2.235, z, 0.61, 0.056, 0.61, steel);
      for (let j = 0; j < 4; j++)
        box(0, 2.194, z, 0.07, 0.03, 0.61, rubber, 0, (j * Math.PI) / 4);
      cyl(0, 2.158, z, 0.176, 0.085, 0.176, steel);
    }
  base();
  for (let dir of [-1, 1]) {
    const z = dir * len;
    box(0, 1.14, z, 2 * half, 2.294, 0.115, local ? "#ccd3cc" : white);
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
  if (rail)
    for (let z = -19; z < 19; z += 0.631)
      box(0, -1.38, z, 3.55, 0.14, 0.23, "#493534");
  const nose = local ? "#ffb10b" : publicBus ? red : white;
  curve(
    0,
    0.648,
    -len - 0.636,
    2 * half + 0.056,
    2.87,
    1.318,
    nose,
    rail && !local ? -0.15 : 0,
  );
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
export function commuterSeat(v, s, local) {
  const { box, curve, cyl, metal, satin } = v;
  const { x, z, r } = s;
  const dir = local && r % 2 === 0 ? -1 : 1;
  const shade = local ? "#6591b2" : "#275583";
  const edge = local ? "#b2b9c2" : "#3a4451";
  box(x, 0.231, z, 0.315, 0.414, 0.29, edge, 0, 0, 0, metal);
  curve(x, 0.442, z, 0.482, 0.123, 0.458, shade, 0, 0, 0, satin, s);
  curve(
    x,
    0.714,
    z + dir * 0.197,
    0.485,
    0.578,
    0.093,
    shade,
    0.067 * dir,
    0,
    0,
    satin,
    s,
  );
  cyl(
    x,
    1.039,
    z + dir * 0.208,
    0.033,
    0.478,
    0.033,
    edge,
    0,
    0,
    Math.PI / 2,
    metal,
  );
  if (local)
    for (let i = 0; i < 5; i++)
      box(
        x,
        0.572 + i * 0.083,
        z + dir * 0.145,
        0.475,
        0.009,
        0.009,
        "#a2bdcf",
      );
  if (!local)
    curve(
      x,
      0.897,
      z + dir * 0.133,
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

export function station(repeat, group, model, maps) {
  const blue = "#236093",
    steel = "#b3bec6";
  const row = (x, y, spacing = 6) =>
    Array.from({ length: 21 }, (_, i) => [x, y, (i - 10) * spacing]);
  repeat([8, 1.29, 126], "#988276", [[-6.52, 0.62, 0]]);
  repeat([8, 0.095, 126], "#b78870", [[-6.52, 1.306, 0]]);
  repeat([0.18, 0.015, 126], "#ffc032", [[-3.071, 1.36, 0]]);
  repeat([0.17, 0.89, 2.99], "#be382e", row(-2.49, 0.815));
  repeat(
    [0.17, 0.89, 2.99],
    "#f3ead9",
    row(-2.49, 0.815).map(([x, y, z]) => [x, y, z + 3]),
  );
  repeat([0.19, 4.72, 0.21], blue, row(-6.5, 3.64));
  repeat([0.36, 1.7, 0.36], steel, row(-6.5, 2.12));
  repeat([7.92, 0.21, 0.14], steel, row(-6.5, 5.78));
  repeat([8.15, 0.15, 126], blue, [[-6.49, 5.99, 0]]);
  repeat([0.15, 0.41, 126], blue, [[-2.41, 5.87, 0]]);
  repeat(
    [1.83, 0.21, 0.51],
    "#e7e1d2",
    row(-6.5, 1.81).map(([x, y, z]) => [x + 1.4, y, z + 2]),
  );
  repeat(
    [1.83, 0.55, 0.13],
    "#bc4331",
    row(-6.5, 2.12).map(([x, y, z]) => [x + 1.4, y, z + 2.24]),
  );
  const boards = [
    "चर्चगेट   CHURCHGATE",
    "छत्रपति शिवाजी महाराज टर्मिनस    CSMT",
    "दादर   DADAR",
  ];
  const board = lettering(boards[model.trip], "#201a12", "#ffba00");
  maps.push(board);
  for (let z = -54; z <= 54; z += 18) {
    const sign = new T.Mesh(
      new T.PlaneGeometry(4.3, 0.8),
      new T.MeshBasicMaterial({ map: board, side: T.DoubleSide }),
    );
    sign.rotation.y = Math.PI / 2;
    sign.position.set(-3.08, 3.463, z + 2);
    group.add(sign);
  }
  const towers = [],
    windows = [],
    balconies = [];
  for (let j = 0; j < 16; j++) {
    const z = j * 12 - 90,
      x = -23 - (j % 4) * 4,
      h = 8 + ((j * 7) % 13);
    towers.push([x, h * 0.5, z, h]);
    for (let level = 2; level < h; level += 2.3) {
      balconies.push([x + 4.5, level - 0.74, z]);
      for (let i = -2; i <= 2; i++)
        windows.push([x + 4.51, level, z + i * 1.8]);
    }
  }
  for (const [x, y, z, h] of towers) repeat([9, h, 10], "#e6cbaa", [[x, y, z]]);
  repeat(
    [1.42, 1.2, 0.21],
    "#485771",
    windows.map(([x, y, z]) => [
      x - 4.5 + (z - Math.round(z / 12) * 12),
      y,
      Math.round(z / 12) * 12 - 5,
    ]),
  );
  repeat([0.21, 1.2, 1.13], "#425167", windows);
  repeat([1.27, 0.164, 10], steel, balconies);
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
