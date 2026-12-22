"""Genera los diez documentos PDF desde los contenidos versionados."""
from common import APP, group, load
from pdf import Document

OUT = APP / "docs" / "pdf"
NOTE = ("Material de entrenamiento original (versión 0.2.0, revisado 2026-12-21). No es un examen oficial "
        "ni está afiliado al Instituto Nacional de Estadísticas de Chile.")
profile = load("profile.json")
AREAS = profile["areas"]
sources = {s["id"]: s for s in load("sources.json")}
questions, terms, cases = group("questions"), group("glossary"), group("cases")
by_id = {x["id"]: x for x in questions + cases}
exams, gsbpm, check = load("exams.json"), load("gsbpm.json"), load("verificacion.json")
LETTERS = "ABCDEF"


def confirmed():
    return [f"{c['dato']} [{c['fuente']}]" for c in check["confirmado"]]


def ipnos():
    return [f"{i['tema']}: {i['recomendacion']}" + (f" (págs. {i['paginas']})" if i.get("paginas") else "")
            for i in check["ipnos"]]


def laws():
    return [f"{n['norma']}: {n['materia']} {n['vigencia']}" for n in check["normativa"]]


def bibliography(doc, ids=None):
    doc.heading("Referencias")
    for s in sources.values():
        if ids is None or s["id"] in ids:
            doc.p(f"[{s['id']}] {s['titulo']}. {s['url']} ({s.get('estado', 'sin revisar')}, {s.get('revisado', '')})", 8)


def save(doc, name):
    print(f"{name}.pdf: {doc.save(OUT / (name + '.pdf'))} páginas")


def statement(doc, q, label):
    doc.space(90)
    doc.p(f"{label} {q['enunciado']}", 10, "F2", after=2)
    if q.get("codigo"):
        doc.code(q["codigo"])
    for i, alt in enumerate(q.get("alternativas") or []):
        doc.p(f"{LETTERS[i]}) {alt}", 9, indent=14, after=0)
    if q["tipo"] == "vf":
        doc.p("Justificación: ________________________________________________", 9, indent=14)
    doc.y -= 8


def answer(doc, q, label):
    doc.space(60)
    if q["tipo"] == "abierta":
        doc.p(f"{label} Respuesta modelo", 10, "F2", after=1)
        doc.p(q["respuestaModelo"], 9)
    else:
        doc.p(f"{label} " + ", ".join(LETTERS[i] for i in q["correctas"]) + ". "
              + " / ".join(q["alternativas"][i] for i in q["correctas"]), 10, "F2", after=1)
    doc.p(q["explicacion"], 9, after=1)
    doc.p(f"Justificación: {q['justificacion']}", 9, after=1)
    for i, why in (q.get("porQueNo") or {}).items():
        doc.p(f"{LETTERS[int(i)]} no: {why}", 8, indent=14, after=0)
    for r in q.get("rubrica") or []:
        doc.p(f"Rúbrica ({r['puntos']}): {r['criterio']}", 8, indent=14, after=0)
    doc.p(f"Fuente de referencia: [{q['fuente']}]", 8, after=8)


def case_statement(doc, c):
    doc.p(c["contexto"])
    doc.field("Problema", c["problema"])
    for title, key in (("Restricciones", "restricciones"), ("Requisitos funcionales", "funcionales"),
                       ("Requisitos no funcionales", "noFuncionales"), ("Información cuantitativa", "cifras"),
                       ("Preguntas", "preguntas")):
        doc.field(title, c[key])


def case_solution(doc, c):
    doc.p("Diagrama de referencia", 10, "F2")
    doc.diagram(c["diagrama"])
    for title, key in (("Solución de referencia", "solucion"), ("Alternativas válidas", "alternativas"),
                       ("Compromisos tecnológicos", "compromisos"), ("Riesgos", "riesgos"),
                       ("Estrategia de implementación", "implementacion")):
        doc.field(title, c[key])
    doc.field("Rúbrica (100 puntos)", [f"{r['criterio']} ({r['puntos']}): {r['evidencia']}" for r in c["rubrica"]])


