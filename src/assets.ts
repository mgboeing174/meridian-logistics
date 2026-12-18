import { DoubleSide, Mesh, Object3D, MeshStandardMaterial } from "three";
import { useLoader } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { useMemo } from "react";
const names = [
  "container",
  "truck",
  "ship",
  "crane",
  "locomotive",
  "wagon",
] as const;
const urls = names.map((n) => "/models/" + n + ".glb");
export type Mount = (
  parent: Object3D,
  name: (typeof names)[number],
  part?: string,
) => Object3D;
export function useMount(): Mount {
  const models = useLoader(GLTFLoader, urls);
  return useMemo(() => {
    const materials = new Map<string, MeshStandardMaterial>();
    return (parent, name, part) => {
      const source = models[names.indexOf(name)].scene;
      const node = part ? source.getObjectByName(part) : source;
      if (!node) throw Error("Missing model part " + part);
      const object = node.clone();
      object.traverse((mesh) => {
        if (!(mesh instanceof Mesh)) return;
        mesh.castShadow = mesh.receiveShadow = true;
        const m = mesh.material as MeshStandardMaterial;
        m.side = DoubleSide;
        if (!materials.has(m.name)) materials.set(m.name, m);
        mesh.material = materials.get(m.name);
      });
      parent.add(object);
      return object;
    };
  }, [models]);
}
