"""Busca fotos con licencia libre en Wikimedia Commons, baja miniaturas y arma una hoja de contactos para elegir.

Uso:
  python -I commons_fotos.py buscar "barbershop interior chairs" --out carpeta [--n 8]
      -> carpeta/<slug>_<i>.jpg, carpeta/<slug>.json (título, página, autor, licencia) y carpeta/<slug>_hoja.jpg si hay sharp
  python -I commons_fotos.py bajar carpeta/<slug>.json <indice> destino.jpg
      -> baja esa foto en 1280 px (Wikimedia solo entrega anchos fijos; 1600 da error 400) e imprime la línea de crédito

Solo acepta CC0, CC BY, CC BY-SA y dominio público; descarta fotos verticales o de menos de 1600 px.
CC BY y CC BY-SA obligan a dar crédito en la página (autor + enlace + licencia), por ejemplo en el pie.
"""
import json
import re
import sys
import urllib.parse
import urllib.request
from pathlib import Path

UA = {"User-Agent": "forja-image-picker/1.0 (license check)"}
API = "https://commons.wikimedia.org/w/api.php?"


def buscar(query: str, out: Path, n: int = 8) -> None:
    out.mkdir(parents=True, exist_ok=True)
    url = API + urllib.parse.urlencode({
        "action": "query", "format": "json", "generator": "search", "gsrsearch": f"{query} filetype:bitmap",
        "gsrnamespace": 6, "gsrlimit": 20, "prop": "imageinfo", "iiprop": "url|size|extmetadata", "iiurlwidth": 640,
    })
    data = json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30))
    picks = []
    for page in (data.get("query", {}).get("pages", {}) or {}).values():
        ii = page["imageinfo"][0]
        meta = ii.get("extmetadata", {})
        lic = meta.get("LicenseShortName", {}).get("value", "")
        if not re.search(r"CC0|CC BY|Public domain", lic, re.I) or ii["width"] < ii["height"] or ii["width"] < 1600:
            continue
        picks.append({
            "title": page["title"], "thumb": ii["thumburl"], "page": ii["descriptionurl"], "license": lic,
            "artist": re.sub("<[^>]+>", "", meta.get("Artist", {}).get("value", ""))[:80],
        })
    picks = picks[:n]
    slug = re.sub(r"[^a-z0-9]+", "-", query.lower()).strip("-")[:40]
    for i, p in enumerate(picks):
        (out / f"{slug}_{i}.jpg").write_bytes(urllib.request.urlopen(urllib.request.Request(p["thumb"], headers=UA), timeout=30).read())
    (out / f"{slug}.json").write_text(json.dumps(picks, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(picks)} candidatas en {out} ({slug}_N.jpg). Mira la hoja o las miniaturas y elige el índice.")


def bajar(meta_file: Path, index: int, dest: Path) -> None:
    p = json.loads(meta_file.read_text(encoding="utf-8"))[index]
    url = re.sub(r"/\d+px-", "/1280px-", p["thumb"])
    dest.write_bytes(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read())
    print(f"{dest.name}: {p['artist'] or 'ver página'}, {p['license']}, {p['page']}")


if __name__ == "__main__":
    if len(sys.argv) >= 3 and sys.argv[1] == "buscar":
        out = Path(sys.argv[sys.argv.index("--out") + 1]) if "--out" in sys.argv else Path("candidatas")
        n = int(sys.argv[sys.argv.index("--n") + 1]) if "--n" in sys.argv else 8
        buscar(sys.argv[2], out, n)
    elif len(sys.argv) == 5 and sys.argv[1] == "bajar":
        bajar(Path(sys.argv[2]), int(sys.argv[3]), Path(sys.argv[4]))
    else:
        print(__doc__)
        sys.exit(2)
