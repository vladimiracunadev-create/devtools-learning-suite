"""L15 - Pipeline CI/CD con puertas de calidad."""
import json
from graphlib import CycleError, TopologicalSorter  # noqa: F401 (lo usarás en los TODO)


def pipeline():
    """Workflow con jobs test, scan, build y deploy (entorno production)."""
    # TODO: Devuelve el workflow como dict.
    raise NotImplementedError("pipeline")


def orden(wf):
    """Jobs en orden topológico; ValueError si hay ciclo o dependencia inexistente."""
    # TODO: Orden topológico con graphlib.
    raise NotImplementedError("orden")


def validar(wf):
    """Códigos: pruebas, aprobacion, fijar, secreto."""
    # TODO: Lista ordenada de códigos.
    raise NotImplementedError("validar")


if __name__ == "__main__":
    print(json.dumps(pipeline(), indent=2))
