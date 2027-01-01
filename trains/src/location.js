import * as T from "three";

function locationMap(name, refresh, maps) {
  const map = new T.TextureLoader().load(
    "/materials/" + name + ".webp",
    refresh,
  );
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  maps.push(map);
  return map;
}

// Project the illuminated shore around the full harbour, including the
// reflected camera below the water. The top edge fades into the sky dome.
export function shoreline(yard, refresh, maps) {
  const map = locationMap("marina", refresh, maps);
  map.wrapS = T.MirroredRepeatWrapping;
  const g = new T.CylinderGeometry(154, 154, 118, 180, 12, true);
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, uv.getX(i) * 2 + 0.8, 0.217 + uv.getY(i) * 0.783);
  const m = new T.MeshBasicMaterial({
    map,
    side: T.BackSide,
    fog: false,
    transparent: true,
    depthWrite: false,
  });
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_fragment>",
      `
   #include <map_fragment>
   diffuseColor.a*=1.-smoothstep(.59,.996,vMapUv.y);
   `,
    );
  };
  const skyline = new T.Mesh(g, m);
  skyline.position.y = 55.38;
  skyline.renderOrder = -3;
  yard.add(skyline);
}

// The platform canopies, counters, signs and shutters remain in front of
// the recesses. Reuse one material and a single batch for each set of bays.
export function stationFronts(yard, rail, night, maps, refresh) {
  const geometry = new T.PlaneGeometry();
  const facade = locationMap("street", refresh, maps);
  const street = new T.MeshStandardMaterial({
    map: facade,
    roughness: 0.91,
    emissiveMap: facade,
    emissive: night ? 0x8e724b : 0x626065,
  });
  const shop = new T.MeshBasicMaterial({
    map: locationMap("kiosk", refresh, maps),
  });
  const rows = [],
    counters = [];
  for (const side of [-1, 1]) {
    const face = (-side * Math.PI) / 2;
    const x = rail ? (side === 1 ? 25.15 : -14.8) : side * 17.29;
    for (let i = -2; i <= 3; i++) {
      const h = rail ? 14.4 : 13.6;
      rows.push([
        x + side * (i % 2) * 0.27,
        h * 0.5 - 1.39,
        i * 3 * h,
        h * 3 + 0.04,
        h,
        face,
      ]);
    }
    if (rail) {
      for (let j = -7; j < 17; j++)
        if (j % 4 === -1 || j % 4 === 2)
          counters.push([
            (side < 0 ? -2.08 : 12.91) + side * 4.843,
            1.216,
            j * 8 + 4.32,
            3.8,
            1.015,
            face,
          ]);
    } else if (side === -1) {
      for (let j = -6; j <= 6; j += 2)
        if (j !== 0) counters.push([-7.328, 0.687, j * 6.04, 4.61, 1.15, face]);
    }
  }
  for (const [m, entries] of [
    [shop, counters],
    [street, rows],
  ]) {
    const batch = new T.InstancedMesh(geometry, m, entries.length);
    const object = new T.Object3D();
    entries.forEach(([x, y, z, w, h, angle], i) => {
      object.position.set(x, y, z);
      object.rotation.y = angle + (i % 2 ? Math.PI : 0);
      object.scale.set(w, h, 1);
      object.updateMatrix();
      batch.setMatrixAt(i, object.matrix);
      batch.setColorAt(
        i,
        new T.Color(
          m === street ? ["#f2eee2", "#d2d5da", "#f5dec3"][i % 3] : "#fff9f7",
        ),
      );
    });
    m.side = T.DoubleSide;
    batch.receiveShadow = true;
    yard.add(batch);
  }
}
