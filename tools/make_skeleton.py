# -*- coding: utf-8 -*-
"""Build tools/skeleton.json from tools/source_items.json.

The skeleton carries stable ids, structure, prices and source texts.
Language packs (tools/lang_<code>.json) are authored separately per language
and merged by build.py into js/data.<code>.js.
"""
import json, re, os, unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))

def slug(s):
    s = unicodedata.normalize("NFKD", str(s)).encode("ascii", "ignore").decode()
    s = re.sub(r"[^a-zA-Z0-9]+", "-", s).strip("-").lower()
    return s or "x"

# ---- section order & category -> section mapping (source category names) ----
DESSERT_CATS = ["Gaufres (Waffles)", "Crêpes", "Pancakes", "Bubble Waffle", "Cheesecake",
                "Tiramisu", "Salade de Fruits", "Gâteaux Pâtisserie", "Milkshake", "Mousse",
                "Brownies"]
DRINK_CATS = ["Mojito", "Café", "Cocktails", "Frappuccino", "Jus Solo", "Boisson Chaude",
              "Thé", "Boissons"]
PIZZA_CATS = ["Base Crème Fraîche", "Base Sauce Pizza", "Pizza Spéciale",
              "Menu Suppléments (extra topping)"]
FAST_CATS = ["Soufflé", "Tacos", "Extras"]

def section_of(sheet, cat):
    if sheet == "sheet3_pizza":
        return "pizza"
    if sheet == "sheet4_souffle":
        return "fast"
    if sheet == "sheet1_sweets":
        return "sweets"
    return "desserts" if cat in DESSERT_CATS else "drinks"

src = json.load(open(os.path.join(HERE, "source_items.json"), encoding="utf-8"))

categories = {}   # cat_id -> {id, section, name_source, lang}
items = []
seen_ids = {}

# source category names per language (sheet1 has EN+AR, others FR)
S1_CAT_AR = {}
for _r in src["sheet1_sweets"]:
    S1_CAT_AR[_r["cat"]] = _r["cat_ar"]

def add_cat(cat, sheet):
    cid = slug(cat)
    if cid not in categories:
        if sheet == "sheet1_sweets":
            source = {"en": cat, "ar": S1_CAT_AR.get(cat, cat)}
        else:
            source = {"fr": cat}
        categories[cid] = {"id": cid, "section": section_of(sheet, cat),
                           "source": source}
    return cid

def add_item(cat, name, name_en, name_ar, prices, desc, note, sheet):
    cid = add_cat(cat, sheet)
    base = slug(name_en if sheet == "sheet1_sweets" else name)
    iid = "%s--%s" % (cid, base)
    n = seen_ids.get(iid, 0)
    seen_ids[iid] = n + 1
    if n:
        iid = "%s-%d" % (iid, n + 1)
    badges = []
    if desc and "piment fort" in desc:
        badges.append("spicy")
    if "mega" in (name_en or name).lower() or "mega" in name.lower():
        badges.append("popular")
    if sheet == "sheet1_sweets":
        source = {"en": name_en, "ar": name_ar}
    else:
        source = {"fr": name}
    items.append({
        "id": iid, "cat": cid, "section": section_of(sheet, cat),
        "source": source,
        "prices": prices, "desc": desc or "", "note": note or "",
        "badges": badges, "sheet": sheet,
    })

for r in src["sheet1_sweets"]:
    add_item(r["cat"], r["name"], r["name_en"], r["name"],
             {"single": r["price"]}, "", "", "sheet1_sweets")
for r in src["sheet2_desserts"]:
    add_item(r["cat"], r["name"], None, None,
             {"single": r["price"]}, "", r["note"] or "", "sheet2_desserts")
for r in src["sheet3_pizza"]:
    sizes = {}
    for k, v in (("L", r["L"]), ("XL", r["XL"]), ("XXL", r["XXL"]), ("XXXL", r["XXXL"])):
        if v is not None:
            sizes[k] = v
    add_item(r["cat"], r["name"], None, None, sizes, r["ing"] or "", "", "sheet3_pizza")
for r in src["sheet4_souffle"]:
    add_item(r["cat"], r["name"], None, None,
             {"single": r["price"]}, r["ing"] or "", "", "sheet4_souffle")

# stable section order
SECTION_ORDER = ["pizza", "fast", "sweets", "desserts", "drinks"]
cat_list = sorted(categories.values(),
                  key=lambda c: (SECTION_ORDER.index(c["section"]),
                                 [i for i, it in enumerate(items) if it["cat"] == c["id"]][0]
                                 if any(it["cat"] == c["id"] for it in items) else 0))

