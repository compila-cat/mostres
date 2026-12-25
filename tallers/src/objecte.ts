// La peça que t'emportes de cada taller, modelada amb quatre formes i sense cap fitxer extern.
// Es carrega a part, quan el text ja es pot llegir.

import {
  AmbientLight,
  Box3,
  BoxGeometry,
  CircleGeometry,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Group,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  Sphere,
  TorusGeometry,
  Vector2,
  WebGLRenderer,
} from "three";

const C = {
  fang: 0xc56f4d,
  esmalt: 0xf6eede,
  fusta: 0xcf9f62,
  fustaFosca: 0xa87a43,
  alberginia: 0x5a2f3a,
  mostassa: 0xeaa91f,
  paper: 0xf6eede,
  vimet: 0xc9953d,
  vimetFosc: 0xa97a2a,
  plata: 0xe3e4e0,
  tinta: 0x2b1a17,
};

const mat = (color: number, extra: Partial<{ roughness: number; metalness: number; flatShading: boolean; side: typeof DoubleSide }> = {}) =>
  new MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...extra });

const torn = (perfil: [number, number][], color: number, segments = 64) =>
  new Mesh(new LatheGeometry(perfil.map(([x, y]) => new Vector2(x, y)), segments), mat(color, { side: DoubleSide }));

const caixa = (w: number, h: number, d: number, color: number, x = 0, y = 0, z = 0) => {
  const m = new Mesh(new BoxGeometry(w, h, d), mat(color));
  m.position.set(x, y, z);
  return m;
};

function bol(): Group {
  const g = new Group();
  g.add(torn([[0, 0], [0.34, 0], [0.36, 0.05], [0.4, 0.07], [0.74, 0.44], [0.82, 0.64], [0.8, 0.66]], C.fang));
  g.add(torn([[0.8, 0.66], [0.77, 0.64], [0.69, 0.45], [0.38, 0.12], [0, 0.09]], C.esmalt));
  g.rotation.x = 0.28;
  return g;
}

function cullera(): Group {
  const g = new Group();
  const manec = new Mesh(new CylinderGeometry(0.05, 0.075, 1.25, 20), mat(C.fusta));
  manec.rotation.z = Math.PI / 2;
  manec.scale.z = 0.6;
  manec.position.x = -0.5;
  g.add(manec);
  const fora = torn([[0, 0], [0.16, 0.015], [0.27, 0.08], [0.31, 0.16]], C.fusta, 40);
  const dins = torn([[0.31, 0.16], [0.28, 0.16], [0.24, 0.09], [0.14, 0.045], [0, 0.035]], C.fustaFosca, 40);
  for (const m of [fora, dins]) {
    m.scale.set(1.4, 1, 1);
    m.position.set(0.5, -0.09, 0);
    g.add(m);
  }
  g.rotation.set(0.5, 0, -0.35);
  return g;
}

function llibreta(): Group {
  const g = new Group();
  const w = 1, d = 1.36, quaderns = 6, gruix = 0.04;
  const alt = quaderns * gruix;
  g.add(caixa(w, 0.045, d, C.alberginia, 0, -alt / 2 - 0.0225, 0));
  g.add(caixa(w, 0.045, d, C.alberginia, 0, alt / 2 + 0.0225, 0));
  for (let i = 0; i < quaderns; i++) {
    g.add(caixa(w - 0.04, gruix - 0.006, d - 0.04, i % 2 ? 0xe6dfcb : C.paper, 0.005, -alt / 2 + gruix * (i + 0.5), 0));
  }
  for (const z of [-0.48, -0.16, 0.16, 0.48]) {
    g.add(caixa(0.02, alt + 0.1, 0.035, C.mostassa, -w / 2 - 0.002, 0, z));
  }
  g.add(caixa(0.46, 0.006, 0.22, C.paper, 0, alt / 2 + 0.048, -0.22));
  g.rotation.set(0.45, 0.5, 0.12);
  return g;
}

function cistell(): Group {
  const g = new Group();
  const voltes = 12;
  let rDalt = 0;
  for (let i = 0; i < voltes; i++) {
    const r = 0.44 + 0.24 * Math.sqrt(i / (voltes - 1));
    const v = new Mesh(new TorusGeometry(r, 0.043, 8, 56), mat(i % 2 ? C.vimetFosc : C.vimet));
    v.rotation.x = Math.PI / 2;
    v.position.y = i * 0.075;
    g.add(v);
    rDalt = r;
  }
  const cul = new Mesh(new CylinderGeometry(0.44, 0.44, 0.05, 40), mat(C.vimetFosc));
  g.add(cul);
  const nansa = new Mesh(new TorusGeometry(rDalt, 0.04, 8, 40, Math.PI), mat(C.vimetFosc));
  nansa.position.y = (voltes - 1) * 0.075;
  g.add(nansa);
  g.rotation.x = 0.22;
  return g;
}

function anell(): Group {
  const g = new Group();
  const a = new Mesh(
    new TorusGeometry(0.5, 0.075, 7, 26),
    mat(C.plata, { roughness: 0.32, metalness: 0.35, flatShading: true }),
  );
  a.scale.z = 2.1;
  g.add(a);
  g.rotation.set(0.15, 0.6, 0);
  return g;
}

