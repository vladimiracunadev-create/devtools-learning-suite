"""L24 - Planificación de capacidad."""
import math


def concurrencia(rps, segundos):
    """Solicitudes simultáneas promedio (Little)."""
    return rps * segundos


def replicas(rps_pico, rps_por_replica, utilizacion=0.7, reserva=1):
    """ceil(pico / (capacidad * utilizacion)) + reserva."""
    return math.ceil(rps_pico / (rps_por_replica * utilizacion)) + reserva


def almacenamiento_gb(registros_dia, bytes_registro, dias, copias=1, sobrecarga=0.3):
    """GB decimales incluyendo índices (sobrecarga) y copias totales."""
    return registros_dia * bytes_registro * dias * (1 + sobrecarga) * copias / 1e9


def cuello(capacidades, demanda):
    """(componente, utilizacion) del más exigido; capacidades: nombre -> rps."""
    nombre = min(capacidades, key=capacidades.get)
    return nombre, demanda / capacidades[nombre]
