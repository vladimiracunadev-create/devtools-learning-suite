"""Genera data/index.json: archivos, cantidades reales y lista de precarga sin conexión."""
from common import APP, DATA, dump, files, group, load

version = "0.1.0"
lists = {k: files(k) for k in ("questions", "glossary", "cases")}
single = [f"data/{n}" for n in ("profile.json", "sources.json", "verificacion.json", "gsbpm.json", "interviews.json",
                                "labs.json", "exams.json", "diagram_exercises.json", "experience.json")]
extra = sorted(p.relative_to(APP).as_posix() for folder in ("labs", "docs/pdf") for p in (APP / folder).rglob("*")
               if p.is_file() and p.suffix in (".py", ".md", ".pdf", ".json", ".yml", ".yaml", ".sql", ".csv", ".txt"))
missing = [p for p in single if not (DATA.parent / p).exists()]
if missing:
    raise SystemExit(f"Faltan archivos: {missing}")
dump("index.json", {
    "version": version, **lists,
    "counts": {"preguntas": len(group("questions")), "terminos": len(group("glossary")), "casos": len(group("cases")),
               "entrevistas": len(load("interviews.json")), "laboratorios": len(load("labs.json")),
               "simulacros": len(load("exams.json"))},
    "offline": [p for v in lists.values() for p in v] + single + extra,
})
print("index.json generado")
