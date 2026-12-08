# -*- coding: utf-8 -*-
"""Build tools/skeleton.json from the current menu.

Source of truth for structure: the restaurant's PDF menu
(Downloads/Mega_Pizza_Tamanrasset_Menu.pdf, 3 pages, ~63 items).

Sections are the 5 page groups; categories are the PDF's own headings inside
them; items carry the prices exactly as printed. Size columns map onto the
renderer's keys:

    PDF      L    XL   2XL  3XL      ->   L    XL   XXL  XXXL
    (single price)                      ->   single

Run:  python tools/make_skeleton.py
Then: python tools/make_templates.py   (adds new ids to every pack)
      python tools/build.py            (validates + emits js/data.<code>.js)
"""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))

# ---------------------------------------------------------------- sections --
# order = page order; ui = the ui_spec key holding the translated heading
SECTIONS = [
    {"id": "pizza",   "ui": "secPizza"},
    {"id": "fast",    "ui": "secFast"},
    {"id": "mains",   "ui": "secMains"},
    {"id": "chicken", "ui": "secChicken"},
    {"id": "sides",   "ui": "secSides"},
]

# -------------------------------------------------------------- categories --
# (id, section, English heading as printed in the PDF)
CATEGORIES = [
    ("red-sauce",   "pizza",   "Red Sauce Pizzas"),
    ("white-sauce", "pizza",   "White Sauce Pizzas"),
    ("multi",       "pizza",   "Multi-Section Pizzas"),
    ("souffle",     "fast",    "Soufflé"),
    ("tacos",       "fast",    "Tacos"),
    ("grills",      "mains",   "Grills & Meat"),
    ("platters",    "mains",   "Mega Grill Platters"),
    ("gratins",     "mains",   "Gratins"),
    ("fried",       "chicken", "Fried Chicken"),
    ("salads",      "sides",   "Salads & Sides"),
]

# ------------------------------------------------------------------- items --
# (category, English name, prices)
# prices: {"L","XL","XXL","XXXL"} for pizzas, {"single"} otherwise.
# None = that size column is blank in the PDF (e.g. 8 Flavors has no XL).
S = lambda v: {"single": v}
P = lambda l=None, xl=None, xxl=None, xxxl=None: {
    k: v for k, v in (("L", l), ("XL", xl), ("XXL", xxl), ("XXXL", xxxl))
    if v is not None
}

