import { harbour } from "./harbour";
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
              "ferry",
              "recliner",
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
  if (t === 3) return harbour(scene, source, model, schedule);
  const vehicle = source.clone(true);
  group.add(vehicle);

  if (t === 0) vehicle.rotation.z = 0.075;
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
