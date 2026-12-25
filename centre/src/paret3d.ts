// La paret en 3D. Es carrega quan el text ja es pot llegir, només dibuixa quan alguna cosa
// canvia i s'atura del tot quan surt de la pantalla.

import {
  BufferAttribute,
  BufferGeometry,
  CapsuleGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  HemisphereLight,
  IcosahedronGeometry,
  InstancedMesh,
  Line,
  LineBasicMaterial,
  Matrix4,
  Mesh,
  MeshLambertMaterial,
  PerspectiveCamera,
  Quaternion,
  Scene,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import { NIVELLS, type NivellId } from "./dades";
import { CENTRE, COLORS, DALT, PERSONA, PEU, VIES, VISTA, direccio, type V3 } from "./paret-dades";

const GRAU = Math.PI / 180;
const APAGAT = new Color("#c3c0b1");

export function munta(marc: HTMLElement, gir: HTMLInputElement) {
  // Es comprova abans amb un llenç de prova: si no hi ha WebGL, es queda el dibuix i no es queixa ningú.
  const prova = document.createElement("canvas");
  if (!prova.getContext("webgl2") && !prova.getContext("webgl")) return null;
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  } catch {
    return null;
  }
  const canvas = renderer.domElement;
  canvas.className = "paret-canvas";
  canvas.setAttribute("aria-hidden", "true");
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

  const escena = new Scene();
  const camera = new PerspectiveCamera(VISTA.fov, 1, 1, 120);
  escena.add(new HemisphereLight(0xffffff, 0x8f988f, 1.5));
  const sol = new DirectionalLight(0xffffff, 1.7);
  sol.position.set(-7, 12, 15);
  escena.add(sol);

  // Plafons
  const tri: number[] = [];
  for (let i = 0; i < 4; i++) {
    const a = PEU[i], b = PEU[i + 1], c = DALT[i + 1], d = DALT[i];
    tri.push(...a, ...b, ...c, ...a, ...c, ...d);
  }
  const gPlafons = new BufferGeometry();
  gPlafons.setAttribute("position", new BufferAttribute(new Float32Array(tri), 3));
  gPlafons.computeVertexNormals();
  escena.add(new Mesh(gPlafons, new MeshLambertMaterial({ color: "#d9d6c8", side: DoubleSide })));

  // Matalàs
  const mat: number[] = [];
  for (let i = 0; i < 4; i++) {
    const a = PEU[i], b = PEU[i + 1];
    const a2: V3 = [a[0], 0, a[2] + 3.4], b2: V3 = [b[0], 0, b[2] + 3.4];
    mat.push(...a, ...a2, ...b2, ...a, ...b2, ...b);
  }
  const gMat = new BufferGeometry();
  gMat.setAttribute("position", new BufferAttribute(new Float32Array(mat), 3));
  gMat.computeVertexNormals();
  escena.add(new Mesh(gMat, new MeshLambertMaterial({ color: "#3b4a41", side: DoubleSide })));

  // Persona
  const tinta = new MeshLambertMaterial({ color: "#16201b" });
  const cos = new Mesh(new CapsuleGeometry(0.17, 1.05, 2, 10), tinta);
  cos.position.set(PERSONA[0], 0.72, PERSONA[2]);
  const cap = new Mesh(new SphereGeometry(0.13, 12, 8), tinta);
  cap.position.set(PERSONA[0], 1.62, PERSONA[2]);
  escena.add(cos, cap);

  // Preses: una sola malla amb instàncies, agrupades per nivell.
  const total = VIES.reduce((n, v) => n + v.preses.length, 0);
  const preses = new InstancedMesh(
    new IcosahedronGeometry(0.19, 0),
    new MeshLambertMaterial({ flatShading: true }),
    total,
  );
  const fitxes: { nivell: NivellId; p: Vector3; q: Quaternion; mida: number }[] = [];
  const zeta = new Vector3(0, 0, 1);
  const linies: Record<NivellId, LineBasicMaterial> = {} as never;
  for (const n of NIVELLS) {
    linies[n.id] = new LineBasicMaterial({ color: COLORS[n.id], transparent: true, opacity: 0 });
  }
  let k = 0;
  for (const via of VIES) {
    const punts: Vector3[] = [];
    for (const h of via.preses) {
      const normal = new Vector3(...h.n);
      const q = new Quaternion().setFromUnitVectors(zeta, normal);
      q.multiply(new Quaternion().setFromAxisAngle(zeta, k * 2.4));
      fitxes.push({ nivell: via.nivell, p: new Vector3(...h.p), q, mida: h.mida });
      punts.push(new Vector3(...h.p).addScaledVector(normal, -0.02));
      k++;
    }
    const l = new Line(new BufferGeometry().setFromPoints(punts), linies[via.nivell]);
    escena.add(l);
  }
  escena.add(preses);

  // Estat animat: l'angle i quant de «viu» és cada nivell.
  const viu: Record<NivellId, number> = { verd: 1, blau: 1, groc: 1, vermell: 1, negre: 1 };
  let triat: NivellId | null = null;
  let angle = -62 * GRAU;
  let desti = VISTA.azimut;
  let distancia = VISTA.distancia;
  let visible = true;
  let rodant = false;
  let primer = true;

  const m4 = new Matrix4();
  const escala = new Vector3();
  const color = new Color();
  function posaPreses() {
    fitxes.forEach((f, i) => {
      const w = viu[f.nivell];
      const s = f.mida * (0.55 + 0.45 * w) * (triat === f.nivell ? 1 + 0.25 * w : 1);
      m4.compose(f.p, f.q, escala.set(s, s, s * 0.6));
      preses.setMatrixAt(i, m4);
      preses.setColorAt(i, color.set(COLORS[f.nivell]).lerp(APAGAT, 1 - w));
    });
    preses.instanceMatrix.needsUpdate = true;
    if (preses.instanceColor) preses.instanceColor.needsUpdate = true;
    for (const n of NIVELLS) linies[n.id].opacity = triat === n.id ? viu[n.id] * 0.9 : 0;
  }

  const centre = new Vector3(...CENTRE);
  function posaCamera(az: number, d: number) {
    const dir = direccio(az, VISTA.elevacio);
    camera.position.set(CENTRE[0] + dir[0] * d, CENTRE[1] + dir[1] * d, CENTRE[2] + dir[2] * d);
    camera.lookAt(centre);
    camera.updateMatrixWorld();
  }

  // Distància perquè la paret hi càpiga sencera, amb l'angle de repòs.
  const cantons = [...PEU, ...DALT, ...PEU.map((p): V3 => [p[0], 0, p[2] + 3.4])].map((p) => new Vector3(...p));
  function encaixa() {
    let lo = 12, hi = 90;
    const v = new Vector3();
    for (let i = 0; i < 18; i++) {
      const d = (lo + hi) / 2;
      posaCamera(VISTA.azimut, d);
      const hiCap = cantons.every((c) => {
        v.copy(c).project(camera);
        return Math.abs(v.x) < 0.95 && Math.abs(v.y) < 0.95;
      });
      if (hiCap) hi = d;
      else lo = d;
    }
    distancia = hi;
  }

  function fotograma() {
    rodant = false;
    if (!visible) return;
    let segueix = false;
    const da = desti - angle;
    if (Math.abs(da) > 0.0008) {
      angle += da * 0.11;
      segueix = true;
    } else angle = desti;
    for (const n of NIVELLS) {
      const obj = !triat || triat === n.id ? 1 : 0;
      const dv = obj - viu[n.id];
      if (Math.abs(dv) > 0.004) {
        viu[n.id] += dv * 0.16;
        segueix = true;
      } else viu[n.id] = obj;
    }
    posaPreses();
    posaCamera(angle, distancia);
    renderer.render(escena, camera);
    if (primer) {
      primer = false;
      marc.classList.add("amb-3d");
    }
    if (segueix) engega();
  }
  function engega() {
    if (rodant || !visible) return;
    rodant = true;
    requestAnimationFrame(fotograma);
  }

  marc.append(canvas);

  new ResizeObserver(() => {
    const w = marc.clientWidth, h = marc.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    encaixa();
    engega();
  }).observe(marc);

  new IntersectionObserver((ents) => {
    visible = ents[ents.length - 1].isIntersecting;
    engega();
  }).observe(marc);

  // Girar: arrossegant de costat (el desplaçament vertical continua sent de la pàgina) o amb el control.
  const posaDesti = (graus: number) => {
    const g = Math.max(-70, Math.min(70, graus));
    desti = g * GRAU;
    gir.value = String(Math.round(g));
    engega();
  };
  gir.addEventListener("input", () => posaDesti(Number(gir.value)));
  let x0: number | null = null;
  canvas.addEventListener("pointerdown", (e) => {
    x0 = e.clientX;
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add("agafat");
  });
  canvas.addEventListener("pointermove", (e) => {
    if (x0 === null) return;
    posaDesti(desti / GRAU - (e.clientX - x0) * 0.35);
    x0 = e.clientX;
  });
  const deixa = () => {
    x0 = null;
    canvas.classList.remove("agafat");
  };
  canvas.addEventListener("pointerup", deixa);
  canvas.addEventListener("pointercancel", deixa);

  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    visible = false;
    marc.classList.remove("amb-3d");
    canvas.remove();
    gir.closest<HTMLElement>("p")!.hidden = true;
  });

  return {
    nivell(n: NivellId | null) {
      triat = n;
      engega();
    },
  };
}