def matrix(doc):
    doc.heading("Matriz de competencias (30 puntos)")
    for c in profile["competencias"]:
        doc.p(f"{c['id']}. {c['nombre']}: {c['puntos']} puntos, nivel {c['nivel'].lower()}.", 10, after=2)
    doc.p(profile["advertencia"], 9, "F2")


def syllabus():
    d = Document(f"Temario · Convocatoria INE {profile['convocatoria']}", NOTE)
    d.heading("Antecedentes de referencia")
    d.bullets([f"Institución: {profile['institucion']}", f"Cargo: {profile['cargo']}", f"Modalidad: {profile['modalidad']}",
               f"Duración informada por quien estudia: {profile['duracionMinutos']} minutos", f"Vacantes publicadas: {profile['vacantes']}"])
    matrix(d)
    d.heading("Temas complementarios de estudio")
    for area, name in AREAS.items():
        d.heading(name, 2)
        d.p("; ".join(sorted(t["es"] for t in terms if t["area"] == area)), 9)
    d.heading("Verificación de la información")
    d.field("Confirmado en fuente", confirmed())
    d.field("No verificado", check.get("noVerificado"))
    d.field("Normativa chilena", laws())
    bibliography(d, {"convocatoria", "empleospublicos", "ine", "ine-organigrama", "ine-secreto", "ipnos", "ine-gsbpm"})
    save(d, "TEMARIO-CONVOCATORIA-INE-144441")


def guide():
    d = Document("Guía del Arquitecto(a) de Soluciones TI", NOTE)
    matrix(d)
    for area, name in AREAS.items():
        d.heading(name)
        own = [t for t in terms if t["area"] == area]
        for t in own[:12]:
            d.heading(t["es"] + (f" ({t['sigla']})" if t.get("sigla") else ""), 2)
            d.p(t["formal"])
            d.p(f"Cuándo usarlo: {t['usar']} Cuándo evitarlo: {t['evitar']}", 9)
            d.p(f"Ejemplo profesional: {t['ejemploProfesional']}", 9)
    d.heading("Informe IPNOS: ideas para la modernización (resumen propio)")
    d.bullets(ipnos())
    bibliography(d)
    save(d, "GUIA-ARQUITECTO-SOLUCIONES-TI")


def glossary():
    d = Document("Glosario de Arquitectura TI", f"{len(terms)} términos. {NOTE}")
    for area, name in AREAS.items():
        d.heading(name)
        for t in sorted((t for t in terms if t["area"] == area), key=lambda t: t["es"].lower()):
            sigla = f" ({t['sigla']})" if t.get("sigla") else ""
            d.space(70)
            d.p(f"{t['es']}{sigla} · {t['en']}", 10, "F2", after=1)
            d.p(t["simple"], 9, after=1)
            for label, key in (("Definición", "formal"), ("Propósito", "proposito"), ("Funcionamiento", "funcionamiento"),
                               ("Comparación", "comparacion"), ("Usar", "usar"), ("Evitar", "evitar"),
                               ("Ejemplo sencillo", "ejemploSimple"), ("Ejemplo profesional", "ejemploProfesional"),
                               ("Pregunta frecuente", "pregunta")):
                d.p(f"{label}: {t[key]}", 8, after=0)
            for label, key in (("Componentes", "componentes"), ("Ventajas", "ventajas"), ("Limitaciones", "limitaciones")):
                d.p(f"{label}: {'; '.join(t[key])}", 8, after=0)
            f = t.get("formula")
            if f and f.get("expresion"):
                d.code(f"{f['expresion']}\n{f['variables']} {f['unidades']}\nEjemplo: {f['ejemplo']}")
            d.p("Referencias: " + ", ".join(t["refs"]), 8, after=8)
    bibliography(d)
    save(d, "GLOSARIO-ARQUITECTURA-TI")


