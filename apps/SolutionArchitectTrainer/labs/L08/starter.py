"""L08 - Validación de datos por reglas."""

def _entero(v):
    return isinstance(v, int) and not isinstance(v, bool)


def validar(r):
    """Lista de (regla, severidad). Reglas: edad, sexo, horas, coherencia (error) y horas_altas (aviso).

    edad entera 0..120; sexo en {"F","M","NR"}; horas entera 0..168;
    coherencia: menor de 15 años no puede declarar horas > 0; horas_altas: horas > 72.
    """
    # TODO: Aplica todas las reglas y acumula fallas.
    raise NotImplementedError("validar")


def resumen(registros):
    """{"validos": n, "invalidos": n}; inválido es el que tiene algún error."""
    # TODO: Cuenta registros con y sin errores.
    raise NotImplementedError("resumen")
