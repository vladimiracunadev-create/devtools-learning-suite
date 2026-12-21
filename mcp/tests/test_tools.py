from mcp.config import get_app_path, get_skill_path, sanitize_doc_name


def test_sanitize_doc_name_success():
    """Prueba que documentos en la whitelist sean resueltos correctamente"""
    path = sanitize_doc_name("README.md")
    assert path is not None
    assert path.name == "README.md"
    assert path.exists()

def test_sanitize_doc_name_rejection():
    """Prueba rigurosa de Path Traversal. No debe permitir salir del repo ni leer secretos"""
    # Intentos de leer wp-config, .env, o salir del root
    assert sanitize_doc_name("../../../Windows/System32/cmd.exe") is None
    assert sanitize_doc_name(".env") is None
    assert sanitize_doc_name(".git/config") is None
    assert sanitize_doc_name("index.php") is None # Not in whitelist

def test_get_app_path_validation():
    """Valida que get_app_path prevenga inyecciones en el nombre de la app"""
    assert get_app_path("Conversor") is not None
    assert get_app_path("ValidApp-123") is None # Doesn't exist, but valid format
    assert get_app_path("../../../") is None # Invalid format
    assert get_app_path("App Name With Spaces") is None # Invalid format

def test_get_skill_path_validation():
    """Valida los nombres de playbooks/skills"""
    assert get_skill_path("integrar-microsistema") is not None
    assert get_skill_path("sudo rm -rf") is None


def test_trainer_tools_do_not_leak_answers():
    """Las herramientas del entrenador no deben entregar respuestas ni soluciones."""
    from mcp.tools import trainer_tools as t

    output = t.sat_temario() + t.sat_caso("CASO-01") + t.sat_esquema_evaluaciones() + t.sat_buscar_concepto("API")
    for key in ('"correctas"', '"solucion"', '"rubrica"', '"respuestaModelo"', '"refs": null'):
        assert key not in output
    assert t.sat_caso("../x").startswith("Error")
