import { vehicleFinish } from "./finishes";
import { railStation } from "./expressStation";

import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
const loader = new GLTFLoader();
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
import { site } from "./data";
export function preload(t, section = 0) {
  load(site.services[section].model).catch(() => {});
}
export function assets(t, model) {
  return Promise.all([
    load(model.service.model),
    null,
    load(model.local ? "suburban-car" : "vande-coach"),
  ]);
}
export function exterior(t, source, scene, carModel, schedule, model) {
  return railStation(scene, source, carModel, model, [], schedule);
}
