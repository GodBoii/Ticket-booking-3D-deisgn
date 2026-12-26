import { applySigns, palms, station } from "./india";
import { serviceFor } from "./data";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
const loader = new GLTFLoader();
const models = ["jet", "vande", "coach", "ferry"];
const cache = new Map();
function load(name) {
  if (!cache.has(name)) {
    const request = loader
      .loadAsync("/models/" + name + ".glb")
      .then(({ scene }) => {
        scene.updateMatrixWorld();
        scene.traverse((o) => {
          if (!o.isMesh) return;
          o.castShadow = o.receiveShadow = true;
          if (["glass", "tint"].includes(o.material.name)) {
            o.material.color.set("#142943");
            o.material.metalness = 0.54;
            o.material.envMapIntensity = 0.42;
          }
          o.material.side = T.DoubleSide;
        });
        return scene;
      })
      .catch((err) => {
        cache.delete(name);
        throw err;
      });
    cache.set(name, request);
  }
  return cache.get(name);
}
export function preload(t, section = 0) {
  if (t < 4 || t === 7)
    load(
      t === 7
        ? "recliner"
        : serviceFor({ type: t, section })?.model || models[t],
    ).catch(() => {});
}
export function assets(t, model) {
  return Promise.all([
    t < 4 ? load(model.service?.model || models[t]) : null,
    t === 7 ? load("recliner") : null,
    t === 1 ? load(model.local ? "suburban-car" : "car") : null,
  ]);
}
export function exterior(t, source, scene, carModel, schedule, model) {
  const group = new T.Group();
  const maps = [];
  const groundTexture = (i, width, height) => {
    const tile = new T.Texture();
    tile.wrapS = tile.wrapT = T.MirroredRepeatWrapping;
    tile.colorSpace = T.SRGBColorSpace;
    tile.repeat.set(width, height);
    tile.anisotropy = 8;
    maps.push(tile);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = c.height = 512;
      c.getContext("2d").drawImage(
        img,
        ((i % 2) * img.width) / 2 + 3,
        (Math.floor(i / 2) * img.height) / 2 + 3,
        img.width / 2 - 6,
        img.height / 2 - 6,
        0,
        0,
        512,
        512,
      );
      tile.image = c;
      tile.needsUpdate = true;
      schedule();
    };
    img.src = "/surfaces.png";
    return tile;
  };
  const vehicle = source.clone(true);
  group.add(vehicle);
  if (model.service) applySigns(group, model, maps);
  if (t === 0) vehicle.rotation.z = 0.075;
  if (t === 1 || t === 2) {
    const rail = t === 1;
    const y = rail ? -1.59 : -1.216;
    const bed = rail ? 4.7 : 14;
    const ground = new T.PlaneGeometry(bed, 265);
    const material = new T.MeshStandardMaterial({
      map: groundTexture(rail ? 2 : 0, rail ? 2 : 3, rail ? 103 : 48),
      color: rail ? "#9e9e9e" : "#bab9bf",
      roughness: 0.94,
    });
    const groundPlane = new T.Mesh(ground, material);
    groundPlane.rotation.x = -Math.PI / 2;
    groundPlane.position.y = y;
    groundPlane.receiveShadow = true;
    group.add(groundPlane);
    const gradient = document.createElement("canvas");
    gradient.width = gradient.height = 128;
    const ctx = gradient.getContext("2d");
    for (let n = 0; n < 18; n++) {
      ctx.fillStyle = "rgba(0,0,0,.083)";
      ctx.fillRect(n, n, 128 - n * 2, 128 - n * 2);
    }
    const shade = new T.CanvasTexture(gradient);
    maps.push(shade);
    const shadow = new T.Mesh(
      new T.PlaneGeometry(
        rail ? 5 : 4.2,
        rail ? 26 : model.publicBus ? 13.5 : 16,
      ),
      new T.MeshBasicMaterial({
        map: shade,
        transparent: true,
        depthWrite: false,
      }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = y + (rail ? 0.215 : 0.02);
    group.add(shadow);
    function repeat(size, color, locations, metalness = 0) {
      const g = new T.BoxGeometry(...size),
        m = new T.MeshStandardMaterial({ color, metalness });
      const rows = new T.InstancedMesh(g, m, locations.length);
      locations.forEach(([x, h, z], i) =>
        rows.setMatrixAt(i, new T.Matrix4().makeTranslation(x, y + h, z)),
      );
      rows.receiveShadow = true;
      group.add(rows);
    }
    const grass = new T.Mesh(
      new T.PlaneGeometry(260, 310),
      new T.MeshStandardMaterial({
        map: groundTexture(1, 32, 37),
        color: "#878356",
      }),
    );
    grass.rotation.x = -Math.PI / 2;
    grass.position.y = y - 0.082;
    grass.receiveShadow = true;
    group.add(grass);
    if (model.local) {
      station(repeat, group, model, maps);
      repeat(
        [0.127, 0.071, 156],
        "#a4a7a9",
        [
          [4.33, 0.17, 0],
          [6.63, 0.17, 0],
        ],
        0.6,
      );
      repeat(
        [3.55, 0.127, 0.26],
        "#504541",
        Array.from({ length: 200 }, (_, i) => [5.48, 0.067, i * 0.67 - 67]),
      );
    } else if (!rail) palms(group, y);
    else {
      const fir = new T.TextureLoader().load("/fir.png", schedule);
      fir.colorSpace = T.SRGBColorSpace;
      maps.push(fir);
      const trees = new T.InstancedMesh(
        new T.PlaneGeometry(1, 1),
        new T.MeshBasicMaterial({
          map: fir,
          side: T.DoubleSide,
          alphaTest: 0.51,
        }),
        900,
      );
      const m = new T.Matrix4();
      for (let i = 0; i < 450; i++) {
        const x = -bed / 2 - 4 - Math.random() * 41,
          z = Math.random() * 170 - 85,
          h = (2 + Math.random() * 7) * (rail ? 1 : 0.84);
        for (let j = 0; j < 2; j++) {
          m.makeRotationY(0.75 + (j * Math.PI) / 2)
            .scale(new T.Vector3(h * 0.66, h, 1))
            .setPosition(x, y + h * 0.5, z);
          trees.setMatrixAt(i * 2 + j, m);
        }
      }
      trees.castShadow = true;
      group.add(trees);
    }
    if (rail) {
      const poles = Array.from({ length: 14 }, (_, j) => [
        -3.5,
        3.1,
        22 * j - 118,
      ]);
      repeat([0.16, 6.42, 0.16], "#616769", poles);
      repeat(
        [4.45, 0.099, 0.1],
        "#494749",
        poles.map(([x, y, z]) => [-1.34, 5.863, z]),
      );
      repeat([0.029, 0.029, 262], "#393939", [
        [0, 5.655, 0],
        [0, 6.23, 0],
      ]);
      repeat(
        [0.026, 0.57, 0.026],
        "#333333",
        Array.from({ length: 54 }, (_, j) => [0, 5.94, 5 * j - 130]),
      );
      repeat(
        [3.55, 0.13, 0.26],
        "#3c2e25",
        Array.from({ length: 155 }, (_, i) => [0, 0.067, i * 0.67 - 51]),
      );
      repeat(
        [0.128, 0.075, 120],
        "#dce3f2",
        [
          [-1.15, 0.17, 0],
          [1.15, 0.17, 0],
        ],
        0.74,
      );
      for (let i = 1; i < 4; i++) {
        const car = carModel.clone();
        car.position.z = 21 * i;
        group.add(car);
      }
    } else {
      repeat(
        [0.14, 0.012, 3.4],
        "#ffffff",
        Array.from({ length: 42 }, (_, i) => [-2.22, 0, i * 6 - 120]),
      );
      repeat([0.15, 0.02, 240], "#ffc057", [
        [2.44, 0, 0],
        [2.68, 0, 0],
      ]);
      repeat([0.18, 0.55, 240], "#a8abb4", [
        [7, 0.38, 0],
        [-7, 0.38, 0],
      ]);
      repeat(
        [0.13, 0.88, 0.13],
        "#737c88",
        Array.from({ length: 110 }, (_, i) => [
          i % 2 ? -7 : 7,
          0.44,
          Math.floor(i / 2) * 4 - 100,
        ]),
      );
    }
  } else if (t === 3) {
    const g = new T.PlaneGeometry(130, 130, 250, 250);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i);
      pos.setZ(
        i,
        0.06 * Math.sin(x * 2 - y * 0.82) +
          0.052 * Math.sin(5 * x + y * 1.7) +
          0.051 * (Math.random() - 0.5),
      );
    }
    g.computeVertexNormals();
    const water = new T.Mesh(
      g,
      new T.MeshStandardMaterial({
        map: groundTexture(3, 8, 8),
        roughness: 0.46,
        metalness: 0.1,
        envMapIntensity: 0.16,
      }),
    );
    water.rotation.x = -Math.PI / 2;
    water.position.y = -0.26;
    water.receiveShadow = true;
    group.add(water);
    const wake = new T.InstancedMesh(
      new T.SphereGeometry(1, 5, 3),
      new T.MeshBasicMaterial({
        color: "#d5ffff",
        transparent: true,
        opacity: 0.44,
      }),
      1600,
    );
    for (let i = 0; i < wake.count; i++) {
      const z = Math.random() * 35 - 9;
      const x =
        (i % 2 ? 1 : -1) * (2.58 + (z + 8) * (0.07 + Math.random() * 0.14));
      wake.setMatrixAt(
        i,
        new T.Matrix4()
          .makeScale(0.32 * Math.random(), 0.06, 0.52)
          .setPosition(x, -0.18, z),
      );
    }
    group.add(wake);
  }
  scene.add(group);
  return {
    group,
    dispose() {
      maps.forEach((tile) => tile.dispose());
      group.remove(vehicle);
      group.traverse((o) => {
        if (o.isInstancedMesh) o.dispose();
        if (o.material && !o.isGroup && o.parent === group) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
      scene.remove(group);
    },
  };
}
