"use client";

/* A logo oficial em 3D, navegável: o desenho do SVG oficial, extrudado (a
   profundidade é 1u, o traço do Téra), em matéria branca granulada como a do
   movimento. Arrastando, gira; parada, respira devagar. A roda continua
   rolando a página, e no celular o arrasto vertical também (só o horizontal
   gira). Sem WebGL, fica a logo plana. O three só carrega aqui. */

import { useEffect, useRef, useState } from "react";

const SVG = "/brand/oficial/tera-bradesco_logo_vertical_branco.svg";
const U = 55.09; // o módulo da vertical: o traço horizontal do Téra

export function Logo3D({ className = "" }: { className?: string }) {
  const caixa = useRef<HTMLDivElement>(null);
  const [plana, setPlana] = useState(false);

  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    let vivo = true;
    let desfazer = () => {};

    (async () => {
      const THREE = await import("three");
      const { SVGLoader } = await import("three/examples/jsm/loaders/SVGLoader.js");
      const { OrbitControls } = await import("three/examples/jsm/controls/OrbitControls.js");
      const texto = await (await fetch(SVG)).text();
      if (!vivo) return;

      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
      catch { setPlana(true); return; }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.domElement.style.display = "block";
      el.appendChild(renderer.domElement);

      const cena = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(28, 1, 10, 20000);

      // o grão: um ruído fino, que dá a matéria (relevo e aspereza)
      const tela = document.createElement("canvas");
      tela.width = tela.height = 256;
      const c = tela.getContext("2d")!;
      const img = c.createImageData(256, 256);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = 95 + Math.random() * 160;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
      c.putImageData(img, 0, 0);
      const grao = new THREE.CanvasTexture(tela);
      grao.wrapS = grao.wrapT = THREE.RepeatWrapping;
      grao.repeat.set(1 / 34, 1 / 34);

      // a logo: as formas do SVG oficial, extrudadas em 1u
      const formas = new SVGLoader().parse(texto).paths.flatMap(p => SVGLoader.createShapes(p));
      const geo = new THREE.ExtrudeGeometry(formas, { depth: U, bevelEnabled: true, bevelThickness: 2.2, bevelSize: 1.6, bevelSegments: 2, curveSegments: 8 });
      geo.center();
      const mat = new THREE.MeshStandardMaterial({ color: 0xefede8, roughness: 0.86, metalness: 0, bumpMap: grao, bumpScale: 4.5, roughnessMap: grao });
      const logo = new THREE.Mesh(geo, mat);
      logo.rotation.x = Math.PI; // o SVG desce em y; virar em x endireita sem espelhar
      const grupo = new THREE.Group();
      grupo.add(logo);
      cena.add(grupo);

      // a luz: uma chave de cima à esquerda, um preenchimento e um contorno
      cena.add(new THREE.HemisphereLight(0xffffff, 0x222222, 0.55));
      const chave = new THREE.DirectionalLight(0xffffff, 2.6); chave.position.set(-900, 1100, 1300); cena.add(chave);
      const preench = new THREE.DirectionalLight(0xffffff, 0.55); preench.position.set(1200, -200, 700); cena.add(preench);
      const contorno = new THREE.DirectionalLight(0xffffff, 1.2); contorno.position.set(300, 600, -1400); cena.add(contorno);

      const controles = new OrbitControls(camera, renderer.domElement);
      controles.enableZoom = false;
      controles.enablePan = false;
      controles.enableDamping = true;
      controles.dampingFactor = 0.07;
      controles.rotateSpeed = 0.55;
      controles.minAzimuthAngle = -1.15; controles.maxAzimuthAngle = 1.15;
      controles.minPolarAngle = Math.PI / 2 - 0.7; controles.maxPolarAngle = Math.PI / 2 + 0.55;
      renderer.domElement.style.touchAction = "pan-y"; // no celular, o arrasto vertical rola a página
      renderer.domElement.style.cursor = "grab";
      let mexendo = false, ultimo = -1e9;
      controles.addEventListener("start", () => { mexendo = true; renderer.domElement.style.cursor = "grabbing"; });
      controles.addEventListener("end", () => { mexendo = false; ultimo = performance.now(); renderer.domElement.style.cursor = "grab"; });

      // o enquadramento: a logo inteira com folga, de qualquer proporção
      const larg = 1080, alt = 666 - 2 * 117; // a caixa do desenho (sem as sobras do SVG)
      const enquadrar = () => {
        const w = el.clientWidth, h = el.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h);
        camera.aspect = w / h;
        const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        const d = Math.max((alt / 2) / t, (larg / 2) / (t * camera.aspect)) * (camera.aspect < 1 ? 1.25 : 1.85); // no retrato, a largura já é o limite
        camera.position.setLength(d || 1);
        camera.updateProjectionMatrix();
      };
      camera.position.set(0, 0, 3000);
      enquadrar();
      const ro = new ResizeObserver(enquadrar);
      ro.observe(el);

      // parada, respira: um balanço lento em volta de um ângulo que mostra a espessura
      let visivel = true, quadro = 0, amp = 1;
      const io = new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) laco(); }, { threshold: 0 });
      io.observe(el);
      const reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const laco = () => {
        cancelAnimationFrame(quadro);
        if (!visivel || !vivo) return;
        const t = performance.now() / 1000;
        const alvo = mexendo || performance.now() - ultimo < 2500 ? 0 : 1;
        amp += (alvo - amp) * 0.02;
        const s = reduz ? 0 : amp;
        grupo.rotation.y = -0.42 + Math.sin(t * 0.45) * 0.16 * s;
        grupo.rotation.x = 0.12 + Math.sin(t * 0.31) * 0.05 * s;
        controles.update();
        renderer.render(cena, camera);
        quadro = requestAnimationFrame(laco);
      };
      laco();

      desfazer = () => {
        cancelAnimationFrame(quadro);
        io.disconnect(); ro.disconnect(); controles.dispose();
        geo.dispose(); mat.dispose(); grao.dispose(); renderer.dispose();
        renderer.domElement.remove();
      };
    })().catch(() => { if (vivo) setPlana(true); });

    return () => { vivo = false; desfazer(); };
  }, []);

  return (
    <div ref={caixa} className={`relative ${className}`}>
      {plana && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={SVG} alt="Téra Bradesco" className="absolute inset-0 m-auto w-[min(58vw,440px)]" />
      )}
    </div>
  );
}
