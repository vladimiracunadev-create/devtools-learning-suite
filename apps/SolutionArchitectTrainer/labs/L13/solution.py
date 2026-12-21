"""L13 - Docker Compose seguro y reproducible."""
import json


def configuracion():
    """Diccionario compose con servicios api y db."""
    return {"services": {
    "api": {"image": "ejemplo/api:1.4.2", "ports": ["127.0.0.1:8080:8080"],
            "depends_on": {"db": {"condition": "service_healthy"}}, "user": "10001", "read_only": True,
            "environment": {"DB_PASSWORD_FILE": "/run/secrets/db_password"}, "secrets": ["db_password"]},
    "db": {"image": "postgres:16.4", "volumes": ["datos:/var/lib/postgresql/data"], "secrets": ["db_password"],
           "environment": {"POSTGRES_PASSWORD_FILE": "/run/secrets/db_password"},
           "healthcheck": {"test": ["CMD", "pg_isready", "-U", "postgres"], "interval": "10s", "retries": 5}}},
    "volumes": {"datos": {}},
    "secrets": {"db_password": {"file": "./db_password.txt"}}}


def validar(cfg):
    """Códigos de hallazgo: latest, secreto, puerto-db, salud, root."""
    hallazgos = set()
    servicios = cfg.get("services", {})
    for nombre, s in servicios.items():
        imagen = s.get("image", "").rsplit("/", 1)[-1]
        if ":" not in imagen or imagen.endswith(":latest"):
            hallazgos.add("latest")
        for k in s.get("environment", {}):
            if ("PASSWORD" in k or "TOKEN" in k) and not k.endswith("_FILE"):
                hallazgos.add("secreto")
        if nombre == "db":
            if s.get("ports"):
                hallazgos.add("puerto-db")
            if "healthcheck" not in s:
                hallazgos.add("salud")
        if nombre == "api" and str(s.get("user", "0")).split(":")[0] in ("0", "root"):
            hallazgos.add("root")
    return sorted(hallazgos)


if __name__ == "__main__":
    print(json.dumps(configuracion(), indent=2))
