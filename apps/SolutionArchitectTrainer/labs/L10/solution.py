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
    op = ET.Element(f"{{{NS}}}ConsultarEstado")
    ET.SubElement(op, f"{{{NS}}}folio").text = folio
    return _sobre(op)


def _fault(mensaje):
    f = ET.Element(f"{{{SOAP}}}Fault")
    ET.SubElement(f, "faultcode").text = "soap:Client"
    ET.SubElement(f, "faultstring").text = mensaje
    return _sobre(f)


def atender(xml, estados):
    """Responde {NS}ConsultarEstadoResponse/{NS}estado, o un Fault Client."""
    if "<!DOCTYPE" in xml or "<!ENTITY" in xml:
        return _fault("DTD no permitido")
    try:
        raiz = ET.fromstring(xml)
    except ET.ParseError:
        return _fault("XML mal formado")
    folio = raiz.findtext(f"{{{SOAP}}}Body/{{{NS}}}ConsultarEstado/{{{NS}}}folio")
    if folio not in estados:
        return _fault("folio desconocido")
    resp = ET.Element(f"{{{NS}}}ConsultarEstadoResponse")
    ET.SubElement(resp, f"{{{NS}}}estado").text = estados[folio]
    return _sobre(resp)
