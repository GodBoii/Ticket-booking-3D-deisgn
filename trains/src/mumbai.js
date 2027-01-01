import * as T from "three";

export const localStops = [
  ["चर्चगेट", "CHURCHGATE", "VIRAR", "विरार"],
  ["छत्रपती शिवाजी महाराज टर्मिनस", "CSMT", "THANE", "ठाणे"],
  ["दादर", "DADAR", "KALYAN", "कल्याण"],
];

export function localSigns(group, sign, trip) {
  const [, , to, dev] = localStops[trip];
  const dark = "#15191c",
    gold = "#ffb937";
  sign(
    group,
    dev + "   " + to,
    0,
    2.19,
    -10.596,
    1.829,
    0.301,
    Math.PI,
    dark,
    gold,
  );
  sign(
    group,
    trip === 0 ? "WR    5062" : "CR    5294",
    0,
    0.318,
    -10.587,
    1.091,
    0.271,
    Math.PI,
    dark,
    "#f5eacf",
  );
  for (const s of [-1, 1]) {
    const angle = (s * Math.PI) / 2;
    for (let i = 0; i < 7; i++) {
      const z = i * 21.18;
      sign(
        group,
        trip === 0 ? "प रे    WESTERN RAILWAY" : "म रे    CENTRAL RAILWAY",
        s * 1.764,
        0.273,
        z - 4.865,
        3.567,
        0.365,
        angle,
        "#8b236e",
        "#fff8dd",
      );
      sign(
        group,
        String((trip === 0 ? 5062 : 5294) + i),
        s * 1.764,
        0.254,
        z + 4.86,
        1.016,
        0.287,
        angle,
        "#8b236e",
        "#fff8dd",
      );
      sign(
        group,
        "II",
        s * 1.763,
        1.945,
        z + 6.86,
        0.219,
        0.183,
        angle,
        "#ece4d5",
        "#211e22",
      );
    }
  }
}

export function mumbaiDistrict({
  block,
  beam,
  sign,
  iron,
  yard,
  maps,
  labels,
  model,
}) {
  const [native, english] = localStops[model.trip];
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 768;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#faf7ea";
  ctx.fillRect(0, 0, 768, 768);
  ctx.strokeStyle = "#d22f28";
  ctx.lineWidth = 69;
  ctx.beginPath();
  ctx.arc(384, 384, 304, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#171a22";
  ctx.textAlign = "center";
  ctx.font = "bold 75px Nirmala UI, sans-serif";
  ctx.fillText(native, 384, 261, 450);
  ctx.fillText(native, 384, 575, 451);
  ctx.fillStyle = "#153880";
  ctx.fillRect(0, 300, 768, 159);
  ctx.fillStyle = "#fff";
  ctx.font = "bold 99px Arial";
  ctx.fillText(english, 384, 415, 723);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  maps.push(map);
  const plaque = new T.MeshStandardMaterial({ map, roughness: 0.45 });
  labels.set("roundel", plaque);
  for (const side of [-1, 1]) {
    const x = side < 0 ? -3.72 : 14.55;
    for (let z = -38; z < 116; z += 24) {
      block(x, 1.025, z, 0.092, 2.67, 0.092, "#605c50", iron);
      block(x, 1.671, z, 0.101, 1.601, 1.601, "#65615a", iron);
      const panel = new T.Mesh(new T.PlaneGeometry(1.57, 1.57), plaque);
      panel.rotation.y = (-side * Math.PI) / 2;
      panel.position.set(x - side * 0.054, 1.671, z);
      yard.add(panel);
    }
    // Riveted columns, roof purlins, fluorescent fixtures and service conduits.
    const post = side < 0 ? -6.96 : 17.79;
    for (let j = -7; j < 17; j++) {
      const z = 8 * j + 1;
      for (const k of [-1, 1]) {
        block(post + 0.13 * k, 2.34, z, 0.055, 1.96, 0.338, "#407083", iron);
        for (let i = 0; i < 6; i++)
          block(
            post + 0.165 * k,
            1.55 + i * 0.3,
            z,
            0.021,
            0.039,
            0.039,
            "#bcc3bc",
            iron,
          );
        beam([post, 1.68, z], [post, 3.32, z + k * 2.3], 0.09, "#577684");
        block(post, 3.29, z, 0.084, 0.093, 8, "#575858", iron);
      }
      if (j % 3 === 1)
        sign(
          yard,
          "निकास   EXIT   ↑",
          post - side * 1.73,
          2.746,
          z,
          2.3,
          0.435,
          (-side * Math.PI) / 2,
          "#156352",
          "#fff7e1",
        );
    }
    // Multiple street depths, balcony slabs, grilles, AC units and rooftop tanks.
    for (let i = 0; i < 24; i++) {
      const z = i * 10.97 - 74;
      const x = side * (side === -1 ? 22 : 32) + side * ((i * 13) % 7);
      const floors = 3 + ((i * 17 + 3) % 10);
      const wall = [
        "#c6aa88",
        "#dfcfaa",
        "#aba99e",
        "#c19e85",
        "#aeb9ba",
        "#d2bca8",
      ][i % 6];
      const face = x - side * 4.54;
      block(x, floors * 1.365 - 1, z, 9, floors * 2.73, 10.36, wall);
      block(x, floors * 2.73 - 0.84, z, 9.43, 0.34, 10.73, "#756b63");
      block(x + 1, floors * 2.73 + 0.39, z + 2, 2.86, 2.22, 2.94, "#555a58");
      block(
        x - 2.27,
        floors * 2.73 + 0.76,
        z - 1.81,
        0.08,
        3.12,
        0.08,
        "#484340",
      );
      for (let f = 0; f < floors; f++) {
        const y = f * 2.73 + 0.57;
        block(face, y - 1.04, z, 0.942, 0.143, 10.44, "#988d7d");
        for (let k = 0; k < 4; k++) {
          const a = z - 3.87 + 2.55 * k;
          block(face, y, a, 0.181, 1.705, 1.783, "#ede4d1");
          block(
            face - side * 0.11,
            y,
            a,
            0.147,
            1.54,
            1.581,
            ["#36414a", "#555b60", "#726554", "#416171"][(i + k + 3 * f) % 4],
          );
          block(face - side * 0.221, y, a, 0.09, 1.542, 0.057, "#ada79b");
          block(
            x - 3.08 + k * 2.06,
            y,
            z - 5.214,
            1.503,
            1.575,
            0.14,
            "#3a454b",
          );
          if ((f + i + k) % 4 === 0)
            block(
              face - side * 0.297,
              y - 0.62,
              a + 0.662,
              0.612,
              0.47,
              0.717,
              "#d6d3c2",
            );
        }
        for (let n = 0; n < 3; n++)
          block(
            face - side * 0.42,
            y - 0.74 + 0.239 * n,
            z,
            0.049,
            0.05,
            10.36,
            "#554f4a",
          );
      }
    }
  }
}
