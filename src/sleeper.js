import * as T from "three";
import { surface, vehicleFinish } from "./finishes";
import { trips } from "./data";

const pitch = 1.98,
  half = pitch * 3;
const walnut = "#734833",
  ivory = "#f3e7cd",
  champagne = "#d7aa6d",
  trim = "#28252b",
  steel = "#bec5ca";

// Folds narrow at the tieback and fan out again at the weighted hem.
function curtain() {
  const g = new T.PlaneGeometry(1, 1, 72, 24);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + 0.5,
      t = p.getY(i) + 0.5;
    const gathering = Math.exp(-(((t - 0.43) / 0.14) ** 2));
    const phase = u * Math.PI * 12 + 0.33 * Math.sin(5 * t + u * 4);
    const fold = Math.sin(phase) + 0.2 * Math.sin(2 * phase);
    p.setXYZ(
      i,
      0.024 * fold * (1 - 0.49 * gathering),
      t - 0.5 + 0.012 * fold * (1 - t),
      u * (0.275 + 0.095 * (1 - t) - 0.171 * gathering),
    );
  }
  g.computeVertexNormals();
  return g;
}

function pillow() {
  const g = new T.SphereGeometry(1, 48, 24),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i),
      b = p.getY(i),
      c = p.getZ(i);
    const shape = (n) => Math.sign(n) * Math.pow(Math.abs(n), 0.54);
    p.setXYZ(
      i,
      shape(a),
      shape(b) * (0.95 + 0.06 * Math.sin(15 * a + 4 * c)) -
        0.085 * Math.cos(5 * c) * Math.cos(3 * a),
      shape(c),
    );
  }
  g.computeVertexNormals();
  return g;
}

// Continuous quilting across the duvet, with a folded hem and stitched valleys.
function duvet() {
  const g = new T.PlaneGeometry(1, 1, 44, 72);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i),
      t = 0.5 - p.getY(i);
    const a = 4 * (u + 0.5) + 0.024 * Math.sin(13 * t);
    const b = 6 * t + 0.045 * Math.sin(u * 12 + t * 7);
    const loft = Math.pow(
      Math.abs(Math.sin(a * Math.PI) * Math.sin(b * Math.PI)),
      0.48,
    );
    const turn = Math.exp(-(((t - 0.916) / 0.079) ** 2));
    const wave =
      0.009 * Math.sin(u * 11 + 3 * t) + 0.004 * Math.cos(u * 18 - t * 12);
    p.setXYZ(
      i,
      u * (0.554 + 0.012 * Math.sin(t * 21)),
      0.021 * loft +
        0.027 * turn +
        wave -
        0.047 * (Math.pow(u * 2, 14) + Math.pow(2 * t - 1, 24)),
      (t - 0.5) * 0.873 + wave * (1 - t),
    );
  }
  g.computeVertexNormals();
  return g;
}

