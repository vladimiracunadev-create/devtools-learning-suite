"""Compone de forma determinista 15 simulacros de 120 minutos a partir del banco."""
import random
from collections import Counter

from common import dump, group

questions = sorted(group("questions"), key=lambda q: q["id"])
cases = {c["id"]: c for c in group("cases")}
rng = random.Random(144441)
used = Counter()
CLOSED = ("unica", "multiple", "vf")


def take(n, test, chosen):
    """Elige n preguntas, priorizando las menos usadas y repartiendo entre áreas."""
    pool = [q for q in questions if test(q) and q["id"] not in chosen]
    if len(pool) < n:
        raise SystemExit(f"Banco insuficiente: se pidieron {n}, hay {len(pool)}")
    rng.shuffle(pool)
    areas = Counter()
    out = []
    while len(out) < n:
        best = min(pool, key=lambda q: (used[q["id"]], areas[q["area"]]))
        pool.remove(best)
        areas[best["area"]] += 1
        used[best["id"]] += 1
        chosen.add(best["id"])
        out.append(best["id"])
    return out


def section(name, minutes, points, refs):
    return {"nombre": name, "minutos": minutes, "puntos": points, "refs": refs}


def mixed(n, areas, chosen, closed, opened):
    return (take(closed, lambda q: q["area"] in areas and q["tipo"] in CLOSED, chosen)
            + take(opened, lambda q: q["area"] in areas and q["tipo"] == "abierta", chosen))


exams = []
for i, case in enumerate(["CASO-01", "CASO-03", "CASO-10", "CASO-08", "CASO-30"], 1):
    c = set()
    exams.append(("A", i, f"Mixta {i}: {cases[case]['titulo']}", [
        section("Conocimientos técnicos", 25, 20, take(20, lambda q: q["tipo"] in CLOSED, c)),
        section("Diseño de arquitectura", 35, 30, [case]),
        section("Datos e interoperabilidad", 20, 20, mixed(i, {"A04", "A05"}, c, 10, 2)),
        section("Infraestructura y DevOps", 20, 15, mixed(i, {"A06", "A07", "A08"}, c, 10, 1)),
        section("Seguridad y continuidad", 20, 15, mixed(i, {"A09", "A10", "A11"}, c, 10, 1)),
    ]))

for i in range(1, 6):
    c = set()
    exams.append(("B", i, f"Teórica {i}", [
        section("Selección", 45, 40, take(28, lambda q: q["tipo"] in ("unica", "multiple"), c)),
        section("Conceptuales", 20, 15, take(8, lambda q: q["tipo"] == "vf", c)),
        section("Interpretación de diagramas y configuraciones", 20, 15,
                take(10, lambda q: q["tipo"] in CLOSED and (q.get("codigo") or q["area"] == "A03"), c)),
        section("Situacionales", 20, 15, take(10, lambda q: q["tipo"] == "unica" and q["dificultad"] == 3, c)),
        section("Comparación de alternativas", 15, 15, take(3, lambda q: q["tipo"] == "abierta", c)),
    ]))

pairs = [("CASO-02", "CASO-19"), ("CASO-04", "CASO-16"), ("CASO-06", "CASO-18"),
         ("CASO-09", "CASO-13"), ("CASO-15", "CASO-17")]
for i, (a, b) in enumerate(pairs, 1):
    exams.append(("C", i, f"Práctica {i}", [
        section(cases[a]["titulo"], 60, 50, [a]),
        section(cases[b]["titulo"], 60, 50, [b]),
    ]))

dump("exams.json", [{"id": f"SIM-{f}{i}", "formato": f, "titulo": t, "minutos": 120, "puntos": 100,
                     "secciones": s} for f, i, t, s in exams])
print(f"{len(exams)} simulacros; preguntas distintas usadas: {len(used)}; máximo de usos: {max(used.values())}")
