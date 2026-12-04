#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
check_code.py — check every code file of a static site, from the first to the
last, and auto-correct the safe mistakes.

Usage:
    python check_code.py [site-folder]      (default: current directory)

What is checked
    HTML  tag balance, duplicate ids, lang/charset present, <img> alt,
          <button> type, every local href/src target must exist
    CSS   brace balance, every var(--x) must be defined somewhere
    JS    syntax (node --check when node is installed), otherwise a
          comment/string/template/regex-aware bracket-balance scan;
          every #id used must be defined somewhere
    DATA  (js/data.js) unique ids, every item has a known category and a
          price or prices, prices are numeric

What is auto-fixed (written back to the file)
    <img> without alt ................. alt=""
    <button> without type (no form) ... type="button"
    missing <meta charset> ............ inserted first inside <head>

Exit code: 0 = clean, 1 = problems remain.
"""

import re
import shutil
import subprocess
import sys
from html.parser import HTMLParser
from pathlib import Path

# ----------------------------------------------------------------- helpers
issues = []   # (file, line, message)  — need a human
fixes = []    # (file, message)        — already corrected in the file


def err(f, line, msg):
    issues.append((f, line, msg))


def fixed(f, msg):
    fixes.append((f, msg))


VOID = {
    "area", "base", "br", "col", "embed", "hr", "img", "input",
    "link", "meta", "param", "source", "track", "wbr",
}
IMPLIED = {"li": "li", "p": "p", "td": "td", "th": "th", "tr": "tr",
           "option": "option"}


# ----------------------------------------------------------------- HTML
class Doc(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.path = path
        self.stack = []            # (tag, line)
        self.ids = []              # (id, line)
        self.refs = []             # (line, attr, target)
        self.errors = []
        self.imgs_no_alt = []      # (line, exact tag text)
        self.btns_no_type = []     # (line, exact tag text)
        self.in_form = 0
        self.has_lang = False
        self.has_charset = False
        self.has_html = False

    def handle_starttag(self, tag, attrs):
        line = self.getpos()[0]
        seen = {}
        for k, v in attrs:
            if k in seen:
                self.errors.append((line, f'duplicate attribute "{k}" on <{tag}>'))
            seen[k] = v

        if tag == "html":
            self.has_html = True
            self.has_lang = bool(seen.get("lang"))
        if tag == "meta" and "charset" in seen:
            self.has_charset = True
        if tag == "form":
            self.in_form += 1

        if seen.get("id"):
            self.ids.append((seen["id"], line))
        for a in ("href", "src"):
            if seen.get(a):
                self.refs.append((line, a, seen[a]))

        if tag == "img" and "alt" not in seen:
            self.imgs_no_alt.append((line, self.get_starttag_text()))
        if tag == "button" and "type" not in seen and self.in_form == 0:
            self.btns_no_type.append((line, self.get_starttag_text()))

        # optional end tags: opening a new <li> closes the previous one, etc.
        if tag in IMPLIED:
            while self.stack and self.stack[-1][0] == IMPLIED[tag]:
                self.stack.pop()

        if tag not in VOID:
            self.stack.append((tag, line))

    def handle_startendtag(self, tag, attrs):
        before = len(self.stack)
        self.handle_starttag(tag, attrs)
        if len(self.stack) > before:
            self.stack.pop()

    def handle_endtag(self, tag):
        line = self.getpos()[0]
        if tag == "form":
            self.in_form = max(0, self.in_form - 1)
        if tag in VOID:
            return
        if self.stack and self.stack[-1][0] == tag:
            self.stack.pop()
        elif any(t == tag for t, _ in self.stack):
            while self.stack and self.stack[-1][0] != tag:
                ot, oline = self.stack.pop()
                self.errors.append(
                    (line, f"<{ot}> (line {oline}) never closed — closed by </{tag}>"))
            self.stack.pop()
        else:
            self.errors.append((line, f"stray </{tag}> with no opening tag"))

    def finish(self):
        for tag, line in self.stack:
            self.errors.append((line, f"<{tag}> never closed"))


def check_html(path, text, base=None):
    base = base or Path(".")
    doc = Doc(path)
    doc.feed(text)
    doc.close()
    doc.finish()

    for line, msg in doc.errors:
        err(path, line, msg)
    if doc.has_html and not doc.has_lang:
        err(path, 1, "<html> is missing a lang attribute")
    # Only real documents need a charset. Verification stubs (google*.html)
    # are plain text served byte-for-byte and must not be rewritten.
    if doc.has_html and not doc.has_charset:
        err(path, 1, "missing <meta charset> in <head>")

    seen_ids = {}
    for i, line in doc.ids:
        if i in seen_ids:
            err(path, line, f'duplicate id="{i}" (first at line {seen_ids[i]})')
        else:
            seen_ids[i] = line

    for line, attr, target in doc.refs:
        if re.match(r"^(https?:)?//|^#|^mailto:|^tel:|^data:|^javascript:", target):
            continue
        local = target.split("#")[0].split("?")[0]
        if not local:
            continue
        if not (base / path.parent / local).exists():
            err(path, line, f'broken local {attr}="{target}" — file not found')

    return doc


def fix_html(path, doc):
    text = path.read_text(encoding="utf-8")
    orig = text

    if not doc.has_charset:
        text, n = re.subn(r"(<head[^>]*>)",
                          r'\1\n  <meta charset="UTF-8">', text,
                          count=1, flags=re.I)
        if n:
            fixed(path, "inserted <meta charset=\"UTF-8\">")

    def add_alt(m):
        tag = m.group(0)
        if re.search(r"\balt\s*=", tag, re.I):
            return tag
        add_alt.count += 1
        return tag[:-1].rstrip() + ' alt="">'
    add_alt.count = 0
    text = re.sub(r"<img\b[^>]*>", add_alt, text, flags=re.I)
    if add_alt.count:
        fixed(path, f'added alt="" to {add_alt.count} <img> tag(s)')

    for _line, tagtext in doc.btns_no_type:
        if tagtext in text and "type=" not in tagtext:
            newtag = tagtext[:-1].rstrip() + ' type="button">'
            text = text.replace(tagtext, newtag, 1)
            fixed(path, f'added type="button" to <button> ({tagtext[:40]}…)')

    if text != orig:
        path.write_text(text, encoding="utf-8")
        return True
    return False


# ----------------------------------------------------------------- JS scan
def js_scan(path, code):
    """String/template/regex-aware bracket balance scan for one JS source."""
    errs = []
    brackets = []                       # (char, line) for ( [ {
    modes = [("code", None)]            # ('code', depth|None) | ('tpl',)
    line = 1
    i = 0
    n = len(code)
    prev = ""                           # last non-space char in code mode
    re_class = False                    # inside a regex [...] class

    def top():
        return modes[-1]

    while i < n:
        c = code[i]
        nxt = code[i + 1] if i + 1 < n else ""
        if c == "\n":
            line += 1
            i += 1
            if top()[0] == "code" and not prev:
                pass
            continue

        kind = top()[0]

        if kind == "tpl":
            if c == "\\":
                i += 2
                continue
            if c == "`":
                modes.pop()
                i += 1
                continue
            if c == "$" and nxt == "{":
                modes.append(("code", 0))
                i += 2
                continue
            i += 1
            continue

        # ---- code mode (base frame: depth None → braces go to brackets)
        if c == "/" and nxt == "/":
            j = code.find("\n", i)
            i = n if j < 0 else j
            continue
        if c == "/" and nxt == "*":
            j = code.find("*/", i + 2)
            if j < 0:
                errs.append((line, "unterminated /* comment"))
                break
            line += code.count("\n", i, j)
            i = j + 2
            continue
        if c == "'":
            i = skip_string(code, i, "'", line, errs)
            line = code.count("\n", 0, i) + 1
            continue
        if c == '"':
            i = skip_string(code, i, '"', line, errs)
            line = code.count("\n", 0, i) + 1
            continue
        if c == "`":
            modes.append(("tpl",))
            i += 1
            continue
        if c == "/":
            # regex literal only when a value is expected
            if prev == "" or prev in "(,=:[!&|?{};+%~^<>":
                i = skip_regex(code, i, line, errs)
                line = code.count("\n", 0, i) + 1
                continue
            prev = c
            i += 1
            continue

        depth = top()[1]
        if c == "(":
            brackets.append(("(", line))
        elif c == "[":
            brackets.append(("[", line))
        elif c == "{":
            if depth is None:
                brackets.append(("{", line))
            else:
                modes[-1] = ("code", depth + 1)
        elif c == ")":
            brackets = pop_match(brackets, "(", c, line, errs)
        elif c == "]":
            brackets = pop_match(brackets, "[", c, line, errs)
        elif c == "}":
            if depth is None:
                brackets = pop_match(brackets, "{", c, line, errs)
            elif depth == 0:
                if len(modes) > 1 and modes[-2][0] == "tpl":
                    modes.pop()          # closes ${
                else:
                    errs.append((line, "unmatched '}'"))
            else:
                modes[-1] = ("code", depth - 1)

        if not c.isspace():
            prev = c
        i += 1

    if top()[0] == "tpl":
        errs.append((line, "unterminated template literal (missing `)"))
    elif top()[1] not in (None, 0):
        errs.append((line, "unterminated ${ … } in template literal"))
    for ch, ln in brackets:
        errs.append((ln, f"unclosed '{ch}'"))
    return errs


def skip_string(code, i, quote, line, errs):
    n = len(code)
    j = i + 1
    while j < n:
        c = code[j]
        if c == "\\":
            j += 2
            continue
        if c == quote:
            return j + 1
        if c == "\n":
            errs.append((line, f"unterminated string (missing {quote})"))
            return j
        j += 1
    errs.append((line, f"unterminated string (missing {quote})"))
    return j


def skip_regex(code, i, line, errs):
    n = len(code)
    j = i + 1
    in_class = False
    while j < n:
        c = code[j]
        if c == "\\":
            j += 2
            continue
        if c == "\n":
            errs.append((line, "unterminated regular expression"))
            return j
        if in_class:
            if c == "]":
                in_class = False
        elif c == "[":
            in_class = True
        elif c == "/":
            return j + 1
        j += 1
    errs.append((line, "unterminated regular expression"))
    return j


def pop_match(brackets, want, got, line, errs):
    if brackets and brackets[-1][0] == want:
        brackets.pop()
    else:
        errs.append((line, f"unmatched '{got}'"))
    return brackets


def strip_comments_css(code):
    out = []
    i, n = 0, len(code)
    while i < n:
        if code.startswith("/*", i):
            j = code.find("*/", i + 2)
            i = n if j < 0 else j + 2
        elif code[i] in "\"'":
            q = code[i]
            out.append(q)
            i += 1
            while i < n and code[i] != q:
                if code[i] == "\\":
                    i += 1
                i += 1
            out.append(q)
            i += 1
        else:
            out.append(code[i])
            i += 1
    return "".join(out)


def css_scan(path, code):
    errs = []
    stripped = strip_comments_css(code)
    line = 1
    depth = 0
    for ch in stripped:
        if ch == "\n":
            line += 1
        elif ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth < 0:
                errs.append((line, "unmatched '}'"))
                depth = 0
    if depth > 0:
        errs.append((line, f"{depth} unclosed '{{'"))
    return errs, stripped


# ----------------------------------------------------------------- main
def main():
    root = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.cwd()
    if not root.is_dir():
        print(f"not a folder: {root}")
        return 2

    files = sorted(
        p for p in root.rglob("*")
        if p.suffix.lower() in (".html", ".css", ".js")
        and "node_modules" not in p.parts
        and not p.name.startswith(".")
    )
    if not files:
        print(f"no html/css/js files found under {root}")
        return 2

    print(f"== code check: {root} ==")

    css_defs = set()
    css_uses = {}          # var -> [(file, line)]
    js_texts = []          # (path, text)
    html_ids = set()
    total_fixes = 0

    # ---- pass 1: per-file checks, from the first file to the last
    for idx, f in enumerate(files, 1):
        rel = f.relative_to(root)
        try:
            text = f.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            err(rel, 0, "not valid UTF-8")
            print(f"[{idx}/{len(files)}] {rel} ......... BAD ENCODING")
            continue

        before = len(fixes)
        note = "OK"

        if f.suffix.lower() == ".html":
            doc = check_html(rel, text, root)
            if fix_html(f, doc):
                text = f.read_text(encoding="utf-8")
                total_fixes += len(fixes) - before
                note = f"FIXED ({len(fixes) - before})"
            html_ids.update(i for i, _ in doc.ids)
            # inline <style> blocks
            for m in re.finditer(r"<style[^>]*>(.*?)</style>", text, re.S | re.I):
                _e, stripped = css_scan(rel, m.group(1))
                for e in _e:
                    err(rel, e[0], f"CSS: {e[1]}")
                css_defs.update(re.findall(r"(--[\w-]+)\s*:", stripped))
                for v in re.findall(r"var\(\s*(--[\w-]+)", stripped):
                    css_uses.setdefault(v, []).append((rel, 0))
            # inline <script> without src
            for m in re.finditer(r"<script(?![^>]*\ssrc=)[^>]*>(.*?)</script>",
                                 text, re.S | re.I):
                js_texts.append((rel, m.group(1)))

        elif f.suffix.lower() == ".css":
            errs, stripped = css_scan(rel, text)
            for line, msg in errs:
                err(rel, line, f"CSS: {msg}")
            css_defs.update(re.findall(r"(--[\w-]+)\s*:", stripped))
            for m in re.finditer(r"var\(\s*(--[\w-]+)", text):
                css_uses.setdefault(m.group(1), []).append(
                    (rel, text.count("\n", 0, m.start()) + 1))

        else:  # .js
            js_texts.append((rel, text))
            node = shutil.which("node")
            if node:
                r = subprocess.run([node, "--check", str(f)],
                                   capture_output=True, text=True)
                if r.returncode != 0:
                    first = (r.stderr.strip().splitlines() or ["?"])[0]
                    err(rel, 0, f"JS syntax: {first}")
                    note = "SYNTAX ERROR"
            else:
                for line, msg in js_scan(rel, text):
                    err(rel, line, f"JS: {msg}")

        here = len(fixes) - before
        mark = "FIXED" if here else note
        print(f"[{idx}/{len(files)}] {rel} ......... {mark}"
              + (f" ({here})" if here else ""))

    # ---- pass 2: cross-file checks
    js_ids = set()
    for rel, text in js_texts:
        js_ids.update(re.findall(r'id\s*=\s*"([^"$]+)"', text))

    defined_ids = html_ids | js_ids
    ref_pats = [
        re.compile(r"getElementById\(\s*['\"]([\w-]+)['\"]\s*\)"),
        re.compile(r"\$\$?\(\s*['\"]#([\w-]+)['\"]"),
        re.compile(r"querySelector(?:All)?\(\s*['\"]#([\w-]+)['\"]"),
    ]
    for rel, text in js_texts:
        for pat in ref_pats:
            for m in pat.finditer(text):
                if m.group(1) not in defined_ids:
                    line = text.count("\n", 0, m.start()) + 1
                    err(rel, line, f'#{m.group(1)} is used but never defined '
                                   f'in any HTML id="…"')

    for v, uses in css_uses.items():
        if v not in css_defs:
            for rel, line in uses[:1]:
                err(rel, line, f"CSS: var({v}) is used but never defined")

    # data.js sanity (if present)
    data_files = sorted((root / "js").glob("data*.js")) if (root / "js").is_dir() else []
    for data in data_files:
        d = data.read_text(encoding="utf-8")
        rel = data.relative_to(root)
        ids = re.findall(r'\bid:\s*"([^"]+)"', d)
        seen = {}
        for i in ids:
            if i in seen:
                err(rel, 1, f'duplicate id "{i}"')
            seen[i] = True

        cats = set()
        m = re.search(r"categories:\s*\[(.*?)\n\s*\],", d, re.S)
        if m:
            cats = set(re.findall(r'id:\s*"([^"]+)"', m.group(1)))
        else:
            err(rel, 1, "categories array not found")

        for m in re.finditer(r'\{\s*id:\s*"([^"]+)",\s*category:\s*"([^"]+)"', d):
            iid, cat = m.group(1), m.group(2)
            nxt = re.search(r'\{\s*id:\s*"[^"]+",\s*category:', d[m.end():])
            segment = d[m.end(): m.end() + nxt.start()] if nxt else d[m.end():]
            line = d.count("\n", 0, m.start()) + 1
            if cats and cat not in cats:
                err(rel, line, f'item "{iid}": unknown category "{cat}"')
            if "price:" not in segment and "prices:" not in segment:
                err(rel, line, f'item "{iid}": missing price or prices')
            pm = re.search(r"prices:\s*\{([^}]*)\}", segment)
            if pm and not re.fullmatch(
                    r'\s*(?:["\'\w .]+\s*:\s*\d+\s*,?)+\s*', pm.group(1)):
                err(rel, line, f'item "{iid}": prices must be numeric '
                               f'{{ Key: 123, … }}')

    # ---- report
    print("-" * 52)
    if fixes:
        print(f"auto-fixed: {len(fixes)}")
        for f, msg in fixes:
            print(f"  FIXED  {f}: {msg}")
    if issues:
        print(f"issues remaining: {len(issues)}")
        for f, line, msg in issues:
            print(f"  {f}:{line}  {msg}")
        print("result: FAILED")
        return 1
    print(f"checked {len(files)} files · {len(fixes)} auto-fixes · "
          f"0 issues remaining  ✓")
    return 0


if __name__ == "__main__":
    sys.exit(main())
