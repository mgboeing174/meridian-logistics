import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Preload } from "@react-three/drei";
import { grain, probe, sky } from "./atmosphere";
import {
  InstancedMesh,
  Mesh,
  Texture,
  NeutralToneMapping,
  DirectionalLight,
  PerspectiveCamera,
  PCFShadowMap,
} from "three";
import { useEffect, useMemo, useRef } from "react";
import { clock } from "./scroll";
import { direct } from "./director";
import { useMount } from "./assets";
import { world } from "./world";
import { mobile } from "./parts";
import { ease } from "./journey";
import { opening } from "./film";
const maxDpr = Math.min(devicePixelRatio, mobile ? 1.25 : 1.6);
const stills = [
  0, 2.48, 7.5, 14, 17, 20, 27, 34, 39, 44, 47, 54, 59, 63, 66, 70, 73, 77, 81,
  87, 93, 97.2,
];
type Startup = { ready: () => void; progress: (fraction: number) => void };
function Scene({ ready, progress }: Startup) {
  const mount = useMount();
  const data = useMemo(() => world(mount), [mount]);
  const env = useMemo(probe, []),
    air = useMemo(sky, []);
  useEffect(
    () => () => {
      env.dispose();
      air.dome.geometry.dispose();
      air.dome.material.dispose();
      const resources = new Set<{ dispose: () => void }>([grain]);
      data.scene.traverse((o) => {
        if (!(o instanceof Mesh)) return;
        if (o instanceof InstancedMesh) resources.add(o);
        resources.add(o.geometry);
        for (const material of [o.material].flat()) {
          resources.add(material);
          if (material.map instanceof Texture) resources.add(material.map);
        }
      });
      resources.forEach((item) => item.dispose());
    },
    [air, data, env],
  );
  const sun = useRef<DirectionalLight>(null!);
  const invalidate = useThree((s) => s.invalidate);
  const film = useMemo(
    () => opening(mobile, clock.reduced, invalidate),
    [invalidate],
  );
  const prepared = useRef(false);
  useEffect(() => {
    let active = true;
    Promise.all([film.preload(progress), document.fonts.ready]).then(() => {
      if (active) {
        prepared.current = true;
        invalidate();
      }
    });
    return () => {
      active = false;
      film.dispose();
    };
  }, [film, progress, invalidate]);
  const perf = useRef({ frames: 0, cost: 0, dpr: maxDpr, started: false });
  useEffect(() => {
    const draw = () => invalidate();
    window.addEventListener("scroll", draw, { passive: true });
    window.addEventListener("resize", draw);
    window.addEventListener("meridian:resume", draw);
    return () => {
      window.removeEventListener("scroll", draw);
      window.removeEventListener("resize", draw);
      window.removeEventListener("meridian:resume", draw);
    };
  }, [invalidate]);
  const lastPose = useRef(-1);
  useFrame(({ camera, scene, clock: timer, setDpr, gl }, dt) => {
    const p = perf.current;
    if (
      prepared.current &&
      film.draw(clock.t, gl, camera, (camera as PerspectiveCamera).aspect)
    ) {
      if (!p.started && film.buffered()) {
        p.started = true;
        requestAnimationFrame(ready);
      }
      return;
    }
    if (prepared.current && !p.started && gl.domElement.dataset.target !== "-1")
      return;
    // Exercise the first live road draw and shadow pass behind the loader.
    const t =
      !prepared.current && clock.t < 15
        ? 15
        : clock.reduced
          ? clock.t >= 99
            ? 100
            : stills.reduce((a, b) => (clock.t >= b ? b : a))
          : clock.t;
    gl.shadowMap.autoUpdate = false;
    if (lastPose.current !== t) {
      gl.shadowMap.needsUpdate = true;
      lastPose.current = t;
    }
    const cargo = data.seek(t, clock.reduced ? 0 : timer.elapsedTime);
    direct(camera as PerspectiveCamera, t, cargo);
    sun.current.position.copy(cargo).add({
      x: 35 - 64 * ease(t, 38, 64),
      y: 22 - 6 * ease(t, 72, 100),
      z: 1 + 12 * ease(t, 2, 10),
    });
    // Keep near and far casters in the shadow frustum as the sun arcs.
    sun.current.position.sub(cargo).setLength(44).add(cargo);
    const warmth = ease(t, 52, 99);
    air.uniforms.evening.value = warmth;
    sun.current.color.setRGB(1, 0.836 - warmth * 0.18, 0.682 - warmth * 0.31);
    sun.current.target.position.copy(cargo);
    sun.current.target.updateMatrixWorld();
    gl.render(scene, camera);
    if (!prepared.current) return;
    if (!p.started) {
      p.started = true;
      requestAnimationFrame(ready);
    }
    if (dt < 0.25) {
      p.cost += dt;
      p.frames++;
      if (p.frames === 45) {
        const target =
          p.cost > 1.02
            ? Math.max(0.75, p.dpr - 0.25)
            : p.cost < 0.82
              ? Math.min(maxDpr, p.dpr + 0.125)
              : p.dpr;
        if (target !== p.dpr) setDpr((p.dpr = target));
        p.cost = p.frames = 0;
      }
    }
    if (
      ((t > 24 && t < 76) || (t > 79 && t < 84)) &&
      !clock.reduced &&
      !clock.paused
    )
      invalidate();
  }, 1);
  const res = mobile ? 1024 : 2048;
  return (
    <>
      <primitive attach="environment" object={env} />
      <primitive object={air.dome} />
      <fog attach="fog" args={["#d5e2ec", 57, 327]} />
      <hemisphereLight intensity={0.51} color="#c4deff" groundColor="#77615a" />
      <directionalLight
        ref={sun}
        castShadow
        intensity={4.25}
        shadow-radius={2.1}
        color="#fff5e6"
        shadow-mapSize={[res, res]}
        shadow-camera-left={-26}
        shadow-camera-right={26}
        shadow-camera-top={26}
        shadow-camera-bottom={-26}
        shadow-camera-far={95}
        shadow-normalBias={0.025}
        shadow-bias={-0.0002}
      />
      <primitive object={data.scene} />
      <Preload all />
    </>
  );
}
export default function Stage({
  ready,
  progress,
  fail,
}: Startup & {
  fail: () => void;
}) {
  return (
    <div className="stage" aria-hidden="true">
      <Canvas
        frameloop="demand"
        dpr={maxDpr}
        shadows={{ type: PCFShadowMap }}
        gl={{
          antialias: true,
          toneMapping: NeutralToneMapping,
          toneMappingExposure: 1.04,
        }}
        camera={{ fov: 36, far: 500 }}
        onCreated={({ gl, scene }) => {
          scene.environmentIntensity = 0.49;
          gl.domElement.addEventListener("webglcontextlost", fail, {
            once: true,
          });
        }}
      >
        <Scene ready={ready} progress={progress} />
      </Canvas>
    </div>
  );
}