def model():
    d = Document("Modelo GSBPM y arquitectura de soluciones", NOTE)
    d.heading("Alcance")
    d.p(gsbpm["nota"])
    for e in gsbpm["etapas"]:
        d.heading(f"{e['n']}. {e['nombre']}")
        d.p(e["objetivo"])
        d.diagram(e["diagrama"])
        for title, key in (("Actividades", "actividades"), ("Entradas", "entradas"), ("Salidas", "salidas"),
                           ("Actores", "actores"), ("Software", "software"), ("Datos", "datos"),
                           ("Integraciones", "integraciones"), ("Riesgos", "riesgos"), ("Calidad", "calidad"),
                           ("Seguridad", "seguridad"), ("Indicadores", "indicadores"), ("Automatización", "automatizacion"),
                           ("Relación con la arquitectura", "arquitectura"), ("Preguntas", "preguntas"), ("Caso práctico", "caso")):
            d.field(title, e[key])
    bibliography(d, {"ine-gsbpm", "unece-gsbpm", "sdmx", "ddi"})
    save(d, "MODELO-GSBPM")


def bank():
    d = Document("Banco de preguntas", f"{len(questions)} preguntas simuladas originales con solución. {NOTE}")
    for area, name in AREAS.items():
        d.heading(name)
        for q in (q for q in questions if q["area"] == area):
            statement(d, q, f"{q['id']}.")
            answer(d, q, "Solución:")
    bibliography(d)
    save(d, "BANCO-PREGUNTAS")


def simulations():
    tests = Document("Simulaciones de 120 minutos", f"15 pruebas sin respuestas. {NOTE}")
    keys = Document("Solucionario de simulaciones", f"Respuestas y rúbricas. Abrir solo después de rendir. {NOTE}")
    for e in exams:
        for d in (tests, keys):
            d.heading(f"{e['id']} · {e['titulo']}")
        tests.p("Tiempo: 120 minutos. Puntaje: 100. Formato propuesto de entrenamiento, no oficial.")
        number = 0
        for s in e["secciones"]:
            title = f"{s['nombre']} ({s['minutos']} min, {s['puntos']} puntos)"
            tests.heading(title, 2)
            keys.heading(title, 2)
            for ref in s["refs"]:
                number += 1
                item = by_id[ref]
                if ref.startswith("CASO"):
                    tests.p(f"{number}. {item['titulo']}", 10, "F2")
                    case_statement(tests, item)
                    keys.p(f"{number}. {item['titulo']}", 10, "F2")
                    case_solution(keys, item)
                else:
                    statement(tests, item, f"{number}.")
                    answer(keys, item, f"{number}.")
    bibliography(keys)
    save(tests, "SIMULACIONES-120-MINUTOS")
    save(keys, "SOLUCIONARIO-SIMULACIONES")


def case_book():
    d = Document("Casos prácticos institucionales", f"{len(cases)} escenarios hipotéticos. {NOTE}")
    for c in cases:
        d.heading(f"{c['id']} · {c['titulo']}")
        case_statement(d, c)
        case_solution(d, c)
    save(d, "CASOS-PRACTICOS")


