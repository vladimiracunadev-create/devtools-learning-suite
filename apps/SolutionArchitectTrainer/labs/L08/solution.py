"""L08 - Validación de datos por reglas."""

def _entero(v):
    return isinstance(v, int) and not isinstance(v, bool)


def validar(r):
    """Lista de (regla, severidad). Reglas: edad, sexo, horas, coherencia (error) y horas_altas (aviso).

    edad entera 0..120; sexo en {"F","M","NR"}; horas entera 0..168;
    coherencia: menor de 15 años no puede declarar horas > 0; horas_altas: horas > 72.
    """
    fallas = []
    edad, horas = r.get("edad"), r.get("horas")
    edad_ok = _entero(edad) and 0 <= edad <= 120
    horas_ok = _entero(horas) and 0 <= horas <= 168
    if not edad_ok:
        fallas.append(("edad", "error"))
    if r.get("sexo") not in ("F", "M", "NR"):
        fallas.append(("sexo", "error"))
    if not horas_ok:
        fallas.append(("horas", "error"))
    if edad_ok and horas_ok and edad < 15 and horas > 0:
        fallas.append(("coherencia", "error"))
    if horas_ok and horas > 72:
        fallas.append(("horas_altas", "aviso"))
    return fallas


def resumen(registros):
    """{"validos": n, "invalidos": n}; inválido es el que tiene algún error."""
    invalidos = sum(any(s == "error" for _, s in validar(r)) for r in registros)
    return {"validos": len(registros) - invalidos, "invalidos": invalidos}