ITEMS = [
    # -- Red Sauce Pizzas (L / XL / 2XL / 3XL) ------------------------------
    ("red-sauce", "Margherita",       P(450, 800, 1300, 1700)),
    ("red-sauce", "Vegetarian",       P(650, 1100, 1650, 2200)),
    ("red-sauce", "Chicken",          P(600, 1100, 1600, 2200)),
    ("red-sauce", "Tuna",             P(650, 1200, 1700, 2300)),
    ("red-sauce", "Minced meat",      P(700, 1200, 1800, 2300)),
    ("red-sauce", "Merguez",          P(700, 1200, 1800, 2300)),
    ("red-sauce", "Smoked turkey",    P(800, 1400, 2000, 2600)),
    ("red-sauce", "3 cheeses",        P(800, 1400, 1900, 2600)),
    ("red-sauce", "Salmon",           P(900, 1750, 2350, 3000)),

    # -- Multi-Section Pizzas (XL / 2XL / 3XL only) ------------------------
    ("multi", "Royal (1/4)",         P(xl=1700, xxl=2400, xxxl=3300)),
    ("multi", "4 Seasons (1/4)",     P(xl=1200, xxl=1800, xxxl=2500)),
    ("multi", "8 Flavors (1/8)",     P(xxl=2800, xxxl=3400)),

    # -- White Sauce Pizzas (L / XL / 2XL / 3XL) ---------------------------
    ("white-sauce", "Chicken",       P(700, 1300, 1700, 2400)),
    ("white-sauce", "Merguez",       P(700, 1300, 1800, 2400)),
    ("white-sauce", "Minced meat",   P(750, 1300, 1750, 2400)),
    ("white-sauce", "Smoked turkey", P(850, 1400, 2000, 2500)),
    ("white-sauce", "4 cheeses",     P(800, 1400, 2000, 2600)),
    ("white-sauce", "Smoked salmon", P(1000, 1800, 2400, 3100)),

    # -- Soufflé -----------------------------------------------------------
    ("souffle", "Chicken special",   S(700)),
    ("souffle", "Tuna",              S(700)),
    ("souffle", "Minced meat",       S(800)),
    ("souffle", "Liver",             S(800)),
    ("souffle", "Mixed 3 cheeses",   S(800)),
    ("souffle", "Merguez",           S(800)),
    ("souffle", "Milano",            S(850)),

    # -- Tacos -------------------------------------------------------------
    ("tacos", "Chicken",             S(500)),
    ("tacos", "Merguez",             S(600)),
    ("tacos", "Mixed",               S(600)),
    ("tacos", "Minced meat",         S(650)),
    ("tacos", "Liver",               S(650)),
    ("tacos", "Chicken 3 cheeses",   S(650)),
    ("tacos", "Mixed 3 cheeses",     S(650)),
    ("tacos", "Crispy",              S(650)),
    ("tacos", "Minced meat 3 cheeses", S(700)),
    ("tacos", "Smoked turkey",       S(700)),
    ("tacos", "Maxi",                S(1100)),

    # -- Grills & Meat -----------------------------------------------------
    ("grills", "Meat kebab",         S(1300)),
    ("grills", "Chicken kebab",      S(900)),
    ("grills", "Chicken shish tawook", S(1000)),
    ("grills", "Grilled escalope",   S(1000)),
    ("grills", "Cream escalope",     S(1200)),
    ("grills", "Cordon bleu",        S(1400)),
    ("grills", "Meat mahjouqa",      S(1400)),
    ("grills", "Chicken mahjouqa",   S(1000)),
    ("grills", "Entrecôte",          S(1500)),
    ("grills", "Pure meat",          S(2200)),

    # -- Mega Grill Platters ------------------------------------------------
    ("platters", "Mega grill, 1 person",  S(1400)),
    ("platters", "Mega grill, 2 people",  S(2500)),
    ("platters", "Mega grill, 4 people",  S(4500)),

    # -- Gratins -----------------------------------------------------------
    ("gratins", "Chicken gratin",    S(650)),
    ("gratins", "Meat gratin",       S(800)),
    ("gratins", "4 cheeses gratin",  S(900)),

    # -- Fried Chicken -----------------------------------------------------
    ("fried", "Kentaki, 1 person",   S(800)),
    ("fried", "Kentaki, 2 people",   S(800)),
    ("fried", "Kentaki, 4 people",   S(2200)),
    ("fried", "Chicken crunchy",     S(700)),
    ("fried", "Crispy",              S(1000)),
    ("fried", "Cheese bâton",        S(600)),

    # -- Salads & Sides ----------------------------------------------------
    ("salads", "Tuna salad",         S(550)),
    ("salads", "Caesar salad",       S(700)),
    ("salads", "Chef salad",         S(800)),
    ("salads", "Rice",               S(250)),
    ("salads", "Fries",              S(250)),
]

# ----------------------------------------------------------------- ui spec --
# Every key build.py must find translated in every pack. Values are the
# English defaults (also the type marker: a list means "list of N strings").
UI_SPEC = {
    "brandName": "Mega Pizza Tamanghasset",
    "splashWelcome": "Welcome to Mega Pizza Tamanghasset",
    "splashSub": "Hot pizzas, grills and salads in the heart of Tamanrasset",
    "splashMenu": "Browse the Menu",
    "splashMenuSub": "Prices, sizes and the whole list",
    "splashLangLabel": "Choose your language",

    "heroBadge": "Open today · Tamanrasset",
    "heroTitle": "The full menu of <em>Mega Pizza</em>",
    "heroSub": "Red and white sauce pizzas in 4 sizes, soufflé, tacos, grills and salads — all prices in Algerian dinar.",
    "ctaMenu": "Browse the menu",

    "footBlurb": "Pizzas, soufflé, tacos, grills and salads in the heart of Tamanrasset.",
    "footPrice": "All prices in Algerian dinar (DA).",
    "footRights": "All rights reserved.",

    "navMenu": "Menu",
    "navSearchLabel": "Search",
    "navSearch": "Search the menu…",
    "navMore": "More",
    "navContact": "Contact",
    "navHours": "Hours",
    "itemsCount": "{n} items",
    "jumpLoc": "Map",
    "jumpTop": "Top",

    "secPizza": "Pizzas",
    "secFast": "Soufflé & Tacos",
    "secMains": "Main Dishes",
    "secChicken": "Fried Chicken",
    "secSides": "Salads & Sides",

    "searchPlaceholder": "Search pizzas, tacos, grills…",
    "noResults": "No dishes match your search.",
    "priceSuffix": "DA",

    "badgeSpicy": "Spicy",
    "badgePopular": "Popular",
    "soldOut": "Sold out",

    # single ordering control: pick one of the 3 numbers, then dial
    "callBtn": "Call to order",
    "callSheetTitle": "Call to order",
    "callSheetSub": "Choose a number to reach the restaurant",

    "mapEyebrow": "Location",
    "mapTitle": "Find us here",
    "mapGetDirections": "Get directions",

    "resEyebrow": "Reservation",
    "resTitle": "Book a table",
    "resCardTitle": "Contact the restaurant to reserve",
    "resCardText": "Call us to check availability and confirm your reservation.",
    "resCallBtn": "Call to check availability",

    "hoursEyebrow": "Opening hours",
    "hoursTitle": "Hours",
    "hoursToday": "Today",
    "hoursDays": ["Monday", "Tuesday", "Wednesday", "Thursday",
                  "Friday", "Saturday", "Sunday"],

    "contactEyebrow": "Contact",
    "contactTitle": "Contact & social",
    "contactPhones": "Phone",
    "contactEmail": "Email",
    "contactAddress": "Address",
    "contactAddressValue": "Sersouf, Tamanrasset, Algeria",

    "tagline": "Pizza · Grills · Salads",
    "backTop": "Back to top",
    "langLabel": "Language",
    "close": "Close",
}

