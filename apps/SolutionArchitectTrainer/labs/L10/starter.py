"""L10 - SOAP: construir, leer y responder Fault."""
import xml.etree.ElementTree as ET


SOAP = "http://schemas.xmlsoap.org/soap/envelope/"
NS = "urn:ejemplo:encuestas"


def _sobre(hijo):
    env = ET.Element(f"{{{SOAP}}}Envelope")
    ET.SubElement(env, f"{{{SOAP}}}Body").append(hijo)
    return ET.tostring(env, encoding="unicode")


def solicitud(folio):
    """Sobre con Body/{NS}ConsultarEstado/{NS}folio."""
    # TODO: Arma Envelope/Body/ConsultarEstado/folio.
    raise NotImplementedError("solicitud")


def _fault(mensaje):
    f = ET.Element(f"{{{SOAP}}}Fault")
    ET.SubElement(f, "faultcode").text = "soap:Client"
    ET.SubElement(f, "faultstring").text = mensaje
    return _sobre(f)


def atender(xml, estados):
    """Responde {NS}ConsultarEstadoResponse/{NS}estado, o un Fault Client."""
    # TODO: Valida, parsea y responde o devuelve Fault.
    raise NotImplementedError("atender")
