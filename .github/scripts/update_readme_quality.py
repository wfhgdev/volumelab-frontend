"""Actualiza en README.md el resumen de Lighthouse CI o CodeQL.

Uso: update_readme_quality.py lighthouse|codeql <carpeta_resultados> <README.md>
"""
import json, os, re, sys
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo


def lighthouse(folder):
    pages = {}
    for f in sorted(folder.glob("lhr-*.json")):
        r = json.loads(f.read_text(encoding="utf-8"))
        pages[r["requestedUrl"]] = r  # se queda la última ejecución de cada URL
    if not pages:
        return None
    rows = ["| Página | Accesibilidad | Auditorías fallidas |", "| --- | ---: | --- |"]
    ok = True
    for url, r in sorted(pages.items()):
        cat = r["categories"]["accessibility"]
        score = cat["score"]
        failed = [
            a["id"] for a in cat["auditRefs"]
            if a.get("weight", 0) > 0 and (r["audits"][a["id"]].get("score") or 0) < 1
            and r["audits"][a["id"]].get("scoreDisplayMode") not in ("notApplicable", "manual")
        ]
        ok = ok and score == 1
        path = "/" + url.split("/", 3)[-1]
        value = "—" if score is None else round(score * 100)
        rows.append(f"| `{path}` | {value} | {', '.join(f'`{x}`' for x in failed) or 'Ninguna'} |")
    status = "✅ Correcto" if ok else "❌ Con fallos"
    return [f"**{status}**", "", *rows, "",
            "> Auditoría automática: no certifica por sí sola el cumplimiento de WCAG 2.2 AA."]


def codeql(folder):
    files = list(folder.glob("*.sarif"))
    if not files:
        return None
    count = dict.fromkeys(["Críticas", "Altas", "Medias", "Bajas", "Sin severidad"], 0)
    for f in files:
        for run in json.loads(f.read_text(encoding="utf-8"))["runs"]:
            tools = [run["tool"]["driver"], *run["tool"].get("extensions", [])]
            rules = {r["id"]: r for t in tools for r in t.get("rules", [])}
            for res in run.get("results", []):
                rule = rules.get(res.get("ruleId"), {})
                s = float(rule.get("properties", {}).get("security-severity", 0))
                key = ("Críticas" if s >= 9 else "Altas" if s >= 7 else
                       "Medias" if s >= 4 else "Bajas" if s > 0 else "Sin severidad")
                count[key] += 1
    total = sum(count.values())
    status = "✅ Sin hallazgos" if total == 0 else "⚠️ Con hallazgos"
    return [f"| Resultado | Total | {' | '.join(count)} |",
            "| --- |" + " ---: |" * (len(count) + 1),
            f"| **{status}** | {total} | {' | '.join(map(str, count.values()))} |"]


def main():
    kind, folder, readme = sys.argv[1], Path(sys.argv[2]), Path(sys.argv[3])
    body = {"lighthouse": lighthouse, "codeql": codeql}[kind](folder)
    if body is None:
        print("Sin resultados; README sin cambios")
        return
    title = {"lighthouse": "Estado de accesibilidad (Lighthouse CI)",
             "codeql": "Estado de seguridad (CodeQL)"}[kind]
    env = os.environ.get
    sha = env("GITHUB_SHA", "local")
    repo = f"{env('GITHUB_SERVER_URL', 'https://github.com')}/{env('GITHUB_REPOSITORY', '')}"
    now = datetime.now(ZoneInfo("Europe/Madrid")).strftime("%d/%m/%Y %H:%M %Z")
    start, end = f"<!-- {kind.upper()}:START -->", f"<!-- {kind.upper()}:END -->"
    block = "\n".join([
        start, *body, "",
        f"- **Rama:** `{env('GITHUB_REF_NAME', 'local')}` · **Commit:** [`{sha[:7]}`]({repo}/commit/{sha})"
        f" · **Ejecución:** [ver]({repo}/actions/runs/{env('GITHUB_RUN_ID', '')})",
        f"- **Última actualización:** {now}", end])
    text = readme.read_text(encoding="utf-8")
    if start in text:
        text = re.sub(f"{re.escape(start)}.*?{re.escape(end)}", lambda _: block, text, flags=re.S)
    else:
        section = f"## {title}\n\n{block}"
        anchor = "<!-- TEST-RESULTS:END -->"
        text = (text.replace(anchor, f"{anchor}\n\n{section}", 1) if anchor in text
                else f"{text.rstrip()}\n\n{section}\n")
    readme.write_text(text, encoding="utf-8")


if __name__ == "__main__":
    main()
