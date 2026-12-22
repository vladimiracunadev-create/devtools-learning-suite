"""L15 - Pipeline CI/CD con puertas de calidad."""
import json
from graphlib import CycleError, TopologicalSorter


def pipeline():
    """Workflow con jobs test, scan, build y deploy (entorno production)."""
    paso = [{"uses": "actions/checkout@v4"}]
    return {"name": "ci", "on": ["push"], "permissions": {"contents": "read"}, "jobs": {
        "test": {"runs-on": "ubuntu-24.04", "steps": paso + [{"run": "python3 -m unittest"}]},
        "scan": {"runs-on": "ubuntu-24.04", "steps": paso + [{"run": "./scan.sh"}]},
        "build": {"runs-on": "ubuntu-24.04", "needs": ["test", "scan"], "steps": paso + [{"run": "./build.sh"}]},
        "deploy": {"runs-on": "ubuntu-24.04", "needs": ["build"], "environment": "production",
                   "steps": [{"run": "./deploy.sh", "env": {"TOKEN": "${{ secrets.DEPLOY_TOKEN }}"}}]},
    }}


def orden(wf):
    """Jobs en orden topológico; ValueError si hay ciclo o dependencia inexistente."""
    grafo = {n: j.get("needs", []) for n, j in wf["jobs"].items()}
    if any(d not in grafo for deps in grafo.values() for d in deps):
        raise ValueError("dependencia inexistente")
    try:
        return list(TopologicalSorter(grafo).static_order())
    except CycleError as error:
        raise ValueError("ciclo") from error


def validar(wf):
    """Códigos: pruebas, aprobacion, fijar, secreto."""
    hallazgos = set()
    jobs = wf["jobs"]
    previos, pila = set(), list(jobs.get("deploy", {}).get("needs", []))
    while pila:
        n = pila.pop()
        if n not in previos:
            previos.add(n)
            pila += jobs.get(n, {}).get("needs", [])
    if not {"test", "scan"} <= previos:
        hallazgos.add("pruebas")
    if not jobs.get("deploy", {}).get("environment"):
        hallazgos.add("aprobacion")
    for job in jobs.values():
        for p in job.get("steps", []):
            if "uses" in p and p["uses"].rsplit("@", 1)[-1] in (p["uses"], "main", "master", "latest"):
                hallazgos.add("fijar")
            for k, v in p.get("env", {}).items():
                if ("TOKEN" in k or "PASSWORD" in k) and not str(v).startswith("${{ secrets."):
                    hallazgos.add("secreto")
    return sorted(hallazgos)


if __name__ == "__main__":
    print(json.dumps(pipeline(), indent=2))
