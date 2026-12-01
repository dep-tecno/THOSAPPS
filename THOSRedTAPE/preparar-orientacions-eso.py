"""Extreu propostes per curs dels PDF locals, sense dependències al navegador.

Les orientacions són propostes pedagògiques. Els sabers i les competències
oficials continuen provenint de fitxa-cataleg-eso.js.
"""

from __future__ import annotations

import json
import hashlib
import re
import sys
import unicodedata
from pathlib import Path

from pypdf import PdfReader
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


APP = Path(__file__).parent
BASE = APP.parent
SOURCE = BASE / "Orientacions curriculras per cursos"
OUTPUT = APP / "fitxa-orientacions-eso.js"
FILES = {
    "Orientacions-curriculars_TEC_ESO_per-cursos.pdf": ["Tecnologia i Digitalització"],
    "Orientacions-curriculars_BiG_ESO_per-cursos.pdf": ["Biologia i Geologia"],
    "Orientacions-curriculars_FiQ_ESO_per-cursos.pdf": ["Física i Química"],
    "Orientacions-curriculars_MAT_SEC_per-cursos.pdf": ["Matemàtiques"],
    "Orientacions-curriculars_MUS_ESO_per-cursos.pdf": ["Música"],
    "Orientacions-curriculars_EF_SEC_per-cursos.pdf": ["Educació Física"],
    "Orientacions-curriculars_ESO_llenguees_per-cursos.pdf": [
        "Llengua Catalana i Literatura", "Llengua Castellana i Literatura",
        "Aranès i Literatura a l’Aran",
    ],
    "Orientacions-curriculars_ESO_llenguees-estrangeres_per-cursos.pdf": [
        "Llengua Estrangera", "Segona Llengua Estrangera",
    ],
    "SOC_SEC_Orientacions_curriculars_SOC_per_cursos.pdf": [
        "Ciències Socials: Geografia i Història",
    ],
}
# Correspondència revisada per a Tecnologia; els 27 sabers oficials són amplis
# i una similitud textual sola confon, per exemple, circuits i materials.
TEC_SABERS = {
    "1": [0,0,2,2,5,5,5,5,5,5,5,5,6,6,6,6,6,7,7,8,9,9,9,10,10,11,10,12,13,13,13,13,13,13,13,13,14,17,17,17,18,20,20,21,21,22,22,22,23,23,24,25,25],
    "2": [0,0,2,2,3,3,3,3,3,4,4,4,4,4,4,7,7,7,8,8,8,9,9,9,10,10,11,12,13,13,14,14,14,24,26,15,15,17,17,18,18,21,21,22,22,23,23,23,24,24,25,26,26,26,26,26,26],
    "3": [0,0,2,5,5,5,5,5,5,7,7,8,9,9,9,10,10,11,12,14,14,14,15,16,19,17,18,18,19,19,19,19,19,20,20,21,21,21,22,23,23,23,24,24,25],
}
TEC_TOPICS = {
    "1": [(0, 4, "Procés tecnològic"), (4, 12, "Circuits elèctrics bàsics"),
          (12, 17, "Materials tecnològics"), (17, 19, "Eines manuals i seguretat"),
          (19, 20, "Emprenedoria i perseverança"), (20, 23, "Comunicació tècnica"),
          (23, 28, "Dibuix tècnic i modelatge"), (28, 40, "Algorismes i programació"),
          (40, 50, "Entorn digital i seguretat"), (50, 53, "Tecnologia sostenible")],
    "2": [(0, 4, "Disseny i anàlisi de productes"), (4, 9, "Estructures"),
          (9, 15, "Màquines i mecanismes"), (15, 21, "Prototips i creativitat"),
          (21, 24, "Comunicació tècnica"), (24, 28, "Dibuix i modelatge"),
          (28, 35, "Algorismes i intel·ligència artificial"),
          (35, 39, "Sensors i depuració"), (39, 48, "Entorn digital i seguretat"),
          (48, 57, "Energia i sostenibilitat")],
    "3": [(0, 3, "Planificació de projectes"), (3, 9, "Electricitat i electrònica"),
          (9, 12, "Construcció de prototips"), (12, 15, "Comunicació tècnica"),
          (15, 19, "CAD i documentació"), (19, 26, "Programació i control"),
          (26, 33, "Maquinari i xarxes"), (33, 42, "Entorn virtual i seguretat"),
          (42, 45, "Tecnologia sostenible")],
}
START = re.compile(r"^[•●]\s*(.+)")
YEAR = re.compile(r"\b([1-4])(?:r|n|t)\s*(?:/\s*([1-4])(?:r|n|t))?\s*(?:ESO|curs)\b", re.I)
BLOCK = re.compile(r"^(?:BLOC\s+[\dA-Z][.:]?\s*|(?:HC|MAT|INT|ENE|CAN):\s*|SENTIT\s+)", re.I)
SKIP = re.compile(r"^(?:Orientacions curriculars\.|Proposta (?:a |curs |\d)|Exemples d’activitats|COMPETÈNCIES|Saber al currículum|Proposta d’exemple)", re.I)


