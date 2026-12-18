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
const maxDpr = Math.min(devicePixelRatio, mobile ? 1.25 : 1.6);
const stills = [
  0, 7.5, 14, 20, 27, 34, 39, 46, 54, 59, 63, 66, 70, 74, 81, 87, 93, 97, 100,
];
function Scene({ ready }: { ready: () => void }) {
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
  const lastPose = useRef(-1);
  useFrame(({ camera, clock: timer, setDpr, gl }, dt) => {
    const t = clock.reduced
      ? stills.reduce((a, b) => (clock.t + 0.01 >= b ? b : a))
      : clock.t;
    gl.shadowMap.autoUpdate = false;
    if (lastPose.current !== t) {
      gl.shadowMap.needsUpdate = true;
      lastPose.current = t;
    }
    const cargo = data.seek(t, clock.reduced ? 0 : timer.elapsedTime);
    direct(camera as PerspectiveCamera, t, cargo);
    sun.current.position
      .copy(cargo)
      .add({
        x: 26 - 44 * ease(t, 38, 64),
        y: 23 - 6 * ease(t, 72, 100),
        z: 19,
      });
    const warmth = ease(t, 52, 99);
    air.uniforms.evening.value = warmth;
    sun.current.color.setRGB(1, 0.835 - warmth * 0.13, 0.648 - warmth * 0.22);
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
          p.cost > 1.02
            ? Math.max(0.75, p.dpr - 0.25)
            : p.cost < 0.82
              ? Math.min(maxDpr, p.dpr + 0.125)
              : p.dpr;
        if (target !== p.dpr) setDpr((p.dpr = target));
        p.cost = p.frames = 0;
      }
    }
    if (t > 31 && t < 62 && !clock.reduced) invalidate();
  });
  const res = mobile ? 1024 : 2048;
  return (
    <>
      <primitive attach="environment" object={env} />
      <primitive object={air.dome} />
      <fogExp2 attach="fog" args={["#c6d3d9", 0.0062]} />
      <hemisphereLight intensity={0.68} color="#dbeaff" groundColor="#756765" />
      <directionalLight
        ref={sun}
        castShadow
        intensity={3.46}
        shadow-radius={3.25}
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
        gl={{ toneMapping: NeutralToneMapping, toneMappingExposure: 1.04 }}
        camera={{ fov: 36, far: 500 }}
        onCreated={({ gl, scene }) => {
          scene.environmentIntensity = 0.53;
          gl.domElement.addEventListener("webglcontextlost", fail, {
            once: true,
          });
        }}
      >
        <Scene ready={ready} />
      </Canvas>
    </div>
  );
}
