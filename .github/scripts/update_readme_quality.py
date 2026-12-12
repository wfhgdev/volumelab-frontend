"""Actualiza en README.md el resumen de Lighthouse CI o CodeQL.

Uso: update_readme_quality.py lighthouse|codeql <carpeta_resultados> <README.md>
"""
import json, os, re, sys
from collections import Counter
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

LIGHTHOUSE_INTRO = """> **¿Qué es?** [Lighthouse](https://developer.chrome.com/docs/lighthouse) es una herramienta de Google que abre la aplicación en un Chrome automático y la puntúa de 0 a 100 en rendimiento, accesibilidad, buenas prácticas y SEO. Aquí se ejecuta en cada cambio sobre las páginas públicas (`/login` y `/register`) y **la integración falla si la accesibilidad baja de 100**.
>
> **Límites:** solo detecta los fallos que una máquina puede comprobar (contraste, etiquetas, tamaño de los botones…). No sustituye la revisión manual con teclado y lector de pantalla, así que un 100 **no certifica por sí solo el cumplimiento de WCAG 2.2 AA**."""

CODEQL_INTRO = """> **¿Qué es?** [CodeQL](https://codeql.github.com/) es el analizador de código de GitHub. Lee el código fuente sin ejecutarlo y busca patrones que suelen producir vulnerabilidades (XSS, inyecciones SQL, uso inseguro de datos del usuario, criptografía débil…).
>
> **Límites:** analiza el código de este repositorio, no la infraestructura ni el backend. El detalle de cualquier alerta se consulta en la pestaña *Security* de GitHub, no en este README."""

LANGUAGES = {"javascript": "JavaScript / TypeScript", "javascript-typescript": "JavaScript / TypeScript",
             "python": "Python", "java-kotlin": "Java / Kotlin", "csharp": "C#", "go": "Go"}
SOURCE_PATH = re.compile(r"[\w@.\-/\\]+\.(?:tsx?|jsx?|mjs|cjs|json|html|vue)\b")


def clean(value):
    return str(value).replace("\u00a0", " ")


def lighthouse(folder):
    runs, pages = Counter(), {}
    for f in sorted(folder.glob("lhr-*.json")):
        r = json.loads(f.read_text(encoding="utf-8"))
        runs[r["requestedUrl"]] += 1
        pages[r["requestedUrl"]] = r  # se queda la última ejecución de cada URL
    if not pages:
        return None

    scores = ["| Página | Accesibilidad | Rendimiento | Buenas prácticas | SEO |", "| --- | ---: | ---: | ---: | ---: |"]
    detail = ["| Página | Auditorías de accesibilidad superadas | Revisión manual pendiente | LCP | TBT | CLS |",
              "| --- | ---: | ---: | ---: | ---: | ---: |"]
    ok, a11y_failed, other_failed = True, set(), {"seo": set(), "best-practices": set()}

    def pct(r, cat):
        s = r["categories"][cat]["score"]
        return "—" if s is None else round(s * 100)

    for url, r in sorted(pages.items()):
        audits, path = r["audits"], "/" + url.split("/", 3)[-1]
        a11y = r["categories"]["accessibility"]
        ok = ok and a11y["score"] == 1
        scored = [x for x in a11y["auditRefs"] if audits[x["id"]]["scoreDisplayMode"] in ("binary", "numeric")]
        passed = [x for x in scored if audits[x["id"]]["score"] == 1]
        a11y_failed |= {x["id"] for x in scored if x["weight"] > 0 and (audits[x["id"]]["score"] or 0) < 1}
        manual = sum(audits[x["id"]]["scoreDisplayMode"] == "manual" for x in a11y["auditRefs"])
        for cat in other_failed:
            for x in r["categories"][cat]["auditRefs"]:
                a = audits[x["id"]]
                if x["weight"] > 0 and a["scoreDisplayMode"] in ("binary", "numeric") and (a["score"] or 0) < 1:
                    other_failed[cat].add(x["id"])
        bold = f"**{pct(r, 'accessibility')}**"
        scores.append(f"| `{path}` | {bold} | {pct(r, 'performance')} | {pct(r, 'best-practices')} | {pct(r, 'seo')} |")
        m = lambda k: clean(audits.get(k, {}).get("displayValue", "—"))
        detail.append(f"| `{path}` | {len(passed)} de {len(scored)} | {manual} | "
                      f"{m('largest-contentful-paint')} | {m('total-blocking-time')} | {m('cumulative-layout-shift')} |")

    any_run = next(iter(pages.values()))
    mode = "móvil" if any_run["configSettings"].get("formFactor") == "mobile" else "escritorio"
    n = max(runs.values())
    status = "✅ Accesibilidad correcta" if ok else "❌ Accesibilidad con fallos"
    out = [f"**{status}**", "", *scores, "", *detail, "",
           "<sub>LCP: tiempo hasta mostrar el contenido principal · TBT: tiempo que la página no responde · "
           f"CLS: saltos visuales. Simulación de {mode} con Lighthouse {any_run['lighthouseVersion']}, "
           f"{n} ejecución{'es' if n > 1 else ''} por página.</sub>", ""]
    if a11y_failed:
        out.append("- **Auditorías de accesibilidad no superadas:** " + ", ".join(f"`{x}`" for x in sorted(a11y_failed)))
    extra = [f"{label} ({', '.join(f'`{x}`' for x in sorted(ids))})"
             for label, ids in (("SEO", other_failed["seo"]), ("Buenas prácticas", other_failed["best-practices"])) if ids]
    if extra:
        out.append("- **Auditorías no superadas fuera de accesibilidad:** " + "; ".join(extra))
    return out


