"""Check that every file and #section the site links to exists. Usage: check_site.py public"""
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit


class Page(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.ids, self.links = set(), []
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            if name == "id":
                self.ids.add(value)
            elif name in ("href", "src", "poster") and value:
                self.links.append((self.getpos()[0], value))
            elif name == "srcset" and value:
                self.links += [(self.getpos()[0], p.split()[0]) for p in value.split(",") if p.strip()]


def resolve(root, source, path):
    """The file a link's path is served from, or None if there is none."""
    target = (root / path.lstrip("/") if path.startswith("/") else source.parent / path).resolve()
    if not target.is_relative_to(root):
        return None
    for option in (target, target / "index.html", target.with_name(target.name + ".html")):
        if option.is_file():
            return option
    return None


def main(root):
    problems, checked = [], 0
    pages = {p: Page(p.read_text(encoding="utf-8")) for p in sorted(root.rglob("*.html"))}
    links = [(p, line, link) for p, page in pages.items() for line, link in page.links]
    for css in sorted(root.rglob("*.css")):
        text = css.read_text(encoding="utf-8")
        for m in re.finditer(r"""url\(\s*['"]?([^'")]+)""", text):
            links.append((css, text.count("\n", 0, m.start()) + 1, m[1].strip()))

    if root / "index.html" not in pages:
        problems.append("index.html is missing")
    for source, line, link in links:
        url = urlsplit(link)
        if url.scheme or url.netloc:
            continue  # other websites, mailto:, data:
        checked += 1
        where = f"{source.relative_to(root)}:{line}"
        target = resolve(root, source, unquote(url.path)) if url.path else source
        if target is None:
            problems.append(f"{where} links to a missing file: {link}")
        elif url.fragment and target in pages and unquote(url.fragment) not in pages[target].ids | {"top"}:
            problems.append(f"{where} links to a missing section: {link}")

    for problem in problems:
        print(f"::error::{problem}")
    print(f"Checked {checked} links in {len(pages)} page(s): {len(problems)} problem(s)")
    return bool(problems)


if __name__ == "__main__":
    sys.exit(main(Path(sys.argv[1]).resolve()))
