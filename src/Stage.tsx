import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Preload } from "@react-three/drei";
import { DirectionalLight, PerspectiveCamera, PCFShadowMap } from "three";
import { useEffect, useMemo, useRef } from "react";
import { clock } from "./scroll";
import { direct } from "./director";
import { world } from "./world";
import { mobile } from "./parts";
import { ease } from "./journey";
const maxDpr = Math.min(devicePixelRatio, mobile ? 1.25 : 1.6);
const stills = [
  0, 7.5, 14, 20, 27, 34, 39, 46, 54, 59, 63, 66, 70, 74, 81, 87, 93, 97, 100,
];
function Scene({ ready }: { ready: () => void }) {
  const data = useMemo(world, []);
  const sun = useRef<DirectionalLight>(null!);
  const invalidate = useThree((s) => s.invalidate);
  const perf = useRef({ frames: 0, cost: 0, dpr: maxDpr, started: false });
  useEffect(() => {
    const draw = () => invalidate();
    window.addEventListener("scroll", draw, { passive: true });
    window.addEventListener("resize", draw);
    return () => {
      window.removeEventListener("scroll", draw);
      window.removeEventListener("resize", draw);
    };
  }, [invalidate]);
  useFrame(({ camera, clock: timer, setDpr }, dt) => {
    const t = clock.reduced
      ? stills.reduce((a, b) => (clock.t + 0.01 >= b ? b : a))
      : clock.t;
    const cargo = data.seek(t, clock.reduced ? 0 : timer.elapsedTime);
    direct(camera as PerspectiveCamera, t, cargo);
    sun.current.position
      .copy(cargo)
      .add({ x: 19 - 12 * ease(t, 26, 55), y: 31, z: 23 });
    sun.current.target.position.copy(cargo);
    sun.current.target.updateMatrixWorld();
    const p = perf.current;
    if (!p.started) {
      p.started = true;
      requestAnimationFrame(ready);
    }
    if (dt < 0.25) {
      p.cost += dt;
      p.frames++;
      if (p.frames === 45) {
        const target =
          p.cost > 1.39
            ? Math.max(0.75, p.dpr - 0.25)
            : p.cost < 0.82
              ? Math.min(maxDpr, p.dpr + 0.125)
              : p.dpr;
        if (target !== p.dpr) setDpr((p.dpr = target));
        p.cost = p.frames = 0;
      }
    }
    if (t > 26 && t < 62 && !clock.reduced) invalidate();
  });
  const res = mobile ? 1024 : 2048;
  return (
    <>
      <color attach="background" args={["#e4edf2"]} />
      <fog attach="fog" args={["#e4edf2", mobile ? 92 : 48, 235]} />
      <hemisphereLight intensity={1.67} groundColor="#bac2cb" />
      <directionalLight
        ref={sun}
        castShadow
        intensity={2.42}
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
  fail,
}: {
  ready: () => void;
  fail: () => void;
}) {
  return (
    <div className="stage" aria-hidden="true">
      <Canvas
        frameloop="demand"
        dpr={maxDpr}
        shadows={{ type: PCFShadowMap }}
        flat
        camera={{ fov: 36, far: 500 }}
        onCreated={({ gl }) =>
          gl.domElement.addEventListener("webglcontextlost", fail, {
            once: true,
          })
        }
      >
        <Scene ready={ready} />
      </Canvas>
    </div>
  );
}