# --------------------------------------------------------------- restaurant --
# NOTE: no "whatsapp" key — ordering is a plain phone call now.
RESTAURANT = {
    "name": "Mega Pizza Tamanghasset",
    "phones": ["+213657580460", "+213657588960", "+213657587760"],
    "email": "megapizza.tamanghasset@gmail.com",
    "facebook": "https://web.facebook.com/p/Mega-Pizza-Tamanghasset-61583924002552/?_rdc=1&_rdr",
    "instagram": "https://www.instagram.com/megatamanghasset/",
    "hours": [
        {"d": 0, "open": "07:30", "close": "23:30"},
        {"d": 1, "open": "07:30", "close": "23:30"},
        {"d": 2, "open": "07:30", "close": "23:30"},
        {"d": 3, "open": "07:30", "close": "23:30"},
        {"d": 4, "open": "16:00", "close": "23:30"},   # Friday
        {"d": 5, "open": "07:30", "close": "23:30"},
        {"d": 6, "open": "07:30", "close": "23:30"},
    ],
    "mapEmbed": "https://www.openstreetmap.org/export/embed.html?bbox=5.5176%2C22.7865%2C5.5336%2C22.7985&layer=mapnik&marker=22.792492%2C5.525557",
    "mapLink": "https://www.google.com/maps/dir/?api=1&destination=22.792492,5.525557",
}


def slug(name):
    """URL/id-safe slug; keeps latin letters, drops the rest."""
    s = name.lower()
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s or "item"


def main():
    sections = [{"id": s["id"]} for s in SECTIONS]
    categories = [{"id": cid, "section": sec, "source": {"en": title}}
                  for cid, sec, title in CATEGORIES]

    seen = set()
    items = []
    for cat, name, prices in ITEMS:
        iid = "%s--%s" % (cat, slug(name))
        if iid in seen:
            raise SystemExit("duplicate item id: %s" % iid)
        seen.add(iid)
        items.append({
            "id": iid,
            "cat": cat,
            "section": dict((c[0], c[1]) for c in CATEGORIES)[cat],
            "source": {"en": name},
            "prices": prices,
            "desc": "",
            "note": "",
            "badges": [],
            "sheet": "pdf_menu",
        })

    sk = {
        "sections": sections,
        "categories": categories,
        "items": items,
        "ui_spec": UI_SPEC,
        "restaurant": RESTAURANT,
    }

    dest = os.path.join(HERE, "skeleton.json")
    with open(dest, "w", encoding="utf-8", newline="\n") as f:
        json.dump(sk, f, ensure_ascii=False, indent=1)

    # ---- report ----------------------------------------------------------
    per_sec = {}
    for it in items:
        per_sec[it["section"]] = per_sec.get(it["section"], 0) + 1
    print("sections  : %d  %s" % (len(sections), [s["id"] for s in sections]))
    print("categories: %d" % len(categories))
    print("items     : %d" % len(items))
    for s in SECTIONS:
        n = per_sec.get(s["id"], 0)
        cats = [c[0] for c in CATEGORIES if c[1] == s["id"]]
        print("   %-8s %2d items   %s" % (s["id"], n, ", ".join(cats)))
    print("ui keys   : %d" % len(UI_SPEC))
    print("wrote", dest)


if __name__ == "__main__":
    main()
