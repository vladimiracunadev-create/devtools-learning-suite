from mcp.config import REPO_ROOT, get_skill_path, sanitize_doc_name


def get_resource_readme() -> str:
    return sanitize_doc_name("README.md").read_text(encoding="utf-8")

def get_resource_architecture() -> str:
    return sanitize_doc_name("ARCHITECTURE.md").read_text(encoding="utf-8")

def get_resource_hub() -> str:
    return sanitize_doc_name("HUB.md").read_text(encoding="utf-8")
    
def get_resource_security() -> str:
    return sanitize_doc_name("SECURITY.md").read_text(encoding="utf-8")

def get_resource_catalog() -> str:
    return sanitize_doc_name("SYSTEMS_CATALOG.md").read_text(encoding="utf-8")
    
def get_resource_api() -> str:
    return sanitize_doc_name("API.md").read_text(encoding="utf-8")
    
def get_resource_maintainers() -> str:
    return sanitize_doc_name("MAINTAINERS.md").read_text(encoding="utf-8")

def get_resource_skill_integrar() -> str:
    skill_doc = get_skill_path("integrar-microsistema") / "skill.md"
    return skill_doc.read_text(encoding="utf-8")
    
def get_resource_manifests() -> str:
    """Retorna un texto combinado de todos los manifests validos"""
    apps_dir = REPO_ROOT / "apps"
    output = []
    
    if apps_dir.exists():
        for item in apps_dir.iterdir():
            if item.is_dir():
                manifest_path = item / "app.manifest.yml"
                if manifest_path.exists():
                    output.append(f"--- Manifest: {item.name} ---")
                    output.append(manifest_path.read_text(encoding="utf-8"))
                    output.append("")
    
    if not output:
        return "No manifests found."
    return "\n".join(output)

def get_resource_assessment_catalog() -> str:
    """Catalogo publico del entrenador: perfiles, areas y conteos. Nunca datos del navegador."""
    data_dir = REPO_ROOT / "apps" / "TechnicalAssessmentTrainer" / "data"
    profiles = data_dir / "profiles.json"
    index = data_dir / "questions" / "index.json"
    if not profiles.exists() or not index.exists():
        return "Technical Assessment Trainer no esta disponible."
    return (
        f"--- profiles.json ---\n{profiles.read_text(encoding='utf-8')}\n"
        f"--- index.json ---\n{index.read_text(encoding='utf-8')}"
    )