def diagrams():
    d = Document("Guía de diagramas de arquitectura", NOTE)
    d.heading("Qué notación usar")
    d.bullets([
        "C4: contexto, contenedores, componentes y código; comunica software a distintas audiencias.",
        "UML: clases, secuencia, componentes y despliegue; detalle de diseño y comportamiento.",
        "BPMN: procesos de negocio con eventos, tareas, compuertas, pools y flujos de mensaje.",
        "ArchiMate: relaciona negocio, aplicación y tecnología para arquitectura empresarial.",
        "4+1: vistas lógica, de desarrollo, de procesos y física, validadas con escenarios.",
        "ER y flujo de datos: estructura de la información y su recorrido."])
    d.heading("Ejercicios con solución")
    for x in load("diagram_exercises.json"):
        d.heading(f"{x['id']} · {x['titulo']}", 2)
        d.p(f"{x['notacion']} · {x['modalidad']}. {x['consigna']}")
        if x.get("texto"):
            d.code(x["texto"])
        if x.get("diagrama"):
            d.diagram(x["diagrama"])
        if x.get("solucionTexto"):
            d.p("Solución", 10, "F2")
            d.code(x["solucionTexto"])
        d.field("Criterios", x["criterios"])
    d.heading("Diagramas de referencia de casos")
    for c in cases[:8]:
        d.heading(c["titulo"], 2)
        d.diagram(c["diagrama"])
    bibliography(d, {"c4", "uml", "bpmn", "archimate"})
    save(d, "GUIA-DIAGRAMAS-ARQUITECTURA")


def lesson_book():
    lessons = group("lessons")
    d = Document("Lecciones de estudio", f"{len(lessons)} lecciones con ideas clave, trampas y autoevaluación. {NOTE}")
    names = {"M00": "Método para rendir la prueba", **AREAS}
    for area, name in names.items():
        own = [x for x in lessons if x["area"] == area]
        if not own:
            continue
        d.heading(name)
        for les in own:
            d.heading(les["titulo"], 2)
            d.p(f"{les['minutos']} min. {les['objetivo']}", 9, "F2")
            for s in les["secciones"]:
                d.p(s["titulo"], 10, "F2", after=1)
                for text in s.get("parrafos", []):
                    d.p(text)
                d.bullets(s.get("puntos"))
                if s.get("tabla"):
                    t = s["tabla"]
                    d.code("\n".join(" | ".join(r) for r in [t["cabeceras"], *t["filas"]]))
                if s.get("codigo"):
                    d.code(s["codigo"])
                if s.get("diagrama"):
                    d.diagram(s["diagrama"])
            d.field("Ideas clave", les["claves"])
            d.field("Trampas frecuentes", les["trampas"])
            d.field("Cómo se pregunta", les["enExamen"])
            d.field("Autoevaluación", [f"{q['p']} -> {q['r']}" for q in les["autoevaluacion"]])
    bibliography(d)
    save(d, "LECCIONES-DE-ESTUDIO")


def summary():
    d = Document("Resumen de estudio intensivo", NOTE)
    matrix(d)
    d.heading("Rutas según el tiempo disponible")
    d.bullets([
        "2 horas: diagnóstico corto, cuatro competencias de mayor brecha y repaso de errores.",
        "4 horas: lo anterior más un caso resuelto con rúbrica.",
        "8 horas o 1 día: diagnóstico, prioridades, dos casos y un simulacro de 120 minutos.",
        "3 días: día 1 arquitectura y modelamiento; día 2 integración y datos; día 3 plataforma, seguridad y simulacro.",
        "7 días: un bloque por día y simulacros los días 4 y 7.",
        "14 días: dos vueltas por las competencias, laboratorios y cuatro simulacros.",
        "30 días: cobertura completa, casos semanales, seis simulacros y entrevistas."])
    d.heading("Conceptos clave por área")
    for area, name in AREAS.items():
        d.heading(name, 2)
        for t in [t for t in terms if t["area"] == area][:8]:
            d.p(f"{t['es']}: {t['simple']}", 9, after=2)
    d.heading("Fórmulas")
    for t in terms:
        f = t.get("formula")
        if f and f.get("expresion"):
            d.p(t["es"], 9, "F2", after=0)
            d.code(f"{f['expresion']}\n{f['variables']} {f['unidades']}\nEjemplo: {f['ejemplo']}")
    save(d, "RESUMEN-ESTUDIO-INTENSIVO")


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for build in (syllabus, lesson_book, guide, glossary, model, bank, simulations, case_book, diagrams, summary):
        build()
