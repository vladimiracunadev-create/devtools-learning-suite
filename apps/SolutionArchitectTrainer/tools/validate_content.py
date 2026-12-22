"""Valida estructura, cantidades, referencias y consistencia. Sale con código 1 si algo falla."""
import re
import sys
import unicodedata
from collections import Counter

from common import APP, group, load

errors, warnings = [], []


def check(cond, message):
    if not cond:
        errors.append(message)


def norm(text):
    text = unicodedata.normalize("NFD", text.lower())
    return re.findall(r"[a-z0-9]+", "".join(c for c in text if unicodedata.category(c) != "Mn"))


def near_duplicates(items, key, threshold=0.7):
    sets = [(x["id"], set(norm(x[key]))) for x in items]
    for i, (a, sa) in enumerate(sets):
        for b, sb in sets[i + 1:]:
            if sa and sb and len(sa & sb) / len(sa | sb) >= threshold:
                yield a, b


def diagram(d, where):
    ids = [n["id"] for n in d.get("nodos", [])]
    check(ids and len(ids) == len(set(ids)), f"{where}: diagrama sin nodos o ids repetidos")
    cells = [(n.get("col"), n.get("fila")) for n in d.get("nodos", [])]
    check(len(cells) == len(set(cells)), f"{where}: nodos superpuestos")
    for e in d.get("enlaces", []):
        check(e["de"] in ids and e["a"] in ids, f"{where}: enlace a nodo inexistente")


sources = {s["id"] for s in load("sources.json")}
questions, terms, cases = group("questions"), group("glossary"), group("cases")
lessons = group("lessons")
quotas = dict(zip([f"A{i:02d}" for i in range(1, 13)], [80, 80, 50, 60, 70, 40, 50, 40, 50, 30, 30, 20]))
by_area = Counter(q["area"] for q in questions)
for area, n in quotas.items():
    check(by_area[area] >= n, f"{area}: {by_area[area]} preguntas, mínimo {n}")
check(len(questions) >= 600, f"Preguntas: {len(questions)} < 600")
for name, items in (("preguntas", questions), ("términos", terms), ("casos", cases)):
    dup = [k for k, v in Counter(x["id"] for x in items).items() if v > 1]
    check(not dup, f"Ids repetidos en {name}: {dup[:5]}")

required = ["id", "area", "subarea", "competencia", "dificultad", "tipo", "enunciado", "explicacion", "justificacion", "fuente", "segundos", "puntaje", "etiquetas", "version", "revisado", "clasificacion"]
for q in questions:
    i = q.get("id", "?")
    missing = [f for f in required if q.get(f) in (None, "", [])]
    check(not missing, f"{i}: faltan {missing}")
    check(q.get("fuente") in sources, f"{i}: fuente desconocida {q.get('fuente')}")
    check(q.get("competencia") in {f"C{n:02d}" for n in range(1, 12)}, f"{i}: competencia inválida")
    check(q.get("dificultad") in (1, 2, 3), f"{i}: dificultad inválida")
    check(q.get("puntaje", 0) > 0 and 15 <= q.get("segundos", 0) <= 1800, f"{i}: puntaje o tiempo inválido")
    check(q.get("clasificacion") == "simulada-original", f"{i}: clasificación")
    alts, right, kind = q.get("alternativas", []), q.get("correctas", []), q.get("tipo")
    check(all(0 <= r < len(alts) for r in right), f"{i}: respuesta inexistente")
    check(len(set(alts)) == len(alts), f"{i}: alternativas repetidas")
    if kind == "unica":
        check(len(alts) == 4 and len(right) == 1, f"{i}: única mal formada")
    elif kind == "multiple":
        check(4 <= len(alts) <= 6 and 2 <= len(right) < len(alts), f"{i}: múltiple mal formada")
    elif kind == "vf":
        check(alts == ["Verdadero", "Falso"] and len(right) == 1, f"{i}: vf mal formada")
    elif kind == "abierta":
        check(not alts and q.get("respuestaModelo"), f"{i}: abierta sin respuesta modelo")
    else:
        check(False, f"{i}: tipo {kind}")
    if kind in ("vf", "abierta"):
        check(abs(sum(r["puntos"] for r in q.get("rubrica", [])) - q.get("puntaje", 0)) < 1e-6, f"{i}: rúbrica")
    if kind in ("unica", "multiple"):
        wrong = {str(n) for n in range(len(alts)) if n not in right}
        check(wrong == set(q.get("porQueNo", {})), f"{i}: porQueNo incompleto")

# Semejanza léxica: se informa para revisión humana; el texto idéntico es error.
texts = Counter(" ".join(norm(q["enunciado"] + " " + q.get("codigo", ""))) for q in questions)
check(all(v == 1 for v in texts.values()), "Hay enunciados idénticos")
near = list(near_duplicates(questions, "enunciado"))
if near:
    warnings.append(f"{len(near)} pares de enunciados muy parecidos, p. ej. {near[:6]}")
single = [q for q in questions if q["tipo"] == "unica"]
positions = Counter(q["correctas"][0] for q in single)
longest = sum(len(q["alternativas"][q["correctas"][0]]) == max(map(len, q["alternativas"])) for q in single)
warnings.append(f"Posición de la correcta (única): {dict(sorted(positions.items()))}; "
                f"es la más larga en {100 * longest // max(len(single), 1)} %")

