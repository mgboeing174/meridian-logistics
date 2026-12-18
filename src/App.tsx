import { Component, lazy, Suspense, useState, type ReactNode } from "react";
import { Interface } from "./interface";
const Stage = lazy(() => import("./Stage"));
class Boundary extends Component<{ children: ReactNode; fail: () => void }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
function unavailable() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !gl;
  } catch {
    return true;
  }
}
export function App() {
  const [fallback, set] = useState(unavailable);
  const [ready, show] = useState(false);
  const fail = () => set(true);
  return (
    <main>
      {!fallback && (
        <Boundary fail={fail}>
          <Suspense fallback={null}>
            <Stage ready={() => show(true)} fail={fail} />
          </Suspense>
        </Boundary>
      )}
      <Interface fallback={fallback} />
      {!fallback && !ready && (
        <div className="loading" role="status">
          Preparing freight terminal
          <progress aria-label="Loading scene" />
        </div>
      )}
    </main>
  );
}
