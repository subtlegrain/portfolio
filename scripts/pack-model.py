"""Packs the trained story model into 8 bits for the browser demo.

uv run --no-project --with numpy python scripts/pack-model.py ~/Projects/llm-from-scratch/data/stories
Writes public/site/model/stories.bin and stories.json. All 32-bit parts come first, so they stay aligned.
"""

import json
import sys
from pathlib import Path

import numpy as np

source, out = Path(sys.argv[1]).expanduser(), Path(__file__).parent.parent / "public/site/model"
out.mkdir(parents=True, exist_ok=True)
weights = np.load(source / "weights.npz")
floats, bytes_, index, at = [], [], {}, 0
for name in weights.files:
    w = weights[name].astype(np.float32)
    if w.ndim == 2:
        scale = np.abs(w).max(1) / 127
        scale[scale == 0] = 1
        index[name] = {"shape": list(w.shape), "scale": at}
        floats.append(scale.astype(np.float32))
        bytes_.append((name, np.round(w / scale[:, None]).astype(np.int8)))
        at += len(scale)
    else:
        index[name] = {"shape": list(w.shape), "at": at}
        floats.append(w)
        at += w.size
start = at * 4
for name, q in bytes_:
    index[name]["at"] = start
    start += q.size
blob = b"".join(f.tobytes() for f in floats) + b"".join(q.tobytes() for _, q in bytes_)
(out / "stories.bin").write_bytes(blob)
config = json.loads((source / "config.json").read_text())
merges = json.loads((source / "tokenizer.json").read_text())["merges"]
(out / "stories.json").write_text(json.dumps({"config": config, "bytes": len(blob), "index": index, "merges": merges}, separators=(",", ":")))
print(f"{len(blob) / 1e6:.1f} MB, {len(index)} tables")
