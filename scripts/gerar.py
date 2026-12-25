"""Constrói a lista e o painel com Python 3.9+ sem acessar a rede."""
import argparse
import csv
import json
from pathlib import Path
import re
import unicodedata

ROOT = Path(__file__).resolve().parents[1]


def read(path):
    return (ROOT / path).read_text(encoding="utf-8")


def key(s):
    return re.sub("[^a-z0-9]", "", unicodedata.normalize("NFKD", s.casefold()))


def catalogue():
    rows = list(csv.reader(read("dados/livros.csv").splitlines()))
    if rows.pop(0) != ["ordem", "titulo", "autor", "tema", "pergunta"]:
        raise ValueError("Cabeçalho inesperado")
    titles, questions = set(), set()
    for n, row in enumerate(rows, 1):
        if len(row) != 5 or row[0] != str(n) or any(
            not v.strip() or "|" in v or v[0] in "=+-@" for v in row
        ):
            raise ValueError(f"Campos ou posição inválidos na obra {n}")
        if key(row[1]) in titles or key(row[4]) in questions or not row[4].endswith("?"):
            raise ValueError(f"Verifique o título ou a pergunta da obra {n}")
        titles.add(key(row[1]))
        questions.add(key(row[4]))
        row[0] = n
    maps = json.loads(read("dados/paginas.json"))
    for name, (total, last, start, chapters, ending) in maps.items():
        pages = [start, *chapters, *([ending] if ending else []), last, total]
        if name not in [r[1] for r in rows] or pages != sorted(set(pages)):
            raise ValueError(f"Mapa inválido para {name}")
    return rows, maps


def markdown(rows):
    def anchor(n):
        return f'<a id="livro-{n:03}"></a>'

    links = " · ".join(f"[{r[0]:03}](#livro-{r[0]:03})" for r in rows[::25])
    result = [
        "# A fila de leitura",
        "",
        "[Marcar leituras no GitHub](https://github.com/antoniomoraes85/Leitura-de-Livros/issues/1) · [Como ler](GUIA.md) · [Início](README.md)",
        "",
        "Siga o primeiro número em aberto. Use a pergunta para orientar a atenção e tente respondê-la de memória ao terminar.",
        "",
        "**Ir à posição**",
        "",
        links,
        "",
        "| Nº | Livro e autoria | Pergunta de leitura |",
        "|---:|:---|:---|",
    ]
    for n, title, author, _, question in rows:
        result.append(f"| {anchor(n)}{n:03} | **{title}**<br>{author} | {question} |")
    return "\n".join(result) + "\n"


def embedded(data):
    return json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")


def generate(rows, maps):
    page = (read("app/painel.html")
            .replace("/*ESTILO*/", read("app/estilo.css"))
            .replace("/*LOGICA*/", read("app/leitura.js"))
            .replace("/*ACERVO*/", embedded(rows))
            .replace("/*PAGINAS*/", embedded(maps)))
    return {"LISTA.md": markdown(rows), "index.html": page}


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true", help="Confere os arquivos sem gravar")
    parser.add_argument("--caixas", type=int, help="Imprime as caixas da issue a partir deste número")
    args = parser.parse_args()
    rows, maps = catalogue()
    if args.caixas is not None:
        for n, title, author, _, _ in rows:
            if n >= args.caixas:
                print(f"- [ ] {n:03} · {title} — {author}")
    else:
        for name, content in generate(rows, maps).items():
            if args.check and read(name) != content:
                raise SystemExit(f"{name} desatualizado. Execute python3 scripts/gerar.py")
            if not args.check:
                (ROOT / name).write_text(content, encoding="utf-8")
        print(f"{len(rows)} livros em ordem, com perguntas únicas e {len(maps)} mapas.")
