"""Consultas de solo lectura sobre Solution Architect Trainer. Nunca exponen respuestas."""
import json

from mcp.config import REPO_ROOT

DATA = REPO_ROOT / "apps" / "SolutionArchitectTrainer" / "data"


def _load(name: str):
    return json.loads((DATA / name).read_text(encoding="utf-8"))


def _group(folder: str) -> list:
    return [x for path in sorted((DATA / folder).glob("*.json")) for x in json.loads(path.read_text(encoding="utf-8"))]


def _dump(value) -> str:
    return json.dumps(value, ensure_ascii=False, indent=2)


def sat_temario() -> str:
    """Temario del perfil INE: competencias, áreas y temas prioritarios."""
    profile = _load("profile.json")
    return _dump({k: profile[k] for k in ("id", "cargo", "advertencia", "competencias", "areas", "prioritarios")})


def sat_competencias(competencia_id: str = "") -> str:
    """Matriz de competencias; opcionalmente una sola (C01 a C11)."""
    rows = _load("profile.json")["competencias"]
    return _dump([c for c in rows if not competencia_id or c["id"] == competencia_id.upper()])


def sat_buscar_concepto(texto: str) -> str:
    """Busca hasta 5 conceptos del glosario por nombre o sigla."""
    needle = texto.strip().lower()
    if len(needle) < 2:
        return "Error: indique al menos 2 caracteres."
    found = [t for t in _group("glossary") if needle in f"{t['es']} {t['en']} {t['sigla']}".lower()]
    found.sort(key=lambda t: needle not in (t["sigla"].lower(), t["es"].lower(), t["en"].lower()))
    keys = ("es", "en", "sigla", "simple", "formal", "usar", "evitar", "refs")
    return _dump([{k: t[k] for k in keys} for t in found[:5]])


def sat_caso(caso_id: str) -> str:
    """Enunciado de un caso práctico (CASO-01 a CASO-30), sin solución ni rúbrica."""
    keys = ("id", "titulo", "dificultad", "contexto", "problema", "restricciones", "funcionales",
            "noFuncionales", "cifras", "preguntas")
    for case in _group("cases"):
        if case["id"] == caso_id.upper():
            return _dump({k: case[k] for k in keys})
    return "Error: caso no encontrado."


def sat_referencias(tema: str = "") -> str:
    """Biblioteca de fuentes, filtrable por tema."""
    return _dump([s for s in _load("sources.json") if tema.lower() in s["tema"].lower()])


def sat_esquema_evaluaciones() -> str:
    """Estructura de los simulacros (secciones, minutos y puntos), sin preguntas ni respuestas."""
    return _dump([{**{k: e[k] for k in ("id", "formato", "titulo", "minutos", "puntos")},
                   "secciones": [{k: s[k] for k in ("nombre", "minutos", "puntos")} for s in e["secciones"]]}
                  for e in _load("exams.json")])