def normalized(text: str) -> str:
    text = unicodedata.normalize("NFKD", text.lower())
    return " ".join(re.findall(r"[a-z0-9]+", "".join(c for c in text if not unicodedata.combining(c))))


def catalog() -> list[dict]:
    source = (APP / "fitxa-cataleg-eso.js").read_text(encoding="utf-8")
    return json.JSONDecoder().raw_decode(source[source.index("=") + 1 :].lstrip())[0]


def headings(line: str) -> bool:
    if BLOCK.match(line):
        return True
    # Alguns PDF no numeren els blocs; aquests títols també apareixen a l'índex.
    if line in {"Projecte científic", "Éssers vius", "Ecologia i sostenibilitat",
                "Cos humà", "Hàbits saludables", "Geologia", "Comptatge",
                "Sentit numèric", "Sentit de la mesura", "Sentit espacial",
                "Sentit algebraic", "Sentit estocàstic", "Sentit socioemocional"}:
        return True
    return False


def subheadings(reader: PdfReader) -> set[str]:
    """Títols del document seguits d'una llista, sense inferir temes nous."""
    found = set()
    for page in reader.pages[2:]:
        lines = [line.strip() for line in (page.extract_text() or "").splitlines() if line.strip()]
        for i, line in enumerate(lines[1:-1], start=1):
            if (len(line) < 80 and line[:1].isupper()
                    and not re.search(r"[.?!:\[\]•●]", line)
                    and not re.match(r"(?:Orientacions|Proposta|Bloc |BLOC |Relació|COMPETÈNCIES|Saber|C\d)", line)
                    and START.match(lines[i + 1])):
                found.add(line)
    return found


def extract(path: Path) -> dict[str, list[dict]]:
    output: dict[str, list[dict]] = {}
    pending: dict | None = None
    current_years: list[str] = []
    section = "Continguts del curs"
    block = section

    def flush() -> None:
        nonlocal pending
        if pending is None:
            return
        text = re.sub(r"\s+", " ", pending["text"]).strip()
        text = re.sub(r"\s*\[ESS\]", "", text).strip()
        text = re.sub(r"\s+\[[A-Z][A-Z.0-9 ,]+\]", "", text).strip()
        if len(text) >= 24:
            for year in current_years:
                output.setdefault(year, []).append({
                    "block": pending["block"], "section": pending["section"], "text": text,
                    "essential": "[ESS]" in pending["text"],
                    "page": pending["page"],
                })
        pending = None

    reader = PdfReader(path)
    minor_headings = subheadings(reader)
    for page_index, page in enumerate(reader.pages[2:], start=3):
        lines = [line.strip() for line in (page.extract_text() or "").splitlines() if line.strip()]
        if not lines:
            continue
        header = lines[0]
        found = YEAR.search(header)
        if found:
            years = [found.group(1)] + ([found.group(2)] if found.group(2) else [])
            if years != current_years:
                flush()
                current_years = years
                section = "Continguts del curs"
                block = section
        # Les taules d'exemples de llengües estrangeres són il·lustracions, no
        # entrades noves del catàleg de continguts.
        if "Exemples d’activitats del bloc" in " ".join(lines[:10]):
            flush()
            continue
        in_relation = False
        for line in lines[1:]:
            if headings(line):
                flush()
                section = line
                block = line
                in_relation = False
                continue
            if line in minor_headings:
                flush()
                section = line
                in_relation = False
                continue
            m = START.match(line)
            if m:
                flush()
                pending = {"block": block, "section": section, "text": m.group(1), "page": page_index}
                in_relation = False
            elif line.startswith("Relació amb sabers"):
                flush()
                in_relation = True
            elif pending is not None and not in_relation and not SKIP.match(line):
                if line == "[ESS]" or line.startswith("[ESS] "):
                    pending["text"] += " " + line
                elif len(line) < 70 and line[0].isupper() and not line.endswith((".", ":")) and pending["text"].rstrip().endswith((".", "[ESS]")) and not re.search(r"[\[\]#]", line):
                    flush()
                    section = line
                else:
                    pending["text"] += " " + line
    flush()
    if path.name == "Orientacions-curriculars_TEC_ESO_per-cursos.pdf":
        for year, items in output.items():
            for start, end, title in TEC_TOPICS[year]:
                for item in items[start:end]:
                    item["section"] = title
            assert TEC_TOPICS[year][0][0] == 0 and TEC_TOPICS[year][-1][1] == len(items)
    # El PDF de Música no conté proposta per a 3r; no s'interpola cap curs.
    return output