# ---- UI specification: key -> English default (arrays stay arrays) ----
UI_SPEC = {
    "brandName": "Mega Pizza Tamanghasset",
    "splashWelcome": "Welcome to Mega Pizza Tamanghasset",
    "splashSub": "Hot pizzas, sweet treats & fresh drinks in the heart of Tamanrasset",
    "splashEnter": "Enter the Menu",
    "splashLangLabel": "Choose your language",
    "heroBadge": "Open today · Tamanrasset",
    "heroTitle": "The full menu of <em>Mega Pizza</em>",
    "heroSub": "Pizzas in 4 sizes, soufflé, tacos, waffles, cakes and fresh drinks — all prices in Algerian dinar.",
    "ctaMenu": "Browse the menu",
    "ctaWhats": "Order on WhatsApp",
    "whatsappHello": "Hello Mega Pizza Tamanghasset! I'd like to order:",
    "footBlurb": "Pizzas, soufflé, tacos, sweets and drinks in the heart of Tamanrasset.",
    "footPrice": "All prices in Algerian dinar (DA).",
    "navMenu": "Menu",
    "jumpLoc": "Map",
    "jumpTop": "Top",
    "navSearchLabel": "Search",
    "navSearch": "Search the menu…",
    "itemsCount": "{n} items",
    "navCart": "Cart",
    "navReviews": "Reviews",
    "navContact": "Contact",
    "navHours": "Hours",
    "secPizza": "Pizzas",
    "secFast": "Soufflé & Tacos",
    "secSweets": "Sweets",
    "secDesserts": "Desserts",
    "secDrinks": "Drinks",
    "searchPlaceholder": "Search pizzas, desserts, drinks…",
    "noResults": "No dishes match your search.",
    "priceSuffix": "DA",
    "badgeSpicy": "Spicy",
    "badgePopular": "Popular",
    "soldOut": "Sold out",
    "addToCart": "Add",
    "chooseSize": "Choose a size",
    "added": "Added ✓",
    "cartTitle": "Your order",
    "cartEmpty": "Your cart is empty.",
    "cartEmptyHint": "Add dishes from the menu to order on WhatsApp.",
    "cartTotal": "Total",
    "cartCheckout": "Order on WhatsApp",
    "cartClear": "Clear cart",
    "cartRemove": "Remove",
    "orderName": "Name",
    "orderNamePh": "Your name",
    "orderPhone": "Phone",
    "orderPhonePh": "Your phone number",
    "orderNotes": "Notes",
    "orderNotesPh": "Allergies, delivery address…",
    "orderSend": "Send order",
    "orderHeader": "New order — Mega Pizza Tamanghasset",
    "orderTotalLabel": "Total",
    "orderInvalid": "Please fill in your name and phone number.",
    "orderEmpty": "Your cart is empty.",
    "orderSuccess": "Order opened in WhatsApp — press send to confirm.",
    "revEyebrow": "Your experiences",
    "revTitle": "Reviews",
    "revEmpty": "No reviews yet",
    "revEmptyDesc": "Verified reviews on taste, service, hygiene and family welcome appear here.",
    "revFormTitle": "Add a community review",
    "revFormIntro": "Share a real visit experience. Reviews may be moderated before publication.",
    "revYourReview": "Your review",
    "revReviewPh": "What did you try, how was the service, and would you recommend it?",
    "revName": "Name",
    "revNamePh": "Your name",
    "revEmail": "Email",
    "revEmailPh": "your@email.com",
    "revNotPublic": "Not shown publicly.",
    "revRating": "Overall rating",
    "revRatings": ["5 – Excellent", "4 – Very good", "3 – Good", "2 – Fair", "1 – Poor"],
    "revPublish": "Publish review",
    "revSent": "Opening your email app…",
    "revThanks": "Thank you!",
    "revThanksDesc": "Your review is ready. Send it to the restaurant and it will appear on this page once approved.",
    "revSend": "Send my review by email",
    "revAgain": "Write another review",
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
    "hoursDays": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    "contactEyebrow": "Contact",
    "contactTitle": "Contact & social",
    "contactPhones": "Phone",
    "contactEmail": "Email",
    "contactAddress": "Address",
    "contactAddressValue": "Sersouf, Tamanrasset, Algeria",
    "tagline": "Pizza · Desserts · Drinks",
    "footRights": "All rights reserved.",
    "backTop": "Back to top",
    "langLabel": "Language",
    "close": "Close",
}

# hours: day index 0=Monday .. 6=Sunday (user-provided)
HOURS = [
    {"d": 0, "open": "07:30", "close": "23:30"},
    {"d": 1, "open": "07:30", "close": "23:30"},
    {"d": 2, "open": "07:30", "close": "23:30"},
    {"d": 3, "open": "07:30", "close": "23:30"},
    {"d": 4, "open": "16:00", "close": "23:30"},
    {"d": 5, "open": "07:30", "close": "23:30"},
    {"d": 6, "open": "07:30", "close": "23:30"},
]

skeleton = {
    "sections": [{"id": s} for s in SECTION_ORDER],
    "categories": cat_list,
    "items": items,
    "ui_spec": UI_SPEC,
    "restaurant": {
        "name": "Mega Pizza Tamanghasset",
        "whatsapp": "213657580460",
        "phones": ["+213657580460", "+213657588960", "+213657587760"],
        "email": "megapizza.tamanghasset@gmail.com",
        "facebook": "https://web.facebook.com/p/Mega-Pizza-Tamanghasset-61583924002552/?_rdc=1&_rdr",
        "instagram": "https://www.instagram.com/megatamanghasset/",
        "hours": HOURS,
        "mapEmbed": "https://www.openstreetmap.org/export/embed.html?bbox=5.5176%2C22.7865%2C5.5336%2C22.7985&layer=mapnik&marker=22.792492%2C5.525557",
        "mapLink": "https://www.google.com/maps/dir/?api=1&destination=22.792492%2C5.525557",
    },
}

with open(os.path.join(HERE, "skeleton.json"), "w", encoding="utf-8") as f:
    json.dump(skeleton, f, ensure_ascii=False, indent=1)

print("items:", len(items), "categories:", len(cat_list),
      "ui keys:", len(UI_SPEC))
for s in SECTION_ORDER:
    cs = [c["id"] for c in cat_list if c["section"] == s]
    print(" ", s, len(cs), cs)
