import * as T from "three";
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
