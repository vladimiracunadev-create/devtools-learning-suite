"""L24 - Planificación de capacidad."""
import math  # noqa: F401 (lo usarás en los TODO)


def concurrencia(rps, segundos):
    """Solicitudes simultáneas promedio (Little)."""
    # TODO: Ley de Little.
    raise NotImplementedError("concurrencia")


def replicas(rps_pico, rps_por_replica, utilizacion=0.7, reserva=1):
    """ceil(pico / (capacidad * utilizacion)) + reserva."""
    # TODO: Redondeo hacia arriba más reserva.
    raise NotImplementedError("replicas")


def almacenamiento_gb(registros_dia, bytes_registro, dias, copias=1, sobrecarga=0.3):
    """GB decimales incluyendo índices (sobrecarga) y copias totales."""
    # TODO: Incluye sobrecarga y copias.
    raise NotImplementedError("almacenamiento_gb")


def cuello(capacidades, demanda):
    """(componente, utilizacion) del más exigido; capacidades: nombre -> rps."""
    # TODO: Componente de menor capacidad.
    raise NotImplementedError("cuello")
