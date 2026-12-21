"""L13 - Docker Compose seguro y reproducible."""
import json


def configuracion():
    """Diccionario compose con servicios api y db."""
    # TODO: Devuelve el dict compose (services, volumes, secrets).
    raise NotImplementedError("configuracion")


def validar(cfg):
    """Códigos de hallazgo: latest, secreto, puerto-db, salud, root."""
    # TODO: Devuelve la lista ordenada de códigos de hallazgo.
    raise NotImplementedError("validar")


if __name__ == "__main__":
    print(json.dumps(configuracion(), indent=2))
