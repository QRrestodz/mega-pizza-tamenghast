# -*- coding: utf-8 -*-
"""Merge the extra UI strings (added after the first template pass) into
every tools/pack_<code>.json. Idempotent — only fills missing keys.
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))

EXTRA = {
    "en": {
        "brandName": "Mega Pizza Tamanghasset",
        "heroBadge": "Open today · Tamanrasset",
        "heroTitle": "The full menu of <em>Mega Pizza</em>",
        "heroSub": "Pizzas in 4 sizes, soufflé, tacos, waffles, cakes and fresh drinks — all prices in Algerian dinar.",
        "ctaMenu": "Browse the menu",
        "ctaWhats": "Order on WhatsApp",
        "whatsappHello": "Hello Mega Pizza Tamanghasset! I'd like to order:",
        "footBlurb": "Pizzas, soufflé, tacos, sweets and drinks in the heart of Tamanrasset.",
        "footPrice": "All prices in Algerian dinar (DA).",
        "navSearchLabel": "Search",
        "itemsCount": "{n} items",
    },
    "fr": {
        "brandName": "Mega Pizza Tamanghasset",
        "heroBadge": "Ouvert aujourd'hui · Tamanrasset",
        "heroTitle": "Toute la carte de <em>Mega Pizza</em>",
        "heroSub": "Pizzas en 4 tailles, soufflés, tacos, gaufres, gâteaux et boissons fraîches — tous les prix en dinar algérien.",
        "ctaMenu": "Voir la carte",
        "ctaWhats": "Commander sur WhatsApp",
        "whatsappHello": "Bonjour Mega Pizza Tamanghasset ! Je voudrais commander :",
        "footBlurb": "Pizzas, soufflés, tacos, gâteaux et boissons au cœur de Tamanrasset.",
        "footPrice": "Prix en dinar algérien (DA).",
        "navSearchLabel": "Rechercher",
        "itemsCount": "{n} articles",
    },
    "es": {
        "brandName": "Mega Pizza Tamanghasset",
        "heroBadge": "Abierto hoy · Tamanrasset",
        "heroTitle": "El menú completo de <em>Mega Pizza</em>",
        "heroSub": "Pizzas en 4 tamaños, soufflé, tacos, waffles, pasteles y bebidas frescas — todos los precios en dinar argelino.",
        "ctaMenu": "Ver el menú",
        "ctaWhats": "Pedir por WhatsApp",
        "whatsappHello": "¡Hola Mega Pizza Tamanghasset! Quisiera pedir:",
        "footBlurb": "Pizzas, soufflé, tacos, postres y bebidas en el corazón de Tamanrasset.",
        "footPrice": "Todos los precios en dinar argelino (DA).",
        "navSearchLabel": "Buscar",
        "itemsCount": "{n} artículos",
    },
    "ar": {
        "brandName": "ميغا بيتزا تمنغست",
        "heroBadge": "مفتوح اليوم · تمنغست",
        "heroTitle": "القائمة الكاملة لـ<em>ميغا بيتزا</em>",
        "heroSub": "بيتزا بأربعة أحجام، سوفليه، تاكو، وافل، كيك ومشروبات طازجة — جميع الأسعار بالدينار الجزائري.",
        "ctaMenu": "تصفح القائمة",
        "ctaWhats": "اطلب عبر واتساب",
        "whatsappHello": "مرحبًا ميغا بيتزا تمنغست! أود أن أطلب:",
        "footBlurb": "بيتزا وسوفليه وتاكو وحلويات ومشروبات في قلب تمنغست.",
        "footPrice": "جميع الأسعار بالدينار الجزائري (دج).",
        "navSearchLabel": "بحث",
        "itemsCount": "{n} صنف",
    },
}

for code, kv in EXTRA.items():
    path = os.path.join(HERE, "pack_%s.json" % code)
    if not os.path.exists(path):
        print("skip %s (not created yet)" % path)
        continue
    pack = json.load(open(path, encoding="utf-8"))
    added = 0
    for k, v in kv.items():
        cur = pack.get("ui", {}).get(k)
        if not cur or (isinstance(cur, str) and not cur.strip()):
            pack.setdefault("ui", {})[k] = v
            added += 1
    with open(path, "w", encoding="utf-8") as f:
        json.dump(pack, f, ensure_ascii=False, indent=1)
    print("%s: filled %d extra ui keys (total ui %d)" % (code, added, len(pack.get("ui", {}))))
