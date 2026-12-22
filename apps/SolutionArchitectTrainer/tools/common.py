"""Carga de contenidos compartida por los generadores y el validador."""
import json
from pathlib import Path

APP = Path(__file__).resolve().parent.parent
DATA = APP / "data"


def load(name):
    return json.loads((DATA / name).read_text(encoding="utf-8"))


def files(folder):
    return sorted(p.relative_to(APP).as_posix() for p in (DATA / folder).glob("*.json"))


def group(folder):
    out = []
    for path in files(folder):
        out.extend(json.loads((APP / path).read_text(encoding="utf-8")))
    return out


def dump(name, value):
    (DATA / name).write_text(json.dumps(value, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
