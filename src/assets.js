import { busTerminal } from "./sleeperTerminal";
import { vehicleFinish } from "./finishes";
import { railStation } from "./expressStation";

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
          if (
            [
              "jet",
              "coach",
              "suburban",
              "suburban-car",
              "vande",
              "vande-coach",
            ].includes(name)
          )
            vehicleFinish(o.material);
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
    t === 1 ? load(model.local ? "suburban-car" : "vande-coach") : null,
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
  if (t === 2) return busTerminal(scene, source, model, groundTexture, maps);
  if (t === 1)
    return railStation(scene, source, carModel, model, groundTexture, maps);
  const vehicle = source.clone(true);
  group.add(vehicle);

  if (t === 0) vehicle.rotation.z = 0.075;
  if (t === 3) {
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