def codeql(folder):
    files = sorted(folder.glob("*.sarif"))
    if not files:
        return None
    count = dict.fromkeys(["Críticas", "Altas", "Medias", "Bajas", "Sin severidad"], 0)
    langs, rules_total, extracted, version = [], 0, set(), None
    for f in files:
        langs.append(LANGUAGES.get(f.stem, f.stem))
        for run in json.loads(f.read_text(encoding="utf-8"))["runs"]:
            driver = run["tool"]["driver"]
            version = version or driver.get("semanticVersion")
            tools = [driver, *run["tool"].get("extensions", [])]
            rules = {r["id"]: r for t in tools for r in t.get("rules", [])}
            rules_total += len(rules)
            for res in run.get("results", []):
                s = float(rules.get(res.get("ruleId"), {}).get("properties", {}).get("security-severity", 0))
                key = ("Críticas" if s >= 9 else "Altas" if s >= 7 else
                       "Medias" if s >= 4 else "Bajas" if s > 0 else "Sin severidad")
                count[key] += 1
            for inv in run.get("invocations", []):
                for note in inv.get("toolExecutionNotifications", []):
                    if "successfully-extracted-files" in json.dumps(note.get("descriptor", {})):
                        extracted |= set(SOURCE_PATH.findall(note.get("message", {}).get("text", "")))
    total = sum(count.values())
    status = "✅ Sin hallazgos" if total == 0 else "⚠️ Con hallazgos"
    repo = f"{os.environ.get('GITHUB_SERVER_URL', 'https://github.com')}/{os.environ.get('GITHUB_REPOSITORY', '')}"
    return [f"**{status}**", "",
            f"| {' | '.join(count)} | Total |", "| " + " | ".join(["---:"] * (len(count) + 1)) + " |",
            f"| {' | '.join(map(str, count.values()))} | **{total}** |", "",
            "| Lenguaje | Archivos analizados | Reglas aplicadas | Versión de CodeQL |", "| --- | ---: | ---: | --- |",
            f"| {' / '.join(dict.fromkeys(langs))} | {len(extracted) or '—'} | {rules_total or '—'} | {version or '—'} |",
            "", f"- **Alertas en GitHub:** [ver en Security]({repo}/security/code-scanning)"]


def main():
    kind, folder, readme = sys.argv[1], Path(sys.argv[2]), Path(sys.argv[3])
    body = {"lighthouse": lighthouse, "codeql": codeql}[kind](folder)
    if body is None:
        print("Sin resultados; README sin cambios")
        return
    title = {"lighthouse": "Estado de accesibilidad (Lighthouse CI)", "codeql": "Estado de seguridad (CodeQL)"}[kind]
    intro = {"lighthouse": LIGHTHOUSE_INTRO, "codeql": CODEQL_INTRO}[kind]
    env = os.environ.get
    sha = env("GITHUB_SHA", "local")
    repo = f"{env('GITHUB_SERVER_URL', 'https://github.com')}/{env('GITHUB_REPOSITORY', '')}"
    now = datetime.now(ZoneInfo("Europe/Madrid")).strftime("%d/%m/%Y %H:%M %Z")
    start, end = f"<!-- {kind.upper()}:START -->", f"<!-- {kind.upper()}:END -->"
    block = "\n".join([
        start, intro, "", *body,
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