function teler(): Group {
  const g = new Group();
  const w = 1, h = 1.4, l = 0.07;
  g.add(caixa(w, l, l, C.fusta, 0, h / 2, 0), caixa(w, l, l, C.fusta, 0, -h / 2, 0));
  g.add(caixa(l, h + l, l, C.fusta, -w / 2, 0, 0), caixa(l, h + l, l, C.fusta, w / 2, 0, 0));
  for (let i = 0; i < 13; i++) {
    g.add(caixa(0.012, h, 0.012, C.paper, -0.39 + i * 0.065, 0, 0.03));
  }
  const franges: [number, number][] = [
    [C.alberginia, 0.2], [C.mostassa, 0.07], [C.paper, 0.12], [C.fang, 0.16], [C.alberginia, 0.05], [C.mostassa, 0.16],
  ];
  let y = -h / 2 + l / 2;
  for (const [color, alt] of franges) {
    g.add(caixa(0.84, alt, 0.04, color, 0, y + alt / 2, 0.03));
    y += alt;
  }
  g.rotation.x = -0.12;
  return g;
}

const MODELS: Record<string, () => Group> = {
  "bol-al-torn": bol,
  "cullera-tallada": cullera,
  "llibreta-cosida": llibreta,
  "cistell-de-vimet": cistell,
  "anell-de-plata": anell,
  "tapis-al-teler": teler,
};

/** Munta l'objecte dins de `lloc` i torna la funció que el desmunta. */
export function munta(lloc: HTMLElement, id: string, quiet: boolean): () => void {
  const fes = MODELS[id];
  if (!fes) return () => {};

  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const tela = renderer.domElement;
  tela.setAttribute("aria-hidden", "true");
  lloc.append(tela);

  const escena = new Scene();
  const camera = new PerspectiveCamera(28, 1, 0.1, 20);
  camera.position.set(0, 1.25, 4.9);
    escena.add(new AmbientLight(0xfff6e0, 1.5));
  const sol = new DirectionalLight(0xffffff, 2.4);
  sol.position.set(-2.5, 4, 3);
  escena.add(sol);
  const contra = new DirectionalLight(0xeaa91f, 0.7);
  contra.position.set(3, 1, -2);
  escena.add(contra);

  const plat = new Group();
  const peca = fes();
  const capsa = new Box3().setFromObject(peca);
  const esfera = capsa.getBoundingSphere(new Sphere());
  const dins = new Group();
  dins.add(peca);
  peca.position.sub(esfera.center);
  dins.scale.setScalar(1.12 / esfera.radius);
  plat.add(dins);
  escena.add(plat);

  // Peanya plana de color, com una tinta plana sota la peça.
  const peanya = new Mesh(new CircleGeometry(1.05, 64), new MeshBasicMaterial({ color: C.mostassa }));
  peanya.rotation.x = -Math.PI / 2;
  const terra = new Box3().setFromObject(plat).min.y - 0.04;
  peanya.position.y = terra;
  const mira = (1.12 + terra) / 2 - 0.12;
  escena.add(peanya);


  let visible = true;
  let arrossegant = false;
  let quadre = 0;
  let darrer = 0;
  let viu = true;

  const pinta = () => renderer.render(escena, camera);

  const mida = () => {
    const w = lloc.clientWidth, h = lloc.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // En formats apaïsats la peça ja hi cap; en verticals cal allunyar-se.
    camera.position.z = camera.aspect < 1 ? 4.9 / camera.aspect : 4.9;
    camera.lookAt(0, mira, 0);
    camera.updateProjectionMatrix();
    pinta();
  };
  const ro = new ResizeObserver(mida);
  ro.observe(lloc);

  const volta = (t: number) => {
    quadre = 0;
    if (!viu) return;
    const dt = Math.min(50, t - darrer || 16);
    darrer = t;
    if (!arrossegant) plat.rotation.y += dt * 0.00045;
    pinta();
    programa();
  };
  const programa = () => {
    if (!quiet && visible && !document.hidden && !quadre && viu) {
      darrer = performance.now();
      quadre = requestAnimationFrame(volta);
    }
  };

  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    programa();
  });
  io.observe(lloc);
  const enCanviDeVisibilitat = () => programa();
  document.addEventListener("visibilitychange", enCanviDeVisibilitat);

  // Arrossegar per girar. El desplaçament vertical de la pàgina es respecta (touch-action: pan-y).
  let x0 = 0;
  const avall = (e: PointerEvent) => {
    arrossegant = true;
    x0 = e.clientX;
    tela.setPointerCapture(e.pointerId);
  };
  const mou = (e: PointerEvent) => {
    if (!arrossegant) return;
    plat.rotation.y += (e.clientX - x0) * 0.012;
    x0 = e.clientX;
    if (quiet || !quadre) pinta();
  };
  const amunt = () => {
    arrossegant = false;
  };
  tela.addEventListener("pointerdown", avall);
  tela.addEventListener("pointermove", mou);
  tela.addEventListener("pointerup", amunt);
  tela.addEventListener("pointercancel", amunt);

  plat.rotation.y = -0.5;
  mida();
  programa();
  requestAnimationFrame(() => lloc.classList.add("es-3d"));

  return () => {
    viu = false;
    cancelAnimationFrame(quadre);
    ro.disconnect();
    io.disconnect();
    document.removeEventListener("visibilitychange", enCanviDeVisibilitat);
    escena.traverse((o) => {
      if (o instanceof Mesh) {
        o.geometry.dispose();
        (o.material as MeshStandardMaterial).dispose();
      }
    });
    renderer.dispose();
    renderer.forceContextLoss();
    tela.remove();
  };
}
