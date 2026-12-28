"""Jiwa's scripted private draft regression. No desktop input or microphone."""
import queue
import sys
import time
from pathlib import Path

beta_dir = Path(__file__).resolve().parents[2] / "Beta"
if not (beta_dir / "live_bridge.py").is_file():
    print("Freefall lab bridge unavailable (Beta/live_bridge.py not found).", flush=True)
    sys.exit(1)

sys.path.insert(0, str(beta_dir))
from live_bridge import Bridge  # noqa: E402

b = Bridge()
b.worker.start()
deadline = time.monotonic() + 14
try:
    while time.monotonic() < deadline:
        try:
            kind, value = b.out.get(timeout=min(8, max(0.1, deadline - time.monotonic())))
        except queue.Empty:
            raise TimeoutError("Timed out waiting for Freefall bridge output.")
        if kind == "draft":
            print(value, flush=True)
        if kind == "stats" and value[2] >= 2 and value[1] >= 2:
            assert b.draft == "Project meeting Monday at four"
            print("%s s audio / %s frames / %s calls" % value, flush=True)
            break
        if kind in ("error", "closed"):
            raise RuntimeError("Bridge failed")
    else:
        raise TimeoutError("Freefall bridge did not finish before deadline.")
finally:
    b.stop.set()
    b.worker.join(2)
