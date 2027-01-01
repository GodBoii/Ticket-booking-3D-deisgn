import { vehicleFinish } from "./finishes";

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
export function assets(t, model) {
  return Promise.all([load("jet"), null, null]);
}
export function exterior(t, source, scene, carModel, schedule, model) {
  const group = new T.Group();
  const maps = [];
  const vehicle = source.clone(true);
  group.add(vehicle);

  group.rotation.z = 0.075;
  // Service panels and intake fasteners follow the nacelle loft.
  const cowl = new T.MeshStandardMaterial({
    color: "#607183",
    metalness: 0.74,
    roughness: 0.3,
  });
  for (const [z, r] of [
    [-5.49, 1.303],
    [-4.43, 1.364],
    [-3.09, 1.268],
  ]) {
    const geometry = new T.TorusGeometry(r, 0.009, 5, 76);
    const seams = new T.InstancedMesh(geometry, cowl, 2);
    for (let i = 0; i < 2; i++)
      seams.setMatrixAt(
        i,
        new T.Matrix4().makeTranslation((2 * i - 1) * 5.76, -1.04, z),
      );
    group.add(seams);
  }
  const bolts = new T.InstancedMesh(
    new T.SphereGeometry(0.013, 6, 4),
    cowl,
    128,
  );
  for (let i = 0; i < 128; i++) {
    const a = (i * Math.PI) / 32;
    bolts.setMatrixAt(
      i,
      new T.Matrix4().makeTranslation(
        (i < 64 ? -5.76 : 5.76) + 1.259 * Math.cos(a),
        -1.04 + 1.259 * Math.sin(a),
        -5.685,
      ),
    );
  }
  group.add(bolts);
  scene.add(group);
  return {
    group,
    dispose() {
      maps.forEach((tile) => tile.dispose());
      group.remove(vehicle);
      for (const part of group.children) {
        part.dispose();
        part.geometry.dispose();
      }
      cowl.dispose();
      scene.remove(group);
    },
  };
}
