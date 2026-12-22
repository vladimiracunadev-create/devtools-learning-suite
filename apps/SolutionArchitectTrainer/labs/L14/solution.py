"""L14 - Manifiesto Kubernetes con sondas y límites."""
import json


def manifiestos():
    """Objeto List con un Deployment y un Service llamados api."""
    etiquetas = {"app": "api"}
    contenedor = {
        "name": "api", "image": "ejemplo/api:1.4.2", "ports": [{"containerPort": 8080}],
        "readinessProbe": {"httpGet": {"path": "/ready", "port": 8080}},
        "livenessProbe": {"httpGet": {"path": "/health", "port": 8080}},
        "resources": {"requests": {"cpu": "100m", "memory": "128Mi"},
                      "limits": {"cpu": "500m", "memory": "256Mi"}},
        "securityContext": {"runAsNonRoot": True, "allowPrivilegeEscalation": False},
    }
    return {"apiVersion": "v1", "kind": "List", "items": [
        {"apiVersion": "apps/v1", "kind": "Deployment", "metadata": {"name": "api"},
         "spec": {"replicas": 3, "selector": {"matchLabels": etiquetas},
                  "template": {"metadata": {"labels": etiquetas}, "spec": {"containers": [contenedor]}}}},
        {"apiVersion": "v1", "kind": "Service", "metadata": {"name": "api"},
         "spec": {"selector": etiquetas, "ports": [{"port": 80, "targetPort": 8080}]}},
    ]}


def validar(lista):
    """Códigos: replicas, sondas, recursos, root, selector, latest."""
    hallazgos = set()
    por_tipo = {o["kind"]: o for o in lista.get("items", [])}
    spec = por_tipo.get("Deployment", {}).get("spec", {})
    plantilla = spec.get("template", {})
    if spec.get("replicas", 1) < 2:
        hallazgos.add("replicas")
    for c in plantilla.get("spec", {}).get("containers", []):
        if not ("readinessProbe" in c and "livenessProbe" in c):
            hallazgos.add("sondas")
        if not all(c.get("resources", {}).get(k) for k in ("requests", "limits")):
            hallazgos.add("recursos")
        if not c.get("securityContext", {}).get("runAsNonRoot"):
            hallazgos.add("root")
        if ":" not in c.get("image", "") or c["image"].endswith(":latest"):
            hallazgos.add("latest")
    selector = por_tipo.get("Service", {}).get("spec", {}).get("selector", {})
    etiquetas = plantilla.get("metadata", {}).get("labels", {})
    if not selector or not selector.items() <= etiquetas.items():
        hallazgos.add("selector")
    return sorted(hallazgos)


if __name__ == "__main__":
    print(json.dumps(manifiestos(), indent=2))
