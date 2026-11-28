"""Telefonnummern-Normalisierung je Suchland (E.164 + wa.me).

Regel: Eine Nummer, die mit einer einzelnen 0 beginnt, ist national –
die 0 (Verkehrsausscheidungsziffer) fällt weg und der Ländercode des
gesuchten Landes kommt davor. "+" oder "00" bleiben international.
"""
from __future__ import annotations

import re
from typing import Any

# ISO -> (Ländervorwahl, Name, nationale Vorwahl-Ziffer oder "")
COUNTRIES: dict[str, tuple[str, str, str]] = {
    # Deutschsprachig
    "DE": ("49", "Deutschland", "0"),
    "AT": ("43", "Österreich", "0"),
    "CH": ("41", "Schweiz", "0"),
    "LI": ("423", "Liechtenstein", ""),
    "LU": ("352", "Luxemburg", ""),
    "BE": ("32", "Belgien", "0"),
    # Englischsprachig
    "US": ("1", "USA", "1"),
    "CA": ("1", "Kanada", "1"),
    "GB": ("44", "Vereinigtes Königreich", "0"),
    "IE": ("353", "Irland", "0"),
    "AU": ("61", "Australien", "0"),
    "NZ": ("64", "Neuseeland", "0"),
    "ZA": ("27", "Südafrika", "0"),
    "SG": ("65", "Singapur", ""),
    "IN": ("91", "Indien", "0"),
    "NG": ("234", "Nigeria", "0"),
    "GH": ("233", "Ghana", "0"),
    "KE": ("254", "Kenia", "0"),
    "JM": ("1", "Jamaika", "1"),
    "MT": ("356", "Malta", ""),
    # Südostasien
    "PH": ("63", "Philippinen", "0"),
    "ID": ("62", "Indonesien", "0"),
}


def normalize(phone: str | None, region: str | None) -> str | None:
    """Gibt E.164 (+491711234567) zurück oder None."""
    if not phone:
        return None
    s = re.sub(r"(\+\d{1,3})\s*\(0\)", r"\1", phone.strip())
    s = re.sub(r"[^\d+]", "", s)
    if not s:
        return None
    if s.startswith("+"):
        return "+" + re.sub(r"\D", "", s)
    if s.startswith("00"):
        return "+" + s[2:]
    info = COUNTRIES.get((region or "").upper())
    if not info:
        return None  # Land unbekannt -> nicht raten
    cc, _, trunk = info
    if trunk and s.startswith(trunk) and not (trunk == "1" and len(s) == 10):
        s = s[len(trunk):]
    elif s.startswith(cc) and len(s) > len(cc) + 7:
        return "+" + s  # Ländercode ohne + bereits enthalten
    return "+" + cc + s


def display(phone: str | None, region: str | None) -> str:
    """Internationale Schreibweise, nationale Gruppierung bleibt erhalten."""
    if not phone:
        return ""
    e164 = normalize(phone, region)
    if not e164:
        return phone
    raw = re.sub(r"\s*\(0\)\s*", " ", phone.strip())
    if raw.startswith("+"):
        return re.sub(r"\s+", " ", raw)
    if raw.startswith("00"):
        return "+" + re.sub(r"\s+", " ", raw[2:])
    info = COUNTRIES.get((region or "").upper())
    if info and e164 != "+" + re.sub(r"\D", "", raw):
        cc, _, trunk = info
        rest = raw
        if trunk and re.sub(r"\D", "", raw).startswith(trunk):
            rest = re.sub(r"^\D*" + trunk, "", raw, count=1)
        rest = re.sub(r"^[\s\-/]+", "", rest)
        return f"+{cc} {rest}"
    return e164


def wa_link(phone: str | None, region: str | None) -> str | None:
    e164 = normalize(phone, region)
    return f"https://wa.me/{e164[1:]}" if e164 else None


def enrich(lead: dict[str, Any], region: str | None) -> dict[str, Any]:
    return {
        **lead,
        "phone_e164": normalize(lead.get("phone"), region),
        "phone_display": display(lead.get("phone"), region) or None,
        "whatsapp_url": wa_link(lead.get("phone"), region),
    }
