# -*- coding: utf-8 -*-
"""Validate tools/pack_<code>.json against tools/skeleton.json and emit
js/data.<code>.js — one complete, self-contained language pack per file.

Exit 0 = all packs valid. Non-zero = missing/empty strings (printed per code).
"""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
CODES = ["en", "fr", "es", "ar"]

sk = json.load(open(os.path.join(HERE, "skeleton.json"), encoding="utf-8"))
errors = []

def need(cond, code, msg):
    if not cond:
        errors.append("[%s] %s" % (code, msg))

built = {}
for code in CODES:
    path = os.path.join(HERE, "pack_%s.json" % code)
    if not os.path.exists(path):
        errors.append("[%s] missing pack file %s" % (code, path))
        continue
    pack = json.load(open(path, encoding="utf-8"))

    # meta
    for k in ("title", "description"):
        need(pack.get("meta", {}).get(k, "").strip(), code, "meta.%s empty" % k)

    # ui
    ui_spec = sk["ui_spec"]
    ui = pack.get("ui", {})
    for key, sample in ui_spec.items():
        val = ui.get(key)
        if isinstance(sample, list):
            need(isinstance(val, list) and len(val) == len(sample) and
                 all(str(x).strip() for x in val), code,
                 "ui.%s must be a list of %d non-empty strings" % (key, len(sample)))
        else:
            need(isinstance(val, str) and val.strip(), code, "ui.%s empty" % key)

    # categories
    cats = pack.get("categories", {})
    for c in sk["categories"]:
        need(str(cats.get(c["id"], "")).strip(), code,
             "category '%s' empty" % c["id"])

    # items
    items = pack.get("items", {})
    for it in sk["items"]:
        entry = items.get(it["id"])
        need(isinstance(entry, dict), code, "item '%s' missing" % it["id"])
        if not isinstance(entry, dict):
            continue
        need(str(entry.get("name", "")).strip(), code,
             "item '%s' name empty" % it["id"])
        if it["desc"]:
            need(str(entry.get("desc", "")).strip(), code,
                 "item '%s' desc empty (source has ingredients)" % it["id"])
        if it["note"]:
            need(str(entry.get("note", "")).strip(), code,
                 "item '%s' note empty (source has a note)" % it["id"])

    if not errors:
        built[code] = pack

if errors:
    for e in errors[:60]:
        print(e)
    if len(errors) > 60:
        print("... and %d more" % (len(errors) - 60))
    print("BUILD FAILED: %d problem(s)" % len(errors))
    sys.exit(1)

# ---- emit js/data.<code>.js ----
def js_str(s):
    return json.dumps(s, ensure_ascii=False)

for code, pack in built.items():
    out = []
    out.append("// AUTO-GENERATED language pack: %s" % code)
    out.append("// Source of truth: tools/pack_%s.json — edit that file, then run" % code)
    out.append("//   python tools/build.py")
    out.append("window.MENU_PACKS = window.MENU_PACKS || {};")
    out.append("window.MENU_PACKS[%s] = {" % js_str(code))
    out.append("  meta: { title: %s, description: %s, lang: %s, dir: %s }," % (
        js_str(pack["meta"]["title"]), js_str(pack["meta"]["description"]),
        js_str(code), js_str("rtl" if code == "ar" else "ltr")))
    out.append("  ui: {")
    for k, v in pack["ui"].items():
        out.append("    %s: %s," % (k, js_str(v) if not isinstance(v, list)
                                    else json.dumps(v, ensure_ascii=False)))
    out.append("  },")
    out.append("  restaurant: %s," % json.dumps(sk["restaurant"], ensure_ascii=False))
    out.append("  sections: %s," % json.dumps(
        [{"id": s["id"]} for s in sk["sections"]], ensure_ascii=False))
    out.append("  categories: [")
    for c in sk["categories"]:
        out.append("    { id: %s, section: %s, name: %s }," % (
            js_str(c["id"]), js_str(c["section"]),
            js_str(pack["categories"][c["id"]])))
    out.append("  ],")
    out.append("  items: [")
    for it in sk["items"]:
        e = pack["items"][it["id"]]
        row = {
            "id": it["id"], "cat": it["cat"], "section": it["section"],
            "name": e["name"], "prices": it["prices"], "badges": it["badges"],
        }
        if it["desc"]:
            row["desc"] = e["desc"]
        if it["note"]:
            row["note"] = e["note"]
        out.append("    %s," % json.dumps(row, ensure_ascii=False))
    out.append("  ],")
    out.append("};")
    dest = os.path.join(ROOT, "js", "data.%s.js" % code)
    with open(dest, "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(out) + "\n")
    print("built js/data.%s.js  (%d items)" % (code, len(sk["items"])))

print("OK")