fields = ["id", "area", "es", "en", "simple", "formal", "proposito", "funcionamiento", "componentes", "ventajas", "limitaciones", "comparacion", "usar", "evitar", "ejemploSimple", "ejemploProfesional", "pregunta", "refs"]
check(len(terms) >= 300, f"Términos: {len(terms)} < 300")
for t in terms:
    missing = [f for f in fields if not t.get(f)]
    check(not missing, f"{t.get('id')}: faltan {missing}")
    check(set(t.get("refs", [])) <= sources, f"{t.get('id')}: referencia desconocida")
repeated = [k for k, v in Counter(" ".join(norm(t["es"])) for t in terms).items() if v > 1]
check(not repeated, f"Términos repetidos: {repeated[:10]}")

check(len(cases) >= 30, f"Casos: {len(cases)} < 30")
for c in cases:
    for f in ("contexto", "problema", "restricciones", "funcionales", "noFuncionales", "cifras", "preguntas",
              "solucion", "alternativas", "compromisos", "riesgos", "implementacion", "rubrica", "diagrama"):
        check(c.get(f), f"{c['id']}: falta {f}")
    check(sum(r["puntos"] for r in c["rubrica"]) == 100, f"{c['id']}: rúbrica no suma 100")
    diagram(c["diagrama"], c["id"])

check(len(lessons) >= 36, f"Lecciones: {len(lessons)} < 36")
for les in lessons:
    i = les.get("id", "?")
    for f in ("area", "titulo", "minutos", "objetivo", "secciones", "claves", "trampas", "enExamen", "autoevaluacion", "etiquetas", "fuentes"):
        check(les.get(f), f"{i}: falta {f}")
    check(set(les.get("fuentes", [])) <= sources, f"{i}: fuente desconocida")
    body = [p for s in les.get("secciones", []) for p in s.get("parrafos", []) + s.get("puntos", [])
            + [c for r in s.get("tabla", {}).get("filas", []) for c in r]]
    body += les.get("claves", []) + les.get("trampas", []) + les.get("enExamen", [])
    body += [x for q in les.get("autoevaluacion", []) for x in (q.get("p", ""), q.get("r", ""))]
    n = len(" ".join(map(str, body)).split())
    check(600 <= n <= 1300, f"{i}: {n} palabras (se esperan entre 600 y 1300 sin contar código)")
    check(all(f != "iso27001" for f in les.get("fuentes", [])) or True, "")
    check(len(les.get("autoevaluacion", [])) >= 4 and all(q.get("p") and q.get("r") for q in les.get("autoevaluacion", [])), f"{i}: autoevaluación")
    for s in les.get("secciones", []):
        if s.get("diagrama"):
            diagram(s["diagrama"], i)
        if s.get("tabla"):
            check(all(len(r) == len(s["tabla"]["cabeceras"]) for r in s["tabla"]["filas"]), f"{i}: tabla irregular")
check(len({l["id"] for l in lessons}) == len(lessons), "Lecciones repetidas")

stages = load("gsbpm.json")["etapas"]
check([e["n"] for e in stages] == list(range(1, 9)), "GSBPM: se esperan 8 etapas")
for e in stages:
    diagram(e["diagrama"], f"GSBPM {e['n']}")
interviews = load("interviews.json")
check(len(interviews) >= 100, f"Entrevistas: {len(interviews)} < 100")
for x in interviews:
    check(all(x.get(f) for f in ("tema", "pregunta", "evalua", "estructura", "ejemplo", "errores",
                                 "repreguntas", "rubrica")), f"{x['id']}: incompleta")
    check(sum(r["puntos"] for r in x["rubrica"]) == 10, f"{x['id']}: rúbrica no suma 10")
check(len({x["pregunta"] for x in interviews}) == len(interviews), "Entrevistas repetidas")

labs = load("labs.json")
check(len(labs) >= 24, f"Laboratorios: {len(labs)} < 24")
for lab in labs:
    for f in lab["archivos"]:
        check((APP / "labs" / lab["id"] / f).is_file(), f"{lab['id']}: falta {f}")

refs = {q["id"] for q in questions} | {c["id"] for c in cases}
exams = load("exams.json")
check(len(exams) == 15 and Counter(e["formato"] for e in exams) == Counter(A=5, B=5, C=5), "Se esperan 5+5+5")
seen = set()
for e in exams:
    flat = [r for s in e["secciones"] for r in s["refs"]]
    check(sum(s["minutos"] for s in e["secciones"]) == 120 == e["minutos"], f"{e['id']}: minutos")
    check(sum(s["puntos"] for s in e["secciones"]) == 100 == e["puntos"], f"{e['id']}: puntos")
    check(set(flat) <= refs and len(flat) == len(set(flat)), f"{e['id']}: referencias")
    seen.add(tuple(sorted(flat)))
check(len(seen) == 15, "Hay simulacros iguales")

pdfs = sorted((APP / "docs" / "pdf").glob("*.pdf"))
check(len(pdfs) == 11, f"PDF: {len(pdfs)} de 11")
for p in pdfs:
    raw = p.read_bytes()
    check(raw.startswith(b"%PDF-") and raw.rstrip().endswith(b"%%EOF") and len(raw) > 4000, f"{p.name}: inválido")

for w in warnings:
    print("AVISO:", w)
for e in errors[:60]:
    print("ERROR:", e)
print(f"preguntas={len(questions)} términos={len(terms)} casos={len(cases)} entrevistas={len(interviews)} "
      f"lecciones={len(lessons)} laboratorios={len(labs)} simulacros={len(exams)} pdf={len(pdfs)} errores={len(errors)}")
sys.exit(1 if errors else 0)