export function sleeperCabin(v, model, source) {
  const { part, box, curve, cyl, canvas, base, metal, glow, top } = v;
  v.bedding = surface("fabric");
  v.cushion = pillow();
  v.duvet = duvet();
  const drape = surface("fabric");
  drape.side = T.DoubleSide;
  const leather = surface("vinyl"),
    pleats = curtain();
  const pane = new T.MeshStandardMaterial({
    transparent: true,
    opacity: 0.095,
    metalness: 0.11,
    roughness: 0.41,
    depthWrite: false,
  });
  const carpet = surface("carpet");
  const route = canvas(1024, 192, (c) => {
    c.fillStyle = "#141c28";
    c.fillRect(0, 0, 1024, 192);
    c.fillStyle = "#f7c578";
    c.font = "bold 76px Arial";
    c.textAlign = "center";
    c.fillText(trips[2][model.trip].toUpperCase(), 512, 99, 943);
    c.fillStyle = "#f3ecdd";
    c.font = "36px Arial";
    c.fillText("M A L A B A R    T R A V E L S", 512, 161);
  });
  const wood = canvas(1024, 512, (c) => {
    c.fillStyle = "#72452f";
    c.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 750; i++) {
      c.strokeStyle = i % 2 ? "#38150630" : "#e7b0762a";
      c.beginPath();
      for (let j = 0; j <= 64; j++) {
        const x = j * 16;
        c.lineTo(
          x,
          i * 0.694 +
            Math.sin(i * 0.3 + x * 0.013) * 1.4 +
            Math.cos(i * 0.041 + x * 0.007) * 6,
        );
      }
      c.stroke();
    }
  });
  const veneer = new T.MeshStandardMaterial({ map: wood.map, roughness: 0.46 });
  const lamp = new T.MeshStandardMaterial({
    color: "#fff3c8",
    emissive: "#ffc475",
    emissiveIntensity: 2.6,
  });
  const privacy = "#244466";
  // Clip the exterior above the floor only between the driver and rear wall.
  v.bowl();
  source?.traverse((o) => {
    if (!o.isMesh) return;
    const m = vehicleFinish(o.material.clone());
    m.clipIntersection = true;
    m.clipShadows = true;
    m.clippingPlanes = [
      new T.Plane(new T.Vector3(0, 0, -1), -half),
      new T.Plane(new T.Vector3(0, 0, 1), -half),
      new T.Plane(new T.Vector3(0, -1, 0), 0.085),
    ];
    part(
      o.geometry.clone().applyMatrix4(o.matrixWorld),
      0,
      0,
      0,
      1,
      1,
      1,
      "white",
      0,
      0,
      0,
      m,
    );
  });
  base();
  box(0, -0.052, 0, 2.53, 0.104, 2 * half, trim, 0, 0, 0, carpet);
  box(-0.314, 0.005, 0, 0.56, 0.009, half * 2, "#714c37", 0, 0, 0, carpet);
  for (const edge of [-0.577, -0.051]) {
    box(edge, 0.016, 0, 0.021, 0.019, half * 2, champagne, 0, 0, 0, metal);
    box(edge, 0.028, 0, 0.011, 0.008, half * 2, "#ffc97b", 0, 0, 0, glow);
  }
  for (const end of [-1, 1]) {
    const z = end * half;
    box(0, 1.182, z, 2.49, 2.374, 0.063, "white", 0, 0, 0, veneer);
    curve(-0.313, 1.017, z - end * 0.048, 0.641, 2.039, 0.051, trim);
    curve(-0.313, 1.017, z - end * 0.075, 0.573, 1.964, 0.025, "#66504a");
    curve(-0.313, 1.362, z - end * 0.097, 0.425, 0.836, 0.019, "#253347");
    box(
      -0.106,
      0.97,
      z - end * 0.126,
      0.074,
      0.029,
      0.044,
      steel,
      0,
      0,
      0,
      metal,
    );
    box(
      -0.313,
      2.17,
      z - end * 0.065,
      1.203,
      0.225,
      0.032,
      "white",
      0,
      0,
      0,
      route,
    );
  }
  for (const side of [-1, 1]) {
    const left = side < 0,
      x = side * 1.238,
      inner = left ? -0.592 : -0.036;
    const centre = left ? -0.908 : 0.589;
    const width = left ? 0.637 : 1.241;
    for (let row = 0; row < model.rows; row++) {
      const z = model.seats[row * model.cols].z;
      for (const deck of [0, 1]) {
        const beds = model.seats.filter(
          (b) => b.r === row && b.deck === deck && (b.c === 0) === left,
        );
        const y = beds[0].y;
        v.deck(deck);
        box(
          centre,
          y + 0.177,
          z,
          width,
          0.133,
          pitch - 0.01,
          "white",
          0,
          0,
          0,
          veneer,
        );
        curve(
          inner,
          y + 0.219,
          z,
          0.043,
          0.081,
          pitch - 0.016,
          champagne,
          0,
          0,
          0,
          metal,
        );
        box(x, y + 0.235, z, 0.081, 0.47, pitch, walnut, 0, 0, 0, leather);
        box(
          centre,
          y + 0.405,
          z - 0.971,
          width,
          0.476,
          0.041,
          "white",
          0,
          0,
          0,
          veneer,
        );
        for (const dz of [-0.881, 0.882])
          cyl(
            inner,
            y + 0.379,
            z + dz,
            0.034,
            0.411,
            0.034,
            steel,
            0,
            0,
            0,
            metal,
          );
        if (deck) {
          for (const h of [0.444, 0.559])
            cyl(
              inner,
              y + h,
              z + 0.286,
              0.028,
              1.198,
              0.028,
              steel,
              Math.PI / 2,
              0,
              0,
              metal,
            );
          cyl(
            inner,
            y + 0.414,
            z - 0.311,
            0.032,
            0.318,
            0.032,
            steel,
            0,
            0,
            0,
            metal,
          );
        }
        // Each bunk has a number plate on the aisle fascia.
        const id = beds.map((b) => b.id).join(" / ");
        const plate = canvas(384, 112, (c) => {
          c.fillStyle = "#192131";
          c.fillRect(0, 0, 384, 112);
          c.fillStyle = "#ffdc92";
          c.font = "bold 77px Arial";
          c.textAlign = "center";
          c.fillText(id, 192, 84, 356);
        });
        box(
          inner - side * 0.018,
          y + 0.149,
          z,
          0.013,
          0.081,
          0.271,
          "white",
          0,
          0,
          0,
          plate,
        );
        top();
        box(x, y + 0.809, z, 0.015, 0.681, 1.91, "#6f8da6", 0, 0, 0, pane);
        box(x, y + 1.167, z, 0.103, 0.223, pitch, ivory);
        box(x, y + 0.82, z - 0.967, 0.124, 0.796, 0.074, walnut);
        for (const k of [-1, 1]) {
          curve(
            x - side * 0.033,
            y + 0.816 + k * 0.318,
            z,
            0.079,
            0.049,
            1.907,
            trim,
          );
          curve(
            x - side * 0.033,
            y + 0.816,
            z + k * 0.932,
            0.073,
            0.664,
            0.048,
            trim,
          );
          for (const aisle of [true, false]) {
            const a = aisle ? inner + side * 0.024 : x - side * 0.112;
            const h = aisle ? 0.841 : 0.674;
            part(
              pleats,
              a,
              y + 0.814,
              z + k * 0.925,
              1,
              h,
              aisle ? 1 : 0.83,
              aisle ? privacy : "#bf9467",
              0,
              k > 0 ? Math.PI : 0,
              0,
              drape,
            );
            curve(
              a,
              y + 0.754,
              z + k * 0.846,
              0.069,
              0.047,
              0.187,
              champagne,
              0,
              0,
              0,
              leather,
            );
            for (let j = 0; j < 6; j++)
              cyl(
                a,
                y + 0.815 + h / 2,
                z + k * (0.916 - j * 0.041),
                0.019,
                0.041,
                0.019,
                steel,
                0,
                0,
                0,
                metal,
              );
          }
        }
        // Walnut dividers, padded headboards, charging panel and reading light.
        box(
          centre,
          y + 0.909,
          z - 0.971,
          width,
          0.741,
          0.046,
          "white",
          0,
          0,
          0,
          veneer,
        );
        const ceiling = y + 1.252;
        box(
          centre,
          ceiling,
          z,
          width,
          0.058,
          1.947,
          "#e4d3b6",
          0,
          0,
          0,
          leather,
        );
        cyl(
          inner + side * 0.023,
          y + 1.234,
          z,
          0.024,
          1.913,
          0.024,
          steel,
          Math.PI / 2,
          0,
          0,
          metal,
        );
        box(
          x - side * 0.141,
          y + 1.216,
          z,
          0.033,
          0.015,
          1.765,
          "#fff2ce",
          0,
          0,
          0,
          lamp,
        );
        for (const berth of beds) {
          const a = berth.x;
          for (let j = -2; j <= 2; j++)
            curve(
              a + j * 0.113,
              y + 0.776,
              z + 0.917,
              0.109,
              0.81,
              0.051,
              "#97664a",
              0,
              0,
              0,
              leather,
            );
          curve(
            a,
            y + 0.786,
            z - 0.936,
            0.49,
            0.467,
            0.042,
            "#916852",
            0,
            0,
            0,
            leather,
          );
          curve(a, y + 0.834, z - 0.902, 0.398, 0.247, 0.036, trim);
          box(
            a,
            y + 0.834,
            z - 0.881,
            0.357,
            0.201,
            0.008,
            "white",
            0,
            0,
            0,
            route,
          );
          curve(a, y + 0.567, z - 0.89, 0.297, 0.072, 0.04, trim);
          for (const offset of [-0.085, 0.082]) {
            box(a + offset, y + 0.566, z - 0.865, 0.039, 0.015, 0.012, steel);
            box(
              a + offset,
              y + 0.566,
              z - 0.856,
              0.029,
              0.009,
              0.006,
              "#14212c",
            );
          }
          box(
            a,
            y + 0.566,
            z - 0.864,
            0.028,
            0.009,
            0.018,
            "#70f2d7",
            0,
            0,
            0,
            glow,
          );
          for (const dz of [-0.47, 0.461]) {
            cyl(
              a,
              y + 1.207,
              z + dz,
              0.121,
              0.032,
              0.121,
              steel,
              0,
              0,
              0,
              metal,
            );
            cyl(a, y + 1.189, z + dz, 0.092, 0.011, 0.092, trim);
            if (dz > 0)
              cyl(
                a,
                y + 1.179,
                z + dz,
                0.071,
                0.014,
                0.071,
                ivory,
                0,
                0,
                0,
                lamp,
              );
            else
              for (let i = -2; i <= 2; i++)
                box(
                  a + i * 0.015,
                  y + 1.179,
                  z + dz,
                  0.005,
                  0.011,
                  0.064,
                  steel,
                  0,
                  0,
                  0,
                  metal,
                );
          }
        }
      }
      top();
      for (const dz of [-0.854, -0.53])
        cyl(
          inner - side * 0.054,
          0.749,
          z + dz,
          0.034,
          1.467,
          0.034,
          steel,
          0,
          0,
          0,
          metal,
        );
      for (let i = 0; i < 5; i++) {
        cyl(
          inner - side * 0.054,
          0.227 + i * 0.262,
          z - 0.692,
          0.042,
          0.347,
          0.042,
          steel,
          Math.PI / 2,
          0,
          0,
          metal,
        );
        box(
          inner - side * 0.056,
          0.249 + i * 0.262,
          z - 0.692,
          0.038,
          0.009,
          0.284,
          trim,
        );
      }
    }
  }
  top();
  box(0, 2.431, 0, 2.546, 0.111, half * 2, ivory);
  for (const a of [-0.539, -0.097]) {
    curve(a, 2.363, 0, 0.038, 0.021, 2 * half, "#fff3cb", 0, 0, 0, lamp);
    box(a, 2.39, 0, 0.093, 0.019, 2 * half, champagne, 0, 0, 0, metal);
  }
  for (let j = -2; j <= 2; j++) {
    cyl(-0.314, 2.355, j * pitch, 0.11, 0.043, 0.11, steel, 0, 0, 0, metal);
    cyl(-0.314, 2.327, j * pitch, 0.081, 0.023, 0.081, ivory, 0, 0, 0, lamp);
  }
  // Only illuminate the occupied bay and its immediate neighbours.
  const pool = new T.PointLight(0xffca87, 1.14, 2.63, 1.55);
  const aisle = new T.PointLight(0xffdb99, 1.91, 4.4, 1.6);
  v.scene.add(pool, aisle);
  pool.visible = aisle.visible = false;
  v.berthLights = (seat) => {
    pool.visible = aisle.visible = !!seat;
    if (!seat) return;
    pool.position.set(seat.x, seat.y + 1.117, seat.z + 0.169);
    aisle.position.set(-0.312, 1.935, seat.z - 0.41);
  };
  base();
}

export function berth({ curve, part, bedding, cushion, duvet }, seat) {
  const { x, y, z } = seat;
  const cloth = seat.deck ? "#296174" : "#254267";
  curve(x, y + 0.306, z, 0.584, 0.148, 1.879, cloth, 0, 0, 0, bedding, seat);
  curve(x, y + 0.379, z, 0.571, 0.039, 1.857, cloth, 0, 0, 0, bedding, seat);
  part(
    cushion,
    x,
    y + 0.471,
    z + 0.639,
    0.251,
    0.083,
    0.196,
    "#fff7e9",
    -0.076,
    0.025,
    0,
    bedding,
  );
  curve(
    x,
    y + 0.426,
    z - 0.443,
    0.557,
    0.069,
    0.876,
    cloth,
    0,
    0,
    0,
    bedding,
    seat,
  );
  part(duvet, x, y + 0.465, z - 0.443, 1, 1, 1, cloth, 0, 0, 0, bedding, seat);
  curve(
    x,
    y + 0.423,
    z - 0.001,
    0.539,
    0.048,
    0.019,
    "#d9b281",
    0,
    0,
    0,
    bedding,
  );
}
