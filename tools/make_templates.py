# -*- coding: utf-8 -*-
"""Generate one empty pack template per language: tools/pack_<code>.json.

Each template lists every id that MUST be filled (ui keys, categories, items).
Pack authors fill values in place — ids are fixed, nothing can be invented.
Codes: en, fr, es, ar  (the 4 site languages, authored independently).
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
CODES = ["en", "fr", "es", "ar"]

sk = json.load(open(os.path.join(HERE, "skeleton.json"), encoding="utf-8"))

for code in CODES:
    path = os.path.join(HERE, "pack_%s.json" % code)
    # merge: never wipe values already authored in an existing pack
    pack = {"code": code, "meta": {"title": "", "description": ""},
            "ui": {}, "categories": {}, "items": {}}
    if os.path.exists(path):
        try:
            old = json.load(open(path, encoding="utf-8"))
            pack["meta"].update(old.get("meta", {}))
            pack["ui"] = old.get("ui", {})
            pack["categories"] = old.get("categories", {})
            pack["items"] = old.get("items", {})
        except Exception as e:  # corrupt file -> start fresh
            print("WARN: could not merge %s (%s)" % (path, e))

    for key, val in sk["ui_spec"].items():
        if key not in pack["ui"]:
            pack["ui"][key] = [""] * len(val) if isinstance(val, list) else ""
        elif isinstance(val, list) and not (
                isinstance(pack["ui"][key], list) and len(pack["ui"][key]) == len(val)):
            pack["ui"][key] = [""] * len(val)
    for c in sk["categories"]:
        pack["categories"].setdefault(c["id"], "")
    for it in sk["items"]:
        entry = pack["items"].setdefault(it["id"], {"name": ""})
        if it["desc"]:
            entry.setdefault("desc", "")
        if it["note"]:
            entry.setdefault("note", "")

    with open(path, "w", encoding="utf-8") as f:
        json.dump(pack, f, ensure_ascii=False, indent=1)
    empties = sum(1 for v in pack["ui"].values()
                  if (isinstance(v, str) and not v.strip()) or
                  (isinstance(v, list) and any(not str(x).strip() for x in v)))
    empties += sum(1 for c in pack["categories"].values() if not str(c).strip())
    empties += sum(1 for v in pack["items"].values()
                   if not str(v.get("name", "")).strip() or
                   ("desc" in v and not str(v.get("desc", "")).strip()) or
                   ("note" in v and not str(v.get("note", "")).strip()))
    print("merged", path, "items:", len(pack["items"]),
          "cats:", len(pack["categories"]), "ui:", len(pack["ui"]),
          "empty slots:", empties)
