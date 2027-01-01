import { stationFronts } from "./location";
import { platform } from "./platform";
import { scanned } from "./scans";
import { fleetSigns, marathiStops } from "./msrtc";
import * as T from "three";
import { surface, vehicleFinish } from "./finishes";
import { palms } from "./india";
import { trips, schedules } from "./data";

const road = -1.216;
const ink = "#122439",
  cream = "#f6e6c8",
  amber = "#ffbc50",
  steel = "#65727b";
const names = [
  ["ಬೆಂಗಳೂರು", "ಗೋವಾ"],
  ["హైదరాబాద్", "బెంగళూరు"],
  ["पुणे", "मुंबई"],
];

function panel(text, fg, bg, ratio) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = Math.min(1024, Math.round(1024 / ratio));
  const g = c.getContext("2d");
  g.fillStyle = bg;
  g.fillRect(0, 0, c.width, c.height);
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = fg;
  g.font = "bold " + Math.round(c.height * 0.67) + 'px "Nirmala UI", Arial';
  g.fillText(text, 512, c.height * 0.53, 952);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return new T.MeshBasicMaterial({ map });
}

export function busTerminal(scene, source, model, maps, refresh) {
  const yard = new T.Group(),
    group = new T.Group();
  const vehicle = source.clone();
  group.add(vehicle);
  scene.add(group, yard);
  const [city, destination] = (model.service.routes ?? trips[2])[model.trip]
    .toUpperCase()
    .split(" → ");
  const [native, arrival] = (model.publicBus ? marathiStops : names)[
    model.trip
  ];
  const concrete = scanned("concrete_floor_02", refresh, maps),
    metal = surface("steel"),
    paint = surface("paint"),
    lit = new T.MeshBasicMaterial();
  const asphalt = scanned("asphalt_03", refresh, maps);
  platform(yard, false, model.bed, maps);
  stationFronts(yard, false, model.bed, maps, refresh);
  const batches = new Map(),
    labels = new Map(),
    unit = new T.BoxGeometry(),
    obj = new T.Object3D();
  function block(x, y, z, w, h, d, col, m = concrete, rx = 0, ry = 0, rz = 0) {
    obj.position.set(x, y, z);
    obj.rotation.set(rx, ry, rz);
    obj.scale.set(w, h, d);
    obj.updateMatrix();
    if (!batches.has(m)) batches.set(m, []);
    batches.get(m).push([obj.matrix.clone(), new T.Color(col)]);
  }
  function sign(parent, text, x, y, z, w, h, angle, fg = cream, bg = ink) {
    const key = [text, fg, bg, w / h].join("|");
    if (!labels.has(key)) labels.set(key, panel(text, fg, bg, w / h));
    const panelMesh = new T.Mesh(new T.PlaneGeometry(w, h), labels.get(key));
    panelMesh.rotation.y = angle;
    panelMesh.position.set(x, y, z);
    parent.add(panelMesh);
  }
  const side = Math.PI / 2;
  if (model.publicBus) fleetSigns(group, sign, model, labels);
  else {
    sign(
      group,
      arrival + "   " + destination,
      0,
      1.951,
      -7.489,
      1.787,
      0.242,
      Math.PI,
      amber,
      "#0e1118",
    );
    sign(
      group,
      "KA 51 D 2937",
      0,
      -0.721,
      -7.689,
      0.549,
      0.137,
      Math.PI,
      "#151617",
      amber,
    );
    sign(
      group,
      "M A L A B A R",
      0,
      0.143,
      -7.684,
      1.315,
      0.169,
      Math.PI,
      cream,
      "#102134",
    );
    sign(group, "MALABAR TRAVELS", 0, 1.509, 7.4, 2.09, 0.316, 0);
    sign(group, "KA 51 D 2937", 0, -0.639, 7.421, 0.532, 0.128, 0, ink, amber);
    for (const s of [-1, 1]) {
      sign(
        group,
        "M A L A B A R    T R A V E L S",
        s * 1.363,
        1.351,
        0,
        5.234,
        0.283,
        s * side,
        cream,
        "#142f4b",
      );
      sign(
        group,
        "A C    S L E E P E R",
        s * 1.338,
        -0.342,
        -0.27,
        2.42,
        0.203,
        s * side,
        amber,
        "#122a49",
      );
    }
  }
  const glass = new Map();
  vehicle.traverse((o) => {
    if (!o.isMesh) return;
    if (!glass.has(o.material)) {
      const m = vehicleFinish(o.material.clone());
      if (m.name === "coachPane") {
        m.transparent = true;
        m.opacity = 0.56;
        m.depthWrite = false;
        m.metalness = 0.34;
        m.roughness = 0.125;
      }
      if (m.name === "curtainGlass") {
        m.transparent = true;
        m.opacity = 0.37;
        m.depthWrite = false;
        m.metalness = 0.48;
        m.roughness = 0.16;
      }
      if (m.name === "cabinGlow") {
        m.emissive.set("#ffae55");
        m.emissiveIntensity = 1.38;
      }
      glass.set(o.material, m);
    }
    o.material = glass.get(o.material);
  });
  // Chamfered tread blocks run across the four grooves in each tyre.
  const axles = model.bed ? [-4.734, 3.647, 5.052] : [-3.696, 3.438];
  const tread = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshStandardMaterial({ color: 0x272729, roughness: 0.86 }),
    axles.length * 2 * 52 * 4,
  );
  const treadPart = new T.Object3D();
  let id = 0;
  for (const z of axles)
    for (const side of [-1, 1])
      for (let i = 0; i < 52; i++) {
        const a = (i * Math.PI) / 26;
        for (let rib = 0; rib < 4; rib++) {
          treadPart.position.set(
            side * (0.978 + rib * 0.071),
            -0.68 + 0.536 * Math.cos(a),
            z + 0.536 * Math.sin(a),
          );
          treadPart.scale.set(0.064, 0.009, 0.044);
          treadPart.rotation.set(a, rib < 2 ? 0.29 : -0.29, 0);
          treadPart.updateMatrix();
          tread.setMatrixAt(id++, treadPart.matrix);
        }
      }
  tread.receiveShadow = true;
  group.add(tread);
  // Kerbside lay-by, asphalt carriageway, dashed lane lines and pedestrian crossing.
  block(0, road - 0.119, 0, 140, 0.21, 240, "#4e4b49", asphalt);
  block(-5.99, road + 0.087, 0, 8.06, 0.224, 94, "#b49e87");
  for (let j = -48; j < 48; j++) {
    block(
      -1.966,
      road + 0.102,
      j * 0.96,
      0.248,
      0.231,
      0.951,
      j % 2 ? "#34343b" : "#edc252",
    );
    block(-5.984, road + 0.2, j * 0.96, 7.82, 0.004, 0.015, "#685d55");
    if (j % 3 === 0)
      block(4.05, road + 0.001, j * 1.67, 0.109, 0.008, 2.386, cream);
    if (j % 4 === 0)
      block(8.46, road + 0.001, j * 1.91, 0.123, 0.008, 3.88, cream);
  }
  for (const x of [11.95, 12.21, -1.65])
    block(x, road, 0, 0.104, 0.007, 155, "#eab753");
  for (let j = 0; j < 15; j++)
    block(-1.36 + j * 0.885, road, -13.62, 0.47, 0.007, 3.055, "#e4dcc5");
  for (let i = -2; i < 3; i++) {
    const z = i * 18.1;
    block(1.842, road, z, 0.114, 0.01, 16.78, "#e9dbb8");
    for (const k of [-1, 1])
      block(1.214, road, z + k * 8.34, 1.322, 0.01, 0.111, "#e9dbb8");
    block(6.24, road, z, 0.178, 0.009, 2.77, cream);
    for (const k of [-1, 1])
      block(
        6.24 + k * 0.361,
        road,
        z - 0.836,
        0.173,
        0.009,
        1.32,
        cream,
        paint,
        0,
        k * 0.61,
      );
  }
  // Covered platform with steel cantilevers, strip lights and bay numbers.
  for (let i = -7; i <= 7; i++) {
    const z = i * 6.04;
    block(-5.685, 0.881, z, 0.27, 3.809, 0.33, steel, metal);
    block(-5.685, -0.462, z, 0.451, 1.067, 0.51, "#aa6844");
    block(-5.714, 2.793, z, 6.966, 0.17, 0.186, steel, metal);
    for (const k of [-1, 1]) {
      block(
        -5.69 + k * 1.11,
        2.16,
        z,
        0.113,
        2.596,
        0.13,
        steel,
        metal,
        0,
        0,
        -k * 1.073,
      );
      block(
        -5.71 + k * 1.772,
        3.094,
        z,
        3.674,
        0.135,
        6.045,
        "#6a848e",
        metal,
        0,
        0,
        -k * 0.092,
      );
      block(-5.71 + k * 3.577, 2.91, z, 0.094, 0.386, 6.044, "#1a4357", paint);
      block(-5.71 + k * 3.625, 2.844, z, 0.012, 0.055, 6.034, "#e89c42", lit);
      block(-5.71 + k * 2.326, 2.657, z, 0.177, 0.054, 3.338, "#fff0be", lit);
      for (let l = 1; l < 5; l++)
        block(
          -5.71 + k * l * 0.752,
          3.073 - l * 0.064,
          z,
          0.071,
          0.124,
          6.046,
          steel,
          metal,
        );
    }
    // One bay spans three canopy sections. Place its marker beside the entrance.
    if ((i + 1) % 3 === 0) {
      for (const dz of [-0.321, 0.321])
        block(-2.659, 2.526, z + dz, 0.032, 0.541, 0.038, steel, metal);
      block(-2.659, 1.938, z, 0.122, 0.905, 0.975, ink, paint);
      sign(
        yard,
        String(12 + (i + 1) / 3).padStart(2, "0"),
        -2.591,
        1.939,
        z,
        0.931,
        0.829,
        side,
        ink,
        amber,
      );
    }
    block(-9.264, 0.852, z, 0.317, 3.866, 6.046, "#c7bda6");
    if (i % 2 === 0) {
      block(-8.274, 0.174, z, 1.771, 2.352, 4.93, "#874232");
      block(-7.376, 0.603, z, 0.079, 1.196, 4.646, "#242932");
      sign(
        yard,
        i === 0
          ? model.publicBus
            ? "MSRTC   •   तिकीट खिडकी"
            : "MALABAR   •   TICKETS"
          : "TEA   •   COFFEE   •   SNACKS",
        -7.302,
        1.687,
        z,
        4.931,
        0.636,
        side,
        cream,
        i === 0 ? ink : "#8e3923",
      );
      block(-7.145, 0.048, z, 0.616, 0.112, 4.932, cream);
      if (i === 0) {
        for (const dz of [-1.1, 1.1]) {
          block(-7.265, 0.36, dz, 0.087, 0.51, 0.68, ink, paint);
          block(-7.216, 0.36, dz, 0.021, 0.442, 0.615, "#517a89", lit);
          block(-7.122, 0.124, dz, 0.177, 0.023, 0.519, "#182737", metal);
        }
      } else block(-7.213, 1.283, z, 0.134, 0.035, 4.46, "#ffda83", lit);
      for (const k of [-1, 1])
        block(-7.308, 0.59, z + k * 1.46, 0.071, 1.32, 0.06, steel, metal);
    } else {
      for (let j = 0; j < 5; j++) {
        const a = z + j * 0.673 - 1.346;
        block(-4.444, -0.537, a, 0.513, 0.064, 0.634, "#638493", metal);
        block(
          -4.702,
          -0.275,
          a,
          0.063,
          0.531,
          0.636,
          "#7895a3",
          metal,
          0,
          0,
          0.122,
        );
        block(-4.472, -0.404, a - 0.297, 0.493, 0.045, 0.043, steel, metal);
      }
      for (const dz of [-1.2, 1.2])
        block(-4.458, -0.779, z + dz, 0.339, 0.432, 0.163, steel);
      for (let j = 0; j < 4; j++)
        block(
          -9.038,
          0.314,
          z - 2.2 + 1.433 * j,
          0.108,
          2.501,
          1.287,
          "#31485b",
        );
    }
  }
  for (let j = 0; j < 7; j++)
    block(-2.413 - j * 0.95, road + 0.199, 0, 0.012, 0.007, 92, "#675b50");
  for (let j = 0; j < 4; j++)
    block(-2.162 - j * 0.062, road + 0.212, 0, 0.049, 0.009, 92, "#ffbc35");
  // The departure board stays readable through the lower windows.
  block(-5.56, 1.351, -2.89, 0.11, 1.352, 2.908, ink, metal);
  for (const offset of [-1.13, 1.13])
    block(-5.56, 2.381, -2.89 + offset, 0.039, 0.726, 0.046, steel, metal);
  sign(
    yard,
    "DEPARTURES   •   BAY 12",
    -5.497,
    1.785,
    -2.89,
    2.852,
    0.354,
    side,
    ink,
    amber,
  );
  for (let i = 0; i < 3; i++) {
    const hour = (model.service.times ?? schedules[2])[i];
    sign(
      yard,
      hour + "    " + destination,
      -5.497,
      1.411 - 0.276 * i,
      -2.89,
      2.817,
      0.257,
      side,
      i ? cream : amber,
      "#10161e",
    );
  }
  // Platform luggage and trolley.
  for (const z of [-7.681, 4.8, 15.6]) {
    block(-3.48, -0.835, z, 0.715, 0.073, 1.244, steel, metal);
    for (const k of [-1, 1]) {
      block(
        -3.48 + 0.318 * k,
        -0.34,
        z + 0.553,
        0.031,
        0.965,
        0.032,
        steel,
        metal,
      );
      for (const dz of [-0.47, 0.47])
        block(
          -3.48 + 0.27 * k,
          -0.941,
          z + dz,
          0.075,
          0.149,
          0.142,
          ink,
          paint,
        );
    }
    block(-3.48, 0.135, z + 0.55, 0.665, 0.044, 0.044, steel, metal);
    for (let i = 0; i < 3; i++) {
      const a = z - 0.399 + i * 0.311;
      block(
        -3.48,
        -0.492,
        a,
        0.501,
        0.616,
        0.282,
        ["#366170", "#74342c", "#bf8646"][i],
        paint,
      );
      block(-3.48, -0.164, a, 0.197, 0.042, 0.057, ink, paint);
      for (let j = 0; j < 4; j++)
        block(
          -3.223,
          -0.47,
          a - 0.098 + j * 0.065,
          0.026,
          0.452,
          0.017,
          trimColor(i),
          paint,
        );
    }
  }
  function trimColor(i) {
    return ["#293e4a", "#532825", "#a76932"][i];
  }
  for (let j = -10; j <= 10; j++) {
    const z = j * 3.76;
    block(-1.824, road + 0.009, z, 0.186, 0.017, 0.788, "#23252b", metal);
    for (let i = 0; i < 10; i++)
      block(
        -1.824,
        road + 0.021,
        z - 0.361 + i * 0.079,
        0.176,
        0.016,
        0.026,
        steel,
        metal,
      );
  }
  // Fascia over the departure stands and route display.
  block(-3.88, 3.927, -4.07, 0.18, 1.247, 7.87, ink, metal);
  for (const k of [-1, 1])
    block(-3.88, 3.356, -4.07 + k * 3.413, 0.109, 1.251, 0.121, steel, metal);
  sign(
    yard,
    native + "    " + city,
    -3.778,
    4.142,
    -4.07,
    7.761,
    0.67,
    side,
    "#fff3cc",
    "#193b4f",
  );
  sign(
    yard,
    model.publicBus
      ? "महाराष्ट्र राज्य मार्ग परिवहन महामंडळ    •    MSRTC"
      : "INTERCITY   •   DEPARTURES",
    -3.778,
    3.578,
    -4.07,
    7.761,
    0.436,
    side,
    amber,
    ink,
  );
  for (const k of [-1, 1]) {
    for (let j = 0; j < 8; j++) {
      const x = k * (16.46 + 0.267 * (j % 3)),
        z = -21 + j * 6.632;
      block(x, road + 0.37, z, 0.071, 0.756, 0.087, "#76726a", metal);
      block(x, road + 0.681, z + 3.316, 0.128, 0.118, 6.68, "#bbb09c", metal);
    }
  }
  // Buildings on the far side of the access road. Lit rooms break up the skyline.
  for (const s of [-1, 1])
    for (let j = 0; j < 18; j++) {
      const z = j * 8.85 - 70,
        x = s * (22 + ((j * 5) % 7));
      const floors = 2 + ((j * 11) % 5);
      block(
        x,
        road + floors * 1.379,
        z,
        8.32,
        floors * 2.758,
        8.334,
        ["#927e6d", "#bfab8e", "#93877e", "#899398"][j % 4],
      );
      block(x, road + floors * 2.758, z, 8.712, 0.293, 8.68, steel);
      for (let l = 0; l < floors; l++) {
        const y = road + 1.306 + 2.758 * l;
        const facade = x - s * 4.55;
        if (l > 0) {
          for (const dy of [-0.68, -0.38, -0.12])
            block(facade, y + dy, z, 0.049, 0.047, 8.28, steel, metal);
          for (let post = -8; post <= 8; post++)
            block(
              facade,
              y - 0.515,
              z + post * 0.49,
              0.042,
              0.86,
              0.041,
              steel,
              metal,
            );
          if ((l + j) % 3 !== 0) {
            block(
              x - s * 4.29,
              y + 0.59,
              z + 1.84,
              0.36,
              0.59,
              0.92,
              "#b5aca0",
            );
            for (let vane = -3; vane <= 3; vane++)
              block(
                x - s * 4.48,
                y + 0.58 + vane * 0.06,
                z + 1.84,
                0.025,
                0.027,
                0.72,
                "#5c6062",
              );
          }
        }
        block(x - s * 4.13, y - 0.971, z, 0.909, 0.143, 8.322, "#766959");
        for (let k = 0; k < 4; k++) {
          const warm = (l * 3 + j + k * 7) % 5 < 2;
          for (const dir of [-1, 1])
            block(
              x - s * 4.177,
              y,
              z - 3 + k * 2 + dir * 0.349,
              0.058,
              1.305,
              0.663,
              warm ? "#efbc7e" : "#344758",
              warm ? lit : paint,
            );
          block(
            x - 3 + k * 2,
            y,
            z - 4.181,
            1.58,
            1.301,
            0.052,
            "#384751",
            paint,
          );
        }
      }
    }
  for (let j = -4; j < 5; j++) {
    const z = j * 14.67;
    block(13.5, 2.347, z, 0.124, 7.161, 0.12, steel, metal);
    block(12.617, 5.97, z, 1.857, 0.089, 0.115, steel, metal, 0, 0, -0.126);
    block(11.583, 6.048, z, 0.791, 0.134, 0.363, "#ffebc3", lit);
    for (let i = 0; i < 16; i++)
      block(
        13.65,
        -0.917,
        z + i * 0.929,
        0.384,
        0.608,
        0.899,
        i % 2 ? "#cfac4e" : "#45454a",
      );
  }
  palms(yard, road);
  // Adjacent bays use the same cached geometry with alternate paint colours.
  const otherMaterials = [];
  for (const k of [1, 2]) {
    const bus = model.publicBus ? vehicle.clone() : source.clone();
    bus.position.set(0.16, 0, k * 18.1);
    bus.traverse((o) => {
      if (!o.isMesh) return;
      if (o.material.name === "sapphire") {
        const m = o.material.clone();
        m.color.set(k === 1 ? "#8f3530" : "#19665b");
        o.material = m;
        otherMaterials.push(m);
      }
    });
    if (model.publicBus) {
      bus.updateMatrixWorld();
      const decals = new T.Group();
      fleetSigns(decals, sign, model, labels);
      yard.add(
        ...decals.children.slice().map((o) => {
          o.position.add(bus.position);
          return o;
        }),
      );
    }
    yard.add(bus);
  }
  for (const [mat, items] of batches) {
    const mesh = new T.InstancedMesh(unit, mat, items.length);
    items.forEach(([matrix, col], i) => {
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, col);
    });
    mesh.castShadow = mat !== lit;
    mesh.receiveShadow = true;
    yard.add(mesh);
  }
  const shadow = document.createElement("canvas");
  shadow.width = 128;
  shadow.height = 256;
  const g = shadow.getContext("2d");
  for (let i = 0; i < 21; i++) {
    g.fillStyle = "#09060619";
    g.fillRect(i, i, 128 - 2 * i, 256 - 2 * i);
  }
  const map = new T.CanvasTexture(shadow);
  maps.push(map);
  const shade = new T.MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
  });
  for (let j = 0; j < 3; j++) {
    const o = new T.Mesh(new T.PlaneGeometry(4.241, 17.01), shade);
    o.rotation.x = -Math.PI / 2;
    o.position.set(0, road + 0.019, j * 18.1);
    (j ? yard : group).add(o);
  }
  let probe;
  yard.visible = false;
  return {
    group,
    yard,
    reflect(renderer) {
      if (probe || !group.visible || !scene.background?.image) return;
      probe = new T.WebGLCubeRenderTarget(256, {
        generateMipmaps: true,
        minFilter: T.LinearMipmapLinearFilter,
      });
      const cam = new T.CubeCamera(0.1, 128, probe);
      cam.position.set(0.35, 1.1, -7.8);
      group.visible = false;
      try {
        cam.update(renderer, scene);
      } finally {
        group.visible = true;
        renderer.shadowMap.needsUpdate = true;
      }
      for (const m of glass.values())
        if (
          [
            "curtainGlass",
            "screen",
            "chrome",
            "coachPane",
            "fleetGlass",
          ].includes(m.name)
        ) {
          m.envMap = probe.texture;
          m.envMapIntensity = m.name === "screen" ? 1.61 : 1.19;
          m.needsUpdate = true;
        }
    },
    dispose() {
      probe?.dispose();
      for (const root of [group, yard]) {
        for (const o of root.children) {
          if (o.isInstancedMesh) o.dispose();
          if (o.isMesh && o.geometry !== unit) o.geometry.dispose();
          if (o.isInstancedMesh && o.geometry !== unit) o.material.dispose();
        }
        scene.remove(root);
      }
      unit.dispose();
      shade.dispose();
      for (const mat of [
        ...batches.keys(),
        ...glass.values(),
        ...otherMaterials,
        ...labels.values(),
      ]) {
        mat.map?.dispose();
        mat.dispose();
      }
      maps.forEach((t) => t.dispose());
    },
  };
}
