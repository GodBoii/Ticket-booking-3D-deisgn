import { assets, exterior } from "./assets";
import React, { useLayoutEffect, useRef, useState } from "react";
import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { build, vector } from "./models";
export default function Scene(props) {
  const [files, setFiles] = useState(null);
  useLayoutEffect(() => {
    let live = true;
    assets(props.type, props.model)
      .then((data) => {
        if (live) setFiles(data);
      })
      .catch((error) => {
        console.error(error);
        if (live) setFiles([]);
      });
    return () => {
      live = false;
    };
  }, [props.type]);
  return files ? (
    <World {...props} files={files} />
  ) : (
    <span>Preparing model…</span>
  );
}
function World(props) {
  const lastDeck = useRef(props.deck),
    ref = useRef(null),
    state = useRef(props);
  state.current = props;
  const { model, type: t, cam, focus, deck, selected, taken } = props;
  useLayoutEffect(() => {
    const express = model.service?.model === "vande";
    const canvas = ref.current;
    const context = canvas.getContext("webgl2", {
      antialias: true,
      alpha: true,
    });
    if (!context) {
      props.unavailable();
      return;
    }
    const renderer = new T.WebGLRenderer({
      canvas,
      context,
      antialias: true,
      alpha: true,
    });
    renderer.localClippingEnabled = t === 0 || express;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(48, 1, 0.028, 1000);
    const gen = new T.PMREMGenerator(renderer),
      room = new RoomEnvironment();
    const env = gen.fromScene(room, 0.04);
    scene.environment = env.texture;
    scene.environmentIntensity = t < 4 ? 0.65 : t >= 6 ? 0.21 : 0.36;
    gen.dispose();
    room.dispose();
    const hemis = new T.HemisphereLight(
      0xfffaff,
      0x939bb7,
      t < 4 ? 0.91 : t >= 6 ? 0.47 : 0.89,
    );
    scene.add(hemis);
    const sun = new T.DirectionalLight(
      t === 6 ? 0xff88ef : 0xffefd6,
      t === 7 ? 0.7 : t === 6 ? 0.66 : t < 4 ? 1.18 : 1.75,
    );
    sun.position.set(-6, 11, -5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, {
      left: -11,
      right: 11,
      top: 12,
      bottom: -12,
      near: 0.1,
      far: 38,
    });
    sun.shadow.normalBias = 0.014;
    sun.shadow.bias = -0.00018;
    scene.add(sun);
    const controls = new OrbitControls(camera, canvas);
    controls.minDistance = 2;
    controls.maxDistance = 65;
    controls.maxPolarAngle = 1.48;
    controls.enablePan = true;
    controls.enableDamping = true;
    controls.dampingFactor = 0.11;
    controls.zoomToCursor = true;
    const reduced = matchMedia("(prefers-reduced-motion:reduce)");
    let opening = false;
    let wide = false;
    let disposed = false,
      frame,
      fly,
      hover = null,
      active = null,
      drag,
      yaw = 0,
      pitch = 0,
      initial = true;
    const schedule = () => {
      if (!disposed && !frame) frame = requestAnimationFrame(draw);
    };
    const container = new T.Group();
    scene.add(container);
    const world = build(
      container,
      t,
      model,
      schedule,
      props.files[1],
      props.files[0],
    );
    const fleet = props.files[0]
      ? exterior(t, props.files[0], scene, props.files[2], schedule, model)
      : null;
    function reveal() {
      if (reduced.matches || !canvas.parentElement) return;
      renderer.render(scene, camera);
      const sheet = document.createElement("canvas");
      sheet.className = "wipe";
      sheet.width = canvas.width;
      sheet.height = canvas.height;
      sheet.getContext("2d").drawImage(canvas, 0, 0);
      canvas.parentElement.querySelector(".wipe")?.remove();
      canvas.after(sheet);
      sheet.onanimationend = () => sheet.remove();
    }
    function displayExterior(value) {
      if (!fleet) return;
      container.visible = !value;
      fleet.group.visible = value;
      if (fleet.yard) fleet.yard.visible = value;
      sun.position.set(...(value ? [10, 12, -10] : [-6, 11, -5]));
      sun.intensity = express
        ? value
          ? 1.21
          : 0.82
        : t === 0
          ? value
            ? 1.03
            : 0.89
          : value
            ? 1.55
            : 1.18;
      sun.color.set(value && model.bed ? 0xffc88c : 0xffefd6);
      scene.fog =
        value && t > 0
          ? new T.FogExp2(
              t === 3 ? 0x9ecbea : model.bed ? 0xffc780 : 0xb1d5ea,
              express ? 0.016 : 0.0095,
            )
          : null;
      scene.environmentIntensity = express
        ? value
          ? 0.36
          : 0.44
        : t === 0
          ? value
            ? 0.39
            : 0.53
          : value
            ? 0.46
            : 0.65;
      controls.maxPolarAngle = value && t > 0 ? 1.42 : 1.48;
      sun.shadow.camera.left = sun.shadow.camera.bottom = value ? -22 : -12;
      sun.shadow.camera.right = sun.shadow.camera.top = value ? 22 : 12;
      sun.shadow.camera.updateProjectionMatrix();
      renderer.shadowMap.needsUpdate = true;
    }
    const range = () =>
      [
        36,
        model.local ? 19 : 16.7,
        model.publicBus ? 13 : 15,
        26,
        160,
        74,
        83,
        25,
      ][t] * Math.max(model.section % 2 ? 1.28 : 1, 1.25 / camera.aspect);
    function distant() {
      if (express && camera.aspect < 1.22) {
        const factor = Math.min(1, camera.aspect / 1.22);
        return [
          vector(4.15 + factor * 3.7, 2.32, -24.5),
          vector(0, 0.8, -10.6),
        ];
      }
      const target =
        t < 4
          ? vector(
              0,
              t === 3 ? 1.57 : 0.66,
              express ? -8.07 : t === 1 ? -4.24 : 0,
            )
          : vector(0, 0, t === 7 ? -2 : -model.distance);
      const dir =
        t === 0
          ? vector(0.82, 0.258, -0.7)
          : express
            ? vector(0.681, 0.156, -1.16)
            : t < 4
              ? vector(
                  t === 1 ? 0.76 : 0.84,
                  t === 3 ? 0.29 : 0.195,
                  t === 1 ? -1.1 : -0.91,
                )
              : vector(0.018, 1, t === 6 ? 0.65 : 0.24);
      return [
        target.clone().add(dir.normalize().multiplyScalar(range())),
        target,
      ];
    }
    const sky = new T.TextureLoader().load(
      express ? "/sky.png" : model.service ? "/landscape.png" : "/views.png",
      schedule,
    );
    sky.colorSpace = T.SRGBColorSpace;
    const idx = model.service?.landscape ?? (t < 4 ? t : 0);
    sky.repeat.set(0.496, 0.494);
    sky.offset.set((idx % 2) * 0.5 + 0.002, idx >= 2 ? 0.003 : 0.503);
    if (express) {
      sky.repeat.set(1, 1);
      sky.offset.set(0, 0);
    }
    function shell(phase) {
      displayExterior(false);
      state.current.setHover(null);
      world.roof.visible = phase;
      if (fleet?.yard) fleet.yard.visible = phase;
      if (t === 0 || express) world.bowl.visible = !phase;
      world.rear.visible = phase;
      world.upper.visible = state.current.deck === 1 || (phase && t === 2);
      scene.background = (phase && t < 4) || (t === 4 && active) ? sky : null;
      renderer.shadowMap.needsUpdate = true;
      schedule();
    }
    function colors() {
      const { taken, selected } = state.current;
      for (const { mesh, list } of world.pieces) {
        list.forEach(({ seat: s, color }, i) => {
          if (!s) return;
          const off = s.blocked || taken.includes(s.id);
          const c = off
            ? "#6d707b"
            : selected.includes(s.id)
              ? "#ffac13"
              : hover === s
                ? "#64daff"
                : color;
          mesh.setColorAt(i, new T.Color(c));
        });
        mesh.instanceColor.needsUpdate = true;
      }
      schedule();
    }
    const direction = () =>
      vector(
        Math.sin(yaw) * Math.cos(pitch),
        Math.sin(pitch),
        -Math.cos(yaw) * Math.cos(pitch),
      );
    function move(pos, aim, fov, duration) {
      controls.enabled = false;
      fly = {
        pos,
        aim,
        fov,
        start: performance.now(),
        duration: reduced.matches ? 0 : duration,
        from: camera.position.clone(),
        old: camera.quaternion.clone(),
        angle: camera.fov,
        to: new T.Quaternion().setFromRotationMatrix(
          new T.Matrix4().lookAt(pos, aim, camera.up),
        ),
      };
      schedule();
    }
    function overview(animate = true) {
      if (fleet?.group.visible && animate) reveal();
      opening = false;
      wide = false;
      state.current.setWide(false);
      active = null;
      shell(false);
      hover = null;
      colors();
      const narrow = camera.aspect < 1;
      const dist = Math.max(15.8, (t >= 4 ? 17 : 11) / camera.aspect);
      controls.maxDistance = 65;
      const eye =
        t === 0
          ? narrow
            ? vector(0.3, 16, 3)
            : vector(8, 13, 3)
          : t < 4
            ? narrow
              ? vector(1, 20, 6)
              : vector(10, 16, 4).multiplyScalar(
                  Math.max(1, 1.32 / camera.aspect),
                )
            : vector(0, dist * 0.78 + 3, dist * 0.76);
      move(
        eye,
        vector(0, t < 4 ? state.current.deck * 1.15 + 0.3 : 1.45, 0),
        49,
        animate ? 1020 : 0,
      );
    }
    function preview(s) {
      opening = false;
      wide = false;
      state.current.setWide(false);
      hover = null;
      active = s;
      shell(false);
      colors();
      let eye = vector(s.x, s.y + (model.bed ? 0.85 : 1.17), s.z - 0.015);
      let aim =
        t < 4
          ? vector(s.x, eye.y - 0.12, s.z - 1)
          : vector(
              0,
              [0, 0, 0, 0, 0, 0, 3.6, 3.6][t],
              [0, 0, 0, 0, -model.distance, -model.distance, -22, -11][t],
            );
      if (model.local && s.r % 2 === 0)
        aim = vector(s.x, eye.y - 0.115, s.z + 1);
      if (express && s.side === "Aisle")
        aim = vector(
          s.x - Math.sign(s.x) * 0.72,
          eye.y + (s.r === 0 ? 0.17 : 0.028),
          s.z - 1,
        );
      if (t === 0 && s.side !== "Window")
        aim = vector(
          s.x - Math.sign(s.x) * (s.side === "Aisle" ? 0.52 : 0.21),
          eye.y - 0.07,
          s.z - 1,
        );
      if (t < 4 && s.side === "Window")
        aim = vector(
          s.x + Math.sign(s.x) * 1.4,
          eye.y - 0.12,
          s.z - (t === 0 ? 0.65 : express ? 0.74 : model.bed ? 1.16 : 0.26),
        );
      const v = aim.clone().sub(eye).normalize();
      yaw = Math.atan2(v.x, -v.z);
      pitch = Math.asin(v.y);
      move(eye, aim, t < 4 ? 82 : t === 6 ? 67 : t === 7 ? 64 : 76, 1250);
    }
    function draw(now) {
      frame = 0;
      if (fly) {
        const f = fly,
          p = f.duration
            ? Math.min(1, Math.max(0, (now - f.start) / f.duration))
            : 1,
          u = p * p * (3 - 2 * p);
        camera.position.lerpVectors(f.from, f.pos, u);
        if (active && f.duration)
          camera.position.y += Math.sin(Math.PI * u) * 1.3;
        camera.quaternion.slerpQuaternions(f.old, f.to, u);
        camera.fov = T.MathUtils.lerp(f.angle, f.fov, u);
        camera.updateProjectionMatrix();
        if (p >= 1) {
          fly = null;
          if (active) shell(true);
          else {
            controls.target.copy(f.aim);
            controls.enabled = true;
            controls.update();
          }
        } else schedule();
      } else if (controls.enabled && controls.update()) schedule();
      renderer.render(scene, camera);
    }
    function resize() {
      const { clientWidth: w, clientHeight: h } = canvas;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      if (express) {
        sky.repeat.x = Math.min(1, camera.aspect / 1.6);
        sky.offset.x = (1 - sky.repeat.x) / 2;
      }
      camera.updateProjectionMatrix();
      if (!initial && !active && !fly) {
        if (wide) move(...distant(), 51, 300);
        else overview(false);
      }
      if (initial) {
        initial = false;
        if (state.current.focus) {
          camera.position.set(0, 15, 9);
          camera.lookAt(0, 0, 0);
          preview(state.current.focus);
        } else {
          shell(t < 4);
          world.rear.visible = t !== 7;
          const [pos, target] = distant();
          camera.position.copy(pos);
          camera.lookAt(target);
          displayExterior(true);
          renderer.render(scene, camera);
          if (!reduced.matches) {
            opening = true;
            state.current.setWide(true);
            move(pos.clone().add(vector(2, 1, 1.5)), target, 46, 2450);
            controls.enabled = false;
          } else overview(!reduced.matches);
        }
      }
      schedule();
    }
    const ray = new T.Raycaster();
    function pick(e) {
      const rect = canvas.getBoundingClientRect();
      ray.setFromCamera(
        new T.Vector2(
          (2 * (e.clientX - rect.left)) / rect.width - 1,
          1 - (2 * (e.clientY - rect.top)) / rect.height,
        ),
        camera,
      );
      let dist = Infinity,
        best;
      for (const s of model.seats) {
        if (s.deck !== state.current.deck) continue;
        const ext = model.bed
          ? vector(0.74, 0.65, 2)
          : vector(
              t === 7
                ? 0.9
                : t === 0
                  ? 0.505
                  : model.local || model.publicBus
                    ? 0.48
                    : 0.56,
              t < 4 ? 1.22 : 1,
              0.64,
            );
        const hit = ray.ray.intersectBox(
          new T.Box3().setFromCenterAndSize(
            vector(s.x, s.y + ext.y / 2, s.z),
            ext,
          ),
          vector(),
        );
        if (hit && hit.distanceTo(camera.position) < dist) {
          dist = hit.distanceTo(camera.position);
          best = s;
        }
      }
      return best && !best.blocked && !state.current.taken.includes(best.id)
        ? best
        : null;
    }
    const events = {
      pointerdown: (e) => {
        if (opening) {
          clearTimeout(timer);
          if (fleet && !fleet.group.visible) reveal();
          opening = false;
          wide = true;
          fly = null;
          controls.target.copy(distant()[1]);
          controls.maxDistance = range() * 1.65;
          controls.enabled = true;
          controls.update();
        }
        drag = {
          x: e.clientX,
          y: e.clientY,
          startX: e.clientX,
          startY: e.clientY,
        };
        canvas.setPointerCapture(e.pointerId);
      },
      pointermove: (e) => {
        if (fly || wide || opening) return;
        if (drag && active) {
          yaw -= (e.clientX - drag.x) * 0.006;
          pitch = T.MathUtils.clamp(
            pitch + (e.clientY - drag.y) * 0.006,
            -1.36,
            1.36,
          );
          drag.x = e.clientX;
          drag.y = e.clientY;
          camera.lookAt(camera.position.clone().add(direction()));
          schedule();
        } else if (!active && !drag) {
          const s = pick(e);
          if (s !== hover) {
            hover = s;
            state.current.setHover(s);
            canvas.style.cursor = s ? "pointer" : "grab";
            colors();
          }
        }
      },
      pointerup: (e) => {
        if (
          drag &&
          !opening &&
          !wide &&
          !active &&
          !fly &&
          Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) < 6
        ) {
          const s = pick(e);
          if (s) state.current.inspect(s);
        }
        drag = null;
      },
      pointercancel: () => (drag = null),
      pointerleave: () => {
        state.current.setHover(null);
        hover = null;
        colors();
      },
      webglcontextlost: () => state.current.unavailable(),
    };
    Object.entries(events).forEach(([k, f]) => canvas.addEventListener(k, f));
    controls.addEventListener("change", schedule);
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    let timer;
    resize();
    colors();
    if (!active && !reduced.matches)
      timer = setTimeout(
        () => {
          if (!active) overview();
        },
        model.service ? 3900 : t < 4 ? 2400 : 1700,
      );
    cam.current = {
      exterior: () => {
        clearTimeout(timer);
        if (fleet && !fleet.group.visible) reveal();
        opening = false;
        wide = true;
        state.current.setWide(true);
        shell(t < 4);
        world.rear.visible = t !== 7;
        displayExterior(true);
        controls.maxDistance = range() * 1.65;
        move(...distant(), 51, 1150);
      },
      reset: () => {
        clearTimeout(timer);
        overview();
      },
      preview,
      colors,
      zoom(scale) {
        if (fly && !opening) return;
        if (opening) {
          clearTimeout(timer);
          opening = false;
          wide = true;
          fly = null;
          controls.target.copy(distant()[1]);
          controls.maxDistance = range() * 1.65;
          controls.enabled = true;
        }
        if (active) {
          camera.fov = T.MathUtils.clamp(camera.fov * scale, 28, 108);
          camera.updateProjectionMatrix();
        } else {
          camera.position
            .sub(controls.target)
            .multiplyScalar(scale)
            .add(controls.target);
          controls.update();
        }
        schedule();
      },
    };
    return () => {
      disposed = true;
      canvas.parentElement?.querySelector(".wipe")?.remove();
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      ro.disconnect();
      controls.dispose();
      Object.entries(events).forEach(([k, f]) =>
        canvas.removeEventListener(k, f),
      );
      world.dispose();
      fleet?.dispose();
      sun.shadow.dispose();
      sky.dispose();
      env.dispose();
      renderer.dispose();
      cam.current = null;
    };
  }, [model]);
  useLayoutEffect(() => {
    if (focus) cam.current?.preview(focus);
  }, [focus]);
  useLayoutEffect(() => {
    cam.current?.colors();
  }, [selected, taken]);
  useLayoutEffect(() => {
    if (model.bed && cam.current && !focus && deck !== lastDeck.current)
      cam.current.reset();
    lastDeck.current = deck;
  }, [deck]);
  return (
    <div className="scene">
      <canvas ref={ref} aria-label="Interactive 3D seat preview" />
    </div>
  );
}
