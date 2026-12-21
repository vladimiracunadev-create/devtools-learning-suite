"""L16 - Observabilidad: logs, percentiles y presupuesto de error."""
import json
import math  # noqa: F401 (lo usarás en los TODO)


def percentil(valores, p):
    """Nearest rank: elemento en la posición ceil(p/100*n), base 1."""
    # TODO: Nearest rank.
    raise NotImplementedError("percentil")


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
    # TODO: Calcula las cinco métricas.
    raise NotImplementedError("indicadores")


def traza(lineas, corr):
    """Servicios que atendieron el correlation id, ordenados por ts."""
    # TODO: Filtra por corr y ordena por ts.
    raise NotImplementedError("traza")