def sabers_for(texts: list[str], sabers: list[str]) -> list[tuple[list[int], float, str]]:
    if not texts or not sabers:
        return [([], 0.0, "sense-coincidencia") for _ in texts]
    corpus = [normalized(t) for t in texts + sabers]
    vectorizer = TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5), min_df=1)
    matrix = vectorizer.fit_transform(corpus)
    similarities = cosine_similarity(matrix[: len(texts)], matrix[len(texts) :])
    picks = []
    for scores in similarities:
        ranked = sorted(range(len(scores)), key=lambda i: scores[i], reverse=True)
        best = ranked[0]
        # La relació és orientativa i editable; proposem un únic saber quan
        # l'enunciat de l'orientació no coincideix gaire amb el buidatge.
        best_score = float(scores[best])
        chosen = [best] if best_score >= 0.16 else []
        if chosen and len(ranked) > 1 and scores[ranked[1]] >= max(0.26, best_score * 0.82):
            chosen.append(ranked[1])
        status = "sense-coincidencia" if not chosen else "textual" if best_score >= 0.35 else "aproximada"
        picks.append((sorted(chosen), round(best_score, 3), status))
    return picks


def main() -> None:
    sheets = catalog()
    sources: dict[str, dict] = {}
    subjects: dict[str, dict] = {}
    audit: dict[str, dict] = {}
    for filename, names in FILES.items():
        path = SOURCE / filename
        extracted = extract(path)
        sources[filename] = {year: [[x["block"], x["section"], x["text"], int(x["essential"]), x["page"]] for x in items]
                             for year, items in extracted.items()}
        audit[filename] = {"sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
                           "courses": {year: {"items": len(items), "essential": sum(x["essential"] for x in items),
                                               "sections": len({x["section"] for x in items})}
                                       for year, items in extracted.items()}}
        for name in names:
            by_course = {}
            for year, items in extracted.items():
                sheet = next((entry for entry in sheets if name in entry["names"] and year in entry["years"]), None)
                if sheet is None:
                    continue
                matches = sabers_for([item["text"] for item in items], sheet["sab"])
                if name == "Tecnologia i Digitalització":
                    assert len(items) == len(TEC_SABERS[year]), (year, len(items))
                    matches = [([index], 1.0, "curada") for index in TEC_SABERS[year]]
                by_course[year] = [[ids, score, status] for ids, score, status in matches]
            subjects[name] = {"source": filename, "courses": by_course}
            print(f"{name}: " + ", ".join(f"{year}r={len(items)}" for year, items in extracted.items()))
    manifest = {"format": "thos-orientacions-eso", "version": 2, "sources": audit}
    compact = lambda value: json.dumps(value, ensure_ascii=False, separators=(",", ":"))
    output = ("const orientacionsESOManifest = " + compact(manifest) + ";\n"
              + "const orientacionsESO = (() => {\n"
              + "  const sources = " + compact(sources) + ";\n"
              + "  const subjects = " + compact(subjects) + ";\n"
              + "  return Object.fromEntries(Object.entries(subjects).map(([name, spec]) => [name, {source: spec.source, courses: "
              + "Object.fromEntries(Object.entries(spec.courses).map(([year, matches]) => [year, "
              + "sources[spec.source][year].map(([block,section,text,essential,page], i) => "
              + "({block,section,text,essential:!!essential,page,saberIds:matches[i][0],matchScore:matches[i][1],matchStatus:matches[i][2]}))]))}]));\n"
              + "})();\n")
    if "--check" in sys.argv:
        if not OUTPUT.exists() or OUTPUT.read_text(encoding="utf-8") != output:
            raise SystemExit("El catàleg generat no coincideix amb els PDF o amb l'extractor.")
        print("Catàleg generat verificat: fonts i dades sense canvis.")
    else:
        OUTPUT.write_text(output, encoding="utf-8")
        print(f"Generated {OUTPUT.relative_to(BASE)} ({OUTPUT.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
