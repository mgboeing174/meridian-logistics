import {
  Component,
  lazy,
  Suspense,
  useState,
  useLayoutEffect,
  useRef,
  useCallback,
  type ReactNode,
} from "react";
import { Interface } from "./interface";
import { Wordmark } from "./editorial";
import { pauseJourney } from "./scroll";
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
  const loading = !fallback && !ready;
  const bar = useRef<HTMLProgressElement>(null);
  const progress = useCallback((value: number) => {
    if (bar.current) bar.current.value = value;
  }, []);
  useLayoutEffect(() => {
    if (!loading) return;
    pauseJourney(true);
    return () => pauseJourney(false);
  }, [loading]);
  const fail = () => set(true);
  return (
    <main>
      {!fallback && (
        <Boundary fail={fail}>
          <Suspense fallback={null}>
            <Stage ready={() => show(true)} progress={progress} fail={fail} />
          </Suspense>
        </Boundary>
      )}
      <Interface fallback={fallback} loading={loading} />
      {loading && (
        <div className="loading" role="status">
          <div className="brand">
            <Wordmark />
          </div>
          <progress ref={bar} aria-label="Loading journey" />
          <span>Preparing your journey</span>
        </div>
      )}
    </main>
  );
}
