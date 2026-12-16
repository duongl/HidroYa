import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { Pose } from "./articulation";

type Point = (u: number, v: number) => [number, number, number];
const { PI, sin, cos, exp, sqrt } = Math;
const bell = (x: number) => exp(-x * x);

export function createMouth(canvas: HTMLCanvasElement, labels: SVGSVGElement) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) throw new Error("WebGL 2 không khả dụng");
  const renderer = new THREE.WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.localClippingEnabled = true;
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-2.7, 2.7, 1.58, -1.58, 0.1, 30);
  const key = new THREE.DirectionalLight(0xfff5ef, 2.15);
  key.position.set(4, 6, 5);
  scene.add(key, new THREE.HemisphereLight(0xfff7fa, 0xffccd6, 1.65));

  const jaw = new THREE.Group();
  scene.add(jaw);
  const materials = new Map<number, THREE.MeshStandardMaterial>();
  function mesh(
    geo: THREE.BufferGeometry,
    color: number,
    parent: THREE.Object3D = scene,
  ) {
    if (!materials.has(color))
      materials.set(
        color,
        new THREE.MeshStandardMaterial({
          color,
          roughness: 0.54,
          side: THREE.DoubleSide,
        }),
      );
    const obj = new THREE.Mesh(geo, materials.get(color));
    parent.add(obj);
    return obj;
  }

  // A regular surface grid lets both lips and the tongue deform without
  // allocating new WebGL buffers as the learner repeats a sound.
  function surface(
    color: number,
    cols: number,
    rows: number,
    parent = scene as THREE.Object3D,
  ) {
    const geo = new THREE.BufferGeometry();
    const coords = new THREE.BufferAttribute(
      new Float32Array((cols + 1) * (rows + 1) * 3),
      3,
    );
    geo.setAttribute("position", coords);
    const indices = [];
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const a = j * (cols + 1) + i,
          b = a + cols + 1;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    geo.setIndex(indices);
    const obj = mesh(geo, color, parent);
    obj.frustumCulled = false;
    return {
      obj,
      update(point: Point) {
        for (let j = 0; j <= rows; j++)
          for (let i = 0; i <= cols; i++)
            coords.setXYZ(j * (cols + 1) + i, ...point(i / cols, j / rows));
        coords.needsUpdate = true;
        geo.computeVertexNormals();
      },
    };
  }

  const palate = (z: number) =>
    0.93 -
    0.42 * Math.pow(Math.max(0, z), 3) -
    0.47 * bell((z + 1.14) / 0.31) -
    0.12 * bell((z - 0.9) / 0.16);
  const roof = surface(0xe98780, 64, 24);
  roof.update((u, v) => {
    const z = 1.17 - 2.37 * u,
      x = (v * 2 - 1) * 0.91;
    return [x, palate(z) - 0.34 * x * x, z];
  });
  // Midline sections are only visible when the near half is removed.
  const ridge = surface(0xf6aa91, 64, 8);
  ridge.update((u, v) => {
    const z = 1.24 - 2.44 * u;
    return [0, palate(z) + (0.42 - 0.13 * cos(u * PI * 2)) * v, z];
  });
  const lining = surface(0xb84f5a, 64, 1);
  lining.update((u, v) => {
    const z = 1.24 - 2.44 * u;
    return [0.001, palate(z) + 0.045 * v, z];
  });
  const throat = surface(0x601c36, 36, 20);
  throat.update((u, v) => {
    const a = (u - 0.5) * PI;
    return [
      1.13 * sin(a),
      0.81 - 2.08 * v,
      -1.42 * cos(a) + 0.1 * sin(v * PI) + 0.3 * v * v,
    ];
  });
  const cheek = surface(0x762639, 40, 12);
  const shadow = surface(0x501127, 1, 1);
  shadow.update((u, v) => [3.4 * u - 1.7, 2 * v - 1, -1.5]);
  const uvula = mesh(new THREE.SphereGeometry(1, 24, 16), 0xd4626d);
  uvula.position.set(-0.03, 0.43, -1.12);
  uvula.scale.set(0.095, 0.2, 0.1);

  // Paired incisors, canines and molars follow the curved dental arches.
  for (const upper of [true, false]) {
    const sign = upper ? 1 : -1,
      parent = upper ? scene : jaw;
    const gum = surface(0xe68182, 64, 18, parent);
    gum.update((u, v) => {
      const a = (u - 0.5) * 3.42,
        r = 0.91 + 0.16 * cos(2 * PI * v);
      return [
        r * sin(a),
        sign * (0.55 + 0.225 * sin(2 * PI * v)),
        (r + 0.18) * cos(a) - (upper ? 0 : 0.085),
      ];
    });
    for (const side of [-1, 1])
      for (let i = 0; i < 7; i++) {
        const a = side * (0.148 + i * 0.263);
        const h = (0.48 - 0.12 * Math.min(1, i / 3)) * (upper ? 1 : 0.93);
        const tooth = mesh(
          new RoundedBoxGeometry(
            i < 2 ? 0.263 : 0.25,
            h,
            i < 3 ? 0.158 : 0.26,
            3,
            0.056,
          ),
          0xfffae9,
          parent,
        );
        tooth.position.set(
          0.94 * sin(a),
          sign * (0.04 + h / 2 + 0.027 * i),
          1.15 * cos(a) - (upper ? 0 : 0.085),
        );
        tooth.rotation.y = a;
        tooth.rotateX(-sign * 0.1);
      }
  }

  const lips = [surface(0xcf4658, 80, 28), surface(0xe35665, 80, 28)];
  const lipSections = [surface(0xc53852, 40, 6), surface(0xe45965, 40, 6)];
  const tissue = [surface(0xf6aa91, 24, 8), surface(0xf29a89, 24, 8)];
  const farLip = new THREE.Plane(new THREE.Vector3(1, 0, 0), 0.26);
  // Depth-only masks follow the lip seams. In the frontal view the teeth
  // and gums should only be visible through the actual mouth opening.
  const masks = [surface(0, 84, 1), surface(0, 84, 1)];
  for (const mask of masks) {
    mask.obj.material.colorWrite = false;
    mask.obj.renderOrder = -1;
  }
  const tongue = surface(0xf36b7c, 64, 32);
  const section = surface(0xdc485f, 64, 8);
  // Keep the midline cut legible, with a softer edge and darker root.
  const shades = [];
  for (let j = 0; j <= 8; j++)
    for (let i = 0; i <= 64; i++) {
      const light =
        (1 - 0.42 * (j / 8) ** 2) * (0.72 + 0.28 * sin((PI * i) / 95));
      shades.push(1.12 * light, 1.65 * light, 1.52 * light);
    }
  section.obj.geometry.setAttribute(
    "color",
    new THREE.Float32BufferAttribute(shades, 3),
  );
  section.obj.material.vertexColors = true;
  const edge = surface(0xff8891, 64, 1);
  const floor = surface(0xf29a89, 48, 6, jaw);
  floor.update((u, v) => [
    0.0015,
    -0.41 - 0.23 * v - 0.08 * sin(PI * u),
    1.19 - 2.15 * u - 0.13 * v,
  ]);
  const cut = [
    ridge,
    lining,
    section,
    edge,
    floor,
    cheek,
    ...tissue,
    ...lipSections,
  ];
  const plane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0.002);
  const draw = () => renderer.render(scene, camera);
  function view(front: boolean) {
    renderer.clippingPlanes = front ? [] : [plane];
    cut.forEach((s) => (s.obj.visible = !front));
    shadow.obj.visible = front;
    lips.forEach(
      (lip) => (lip.obj.material.clippingPlanes = front ? null : [farLip]),
    );
    masks.forEach((s) => (s.obj.visible = front));
    camera.position.set(front ? 0 : 8, front ? -0.22 : 0, front ? 8 : 0.12);
    camera.lookAt(0, front ? -0.22 : 0, front ? 0 : 0.12);
    camera.zoom = front ? 1.43 : 0.94;
    camera.updateProjectionMatrix();
    draw();
  }
  function shape([gap, round, tip, blade, back, reach]: Pose, bite: number) {
    const down = gap * 0.78;
    jaw.position.set(0, -down, -0.11 * gap);
    cheek.update((u, v) => [
      -1.14,
      0.58 - (1 + down) * v,
      1.3 - 0.15 * v - 2 * u,
    ]);
    const width = 1.28 - 0.46 * round;
    const lipLine = (i: number, x: number) => {
      const spread = sqrt(Math.max(0, 1 - x * x));
      const seam =
        0.145 -
        (0.45 * down + 0.117) * x * x -
        0.14 * Math.max(0, round) * (1 - spread ** 6);
      const opening =
        (down + 0.17 * Math.min(1, gap * 7) + 0.07 * bite) *
        Math.pow(spread, 2 + round * 5);
      return seam + (i ? -opening + 0.091 * bite * spread : 0);
    };
    masks.forEach((mask, i) =>
      mask.update((u, v) => {
        const x = (u * 2 - 1) * 1.9;
        const t = Math.abs(x) / width;
        const h = lipLine(i, Math.min(1, t));
        return [
          x,
          h + (i ? -1 : 1) * (0.035 * Math.max(-1, 1 - t * t * 1.23) + v * 2.4),
          1.268,
        ];
      }),
    );
    tissue.forEach((s, i) =>
      s.update((u, v) => {
        const y = lipLine(i, 0) + (i ? -1 : 1) * (0.12 + 0.23 * v);
        const lipZ =
          1.44 + 0.22 * round - (i ? 0.04 + 0.074 * gap + 0.127 * bite : 0);
        const gumZ = i ? 1.07 - 0.11 * gap : 1.145;
        return [
          -0.01,
          y * (1 - u) + (i ? -down - 0.35 - 0.27 * v : 0.38 + 0.28 * v) * u,
          lipZ * (1 - u) + gumZ * u,
        ];
      }),
    );
    function lipPoint(
      i: number,
      x: number,
      a: number,
      r: number,
    ): [number, number, number] {
      const spread = sqrt(Math.max(0, 1 - x * x));
      const bow = 0.048 * bell((Math.abs(x) - 0.23) / 0.18);
      const thickness = (i ? 0.18 : 0.142 + bow) * spread;
      const y = lipLine(i, x) + (i ? -1 : 1) * thickness * (0.98 + r * sin(a));
      const z =
        1.32 +
        spread *
          (0.115 +
            0.22 * round +
            (i ? -0.037 - 0.074 * gap - 0.127 * bite : 0) +
            0.17 * r * cos(a));
      return [width * x, y, z];
    }
    lips.forEach((lip, i) =>
      lip.update((u, v) => lipPoint(i, 2 * u - 1, v * 2 * PI, 1)),
    );
    lipSections.forEach((s, i) =>
      s.update((u, v) => {
        const [x, y, z] = lipPoint(i, 0, u * 2 * PI, v);
        const taper = v * Math.max(0, -cos(u * 2 * PI)) ** 3;
        return [
          x,
          y + (i ? -1 : 1) * 0.055 * taper,
          z - taper * (0.075 + 0.14 * round),
        ];
      }),
    );
    // Cubic interpolation gives a continuous contour through the tongue's
    // root, dorsum, blade and tip. The lower surface follows the jaw.
    const contour = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.49 - down, -0.94),
      new THREE.Vector3(0, back - 0.28, -0.83),
      new THREE.Vector3(0, back, -0.47),
      new THREE.Vector3(
        0,
        blade + 0.105 * Math.max(0, (blade - 0.64) / 0.18),
        0.31 * reach,
      ),
      new THREE.Vector3(0, tip, reach - 0.07),
      new THREE.Vector3(0, tip - 0.08, reach),
      new THREE.Vector3(
        0,
        Math.min(tip - 0.19, -0.32 - down * 0.64),
        reach - 0.15,
      ),
    ]);
    const points = contour.getPoints(64);
    tongue.update((u, v) => {
      const { y, z } = points[Math.round(u * 64)],
        x = v * 2 - 1;
      const width = 0.72 - 0.31 * Math.pow(u, 4);
      return [
        width * x,
        y - 0.31 * x * x * sin(u * PI) - 0.021 * bell(x * 8),
        z - 0.15 * x * x * u,
      ];
    });
    section.update((u, v) => {
      const { y, z } = points[Math.round(u * 64)];
      return [
        0,
        y * (1 - v) + (-0.55 - down) * v,
        z * (1 - v) + (-0.94 + 1.69 * u) * v,
      ];
    });
    edge.update((u, v) => {
      const { y, z } = points[Math.round(u * 64)];
      return [0.001, y - 0.055 * v, z];
    });
    const lipX = 270 - 94 * (1.315 + 0.22 * round);
    const tongueY = 158 - 94 * ((back + blade) * 0.25 - 0.25 - down * 0.43);
    labels
      .querySelector("path")!
      .setAttribute(
        "d",
        `M84 45H119L174 138 M67 243H85L${lipX} 130 M450 36H399L327 69 M453 252H390L289 ${tongueY}`,
      );
    const dots = labels.querySelectorAll("circle");
    dots[1].setAttribute("cx", String(lipX));
    dots[3].setAttribute("cy", String(tongueY));
    draw();
  }
  const observer = new ResizeObserver(() => {
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    draw();
  });
  observer.observe(canvas);
  return {
    shape,
    view,
    dispose() {
      observer.disconnect();

      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose();
      });
      materials.forEach((m) => m.dispose());
      renderer.dispose();
    },
  };
}
