"""L16 - Observabilidad: logs, percentiles y presupuesto de error."""
import json
import math


def percentil(valores, p):
    """Nearest rank: elemento en la posición ceil(p/100*n), base 1."""
    orden = sorted(valores)
    return orden[max(math.ceil(p / 100 * len(orden)), 1) - 1]


def _leer(lineas):
    eventos, corruptas = [], 0
    for linea in lineas:
        try:
            eventos.append(json.loads(linea))
        except ValueError:
            corruptas += 1
    return eventos, corruptas


def indicadores(lineas, slo=0.99):
    """{"total","corruptas","disponibilidad","p95","presupuesto_consumido"}.

    presupuesto_consumido = fallos / (total * (1 - slo)).
    """
    eventos, corruptas = _leer(lineas)
    total = len(eventos)
    fallos = sum(e["status"] >= 500 for e in eventos)
    return {"total": total, "corruptas": corruptas, "disponibilidad": (total - fallos) / total,
            "p95": percentil([e["ms"] for e in eventos], 95),
            "presupuesto_consumido": round(fallos / (total * (1 - slo)), 4)}


def traza(lineas, corr):
    """Servicios que atendieron el correlation id, ordenados por ts."""
    eventos, _ = _leer(lineas)
    return [e["servicio"] for e in sorted(eventos, key=lambda e: e["ts"]) if e["corr"] == corr]
