/* ============================================================
   Mega Pizza Tamanghasset — art.js
   Flat SVG illustrations for the picture menu (view="menu").
   Palette is the same four brand colours as the CSS tokens:
   black / red / yellow / white. Every drawing lives in a
   100x100 viewBox and is returned as inner markup, so the tile
   that hosts it controls the background.

   Usage:  MP_ART.forCategory(catId)  -> svg string
           MP_ART.forSection(secId)   -> svg string (fallback)
   ============================================================ */
(function () {
  "use strict";

  var K = "#0e0e0e";   // black
  var R = "#d62828";   // red
  var Y = "#ffc529";   // yellow
  var W = "#ffffff";   // white

  var OUT = 'stroke="' + K + '" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"';

  function wrap(inner) {
    return '<svg viewBox="0 0 100 100" role="img" aria-hidden="true" focusable="false" ' +
      'xmlns="http://www.w3.org/2000/svg">' + inner + "</svg>";
  }

  function dots(list, fill, r, stroke) {
    return list.map(function (p) {
      return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + r + '" fill="' + fill + '"' +
        (stroke ? ' stroke="' + K + '" stroke-width="' + stroke + '"' : "") + "/>";
    }).join("");
  }

  /* ------------------------------------------------------------ pizza */
  function pizzaRound(kind) {
    var sauce = kind === "sauce" ? R : W;
    var inner = '<circle cx="50" cy="50" r="40" fill="' + Y + '" ' + OUT + "/>";
    inner += '<circle cx="50" cy="50" r="31" fill="' + sauce + '" stroke="' + K +
      '" stroke-width="3"/>';
    if (kind === "creme") {
      inner += dots([[39, 38], [61, 40], [50, 52], [37, 61], [63, 60], [49, 71]], K, 3.4);
    } else if (kind === "sauce") {
      inner += dots([[39, 38], [61, 40], [50, 52], [37, 61], [63, 60], [49, 71]], W, 5);
    } else {
      inner += dots([[39, 37], [62, 39], [50, 51], [37, 62], [63, 61], [49, 72]], R, 5.4, 2);
      if (kind === "extra") inner += plusBadge(80, 76);
    }
    return inner;
  }

  function pizzaSlice() {
    return '<path d="M50 10L88 82H12Z" fill="' + Y + '" ' + OUT + "/>" +
      '<path d="M50 26L76 74H24Z" fill="' + W + '" stroke="' + K + '" stroke-width="3" stroke-linejoin="round"/>' +
      dots([[44, 46], [59, 56], [41, 64]], R, 5.4, 2);
  }

  /* ------------------------------------------------------------ fast food */
  function taco() {
    return '<path d="M10 46a40 40 0 0 0 80 0z" fill="' + Y + '" ' + OUT + "/>" +
      '<path d="M18 44h64" stroke="' + R + '" stroke-width="12" stroke-linecap="round"/>' +
      '<path d="M27 38h46" stroke="' + W + '" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M10 46h80" stroke="' + K + '" stroke-width="3.5" stroke-linecap="round"/>';
  }

  function fries() {
    return '<rect x="33" y="14" width="10" height="36" rx="5" fill="' + Y + '" stroke="' + K + '" stroke-width="3"/>' +
      '<rect x="45" y="8" width="10" height="42" rx="5" fill="' + Y + '" stroke="' + K + '" stroke-width="3"/>' +
      '<rect x="57" y="16" width="10" height="34" rx="5" fill="' + Y + '" stroke="' + K + '" stroke-width="3"/>' +
      '<path d="M24 46h52l-6 38H30z" fill="' + R + '" ' + OUT + "/>" +
      '<path d="M31 62h38" stroke="' + W + '" stroke-width="4.5" stroke-linecap="round"/>';
  }

  function crepeCone() {
    return '<path d="M28 88L50 26l22 62z" fill="' + Y + '" ' + OUT + "/>" +
      '<ellipse cx="50" cy="27" rx="23" ry="10" fill="' + W + '" ' + OUT + "/>" +
      dots([[41, 25], [52, 30], [60, 23]], R, 4.4, 2);
  }

  function crescent(badge) {
    var s = '<path d="M72 24a34 34 0 1 0 0 52" fill="none" stroke="' + K +
      '" stroke-width="17" stroke-linecap="round"/>' +
      '<path d="M72 24a34 34 0 1 0 0 52" fill="none" stroke="' + Y +
      '" stroke-width="10" stroke-linecap="round"/>';
    if (badge) s += plusBadge(72, 74);
    return s;
  }

  function plusBadge(cx, cy) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="15" fill="' + R + '" stroke="' + K + '" stroke-width="3.5"/>' +
      '<path d="M' + cx + ' ' + (cy - 7) + 'v14M' + (cx - 7) + ' ' + cy + 'h14" stroke="' + W +
      '" stroke-width="4.5" stroke-linecap="round"/>';
  }

  /* ------------------------------------------------------------ sweets */
  function bowlSweet() {
    return dots([[36, 40], [54, 36], [68, 43]], R, 6, 2.5) +
      '<path d="M14 48a36 36 0 0 0 72 0z" fill="' + W + '" ' + OUT + "/>" +
      '<ellipse cx="50" cy="48" rx="36" ry="10" fill="' + Y + '" stroke="' + K + '" stroke-width="3.5"/>' +
      dots([[36, 46], [54, 50], [66, 44]], K, 3.4);
  }

  function puddingCup() {
    return '<path d="M28 40h44l-5 42a7 7 0 0 1-7 6H40a7 7 0 0 1-7-6z" fill="' + W + '" ' + OUT + "/>" +
      '<path d="M33 58h34" stroke="' + Y + '" stroke-width="10" stroke-linecap="round"/>' +
      '<ellipse cx="50" cy="40" rx="22" ry="7.5" fill="' + Y + '" stroke="' + K + '" stroke-width="3.5"/>' +
      '<path d="M50 30v-8" stroke="' + K + '" stroke-width="3.5" stroke-linecap="round"/>' +
      '<circle cx="50" cy="28" r="7" fill="' + R + '" stroke="' + K + '" stroke-width="3"/>';
  }

  function cookie() {
    return '<circle cx="50" cy="50" r="34" fill="' + Y + '" ' + OUT + "/>" +
      dots([[38, 38], [60, 36], [66, 56], [46, 52], [34, 60], [54, 68]], K, 4.6);
  }

  function cakeSlice() {
    return '<path d="M16 80L50 18l34 62z" fill="' + Y + '" ' + OUT + "/>" +
      '<path d="M29 57h42" stroke="' + R + '" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M22 70h56" stroke="' + R + '" stroke-width="7" stroke-linecap="round"/>' +
      '<circle cx="50" cy="15" r="7" fill="' + R + '" stroke="' + K + '" stroke-width="3"/>' +
      '<path d="M50 8V2" stroke="' + W + '" stroke-width="3.5" stroke-linecap="round"/>';
  }

  function cakeWhole() {
    return '<path d="M18 80V54a32 25 0 0 1 64 0v26z" fill="' + Y + '" ' + OUT + "/>" +
      '<path d="M23 66h54" stroke="' + R + '" stroke-width="9" stroke-linecap="round"/>' +
      dots([[35, 56], [50, 50], [65, 56]], W, 4.4, 2) +
      '<circle cx="50" cy="32" r="8" fill="' + R + '" stroke="' + K + '" stroke-width="3"/>' +
      '<path d="M50 24v-9" stroke="' + W + '" stroke-width="3.5" stroke-linecap="round"/>';
  }

  /* ------------------------------------------------------------ desserts */
  function waffle() {
    return '<rect x="17" y="17" width="66" height="66" rx="15" fill="' + Y + '" ' + OUT + "/>" +
      '<path d="M40 21v58M62 21v58M21 40h58M21 62h58" stroke="' + K + '" stroke-width="3.2" stroke-linecap="round" opacity=".85"/>' +
      '<rect x="41" y="41" width="18" height="18" rx="4" fill="' + W + '" stroke="' + K + '" stroke-width="3"/>';
  }

  function bubbleWaffle() {
    return '<circle cx="50" cy="50" r="35" fill="' + Y + '" ' + OUT + "/>" +
      '<g fill="none" stroke="' + K + '" stroke-width="3">' +
      '<circle cx="50" cy="34" r="8"/><circle cx="36" cy="50" r="8"/><circle cx="64" cy="50" r="8"/>' +
      '<circle cx="50" cy="64" r="8"/><circle cx="40" cy="40" r="6"/><circle cx="60" cy="60" r="6"/>' +
      '<circle cx="60" cy="40" r="6"/><circle cx="40" cy="60" r="6"/></g>';
  }

  function pancakeStack() {
    return '<ellipse cx="50" cy="74" rx="37" ry="13" fill="' + Y + '" ' + OUT + "/>" +
      '<ellipse cx="50" cy="60" rx="37" ry="13" fill="' + Y + '" ' + OUT + "/>" +
      '<ellipse cx="50" cy="46" rx="37" ry="13" fill="' + Y + '" ' + OUT + "/>" +
      '<path d="M13 46a37 13 0 0 1 74 0z" fill="' + R + '" stroke="' + K + '" stroke-width="3"/>' +
      '<rect x="41" y="26" width="18" height="13" rx="3" fill="' + W + '" stroke="' + K + '" stroke-width="3"/>' +
      '<circle cx="50" cy="18" r="6.5" fill="' + R + '" stroke="' + K + '" stroke-width="3"/>';
  }

  function crepeRoll() {
    return '<ellipse cx="50" cy="76" rx="40" ry="12" fill="' + W + '" ' + OUT + "/>" +
      '<rect x="22" y="40" width="56" height="32" rx="16" fill="' + Y + '" ' + OUT + "/>" +
      '<path d="M78 56a9 9 0 1 0-9 9" fill="none" stroke="' + K + '" stroke-width="3.4" stroke-linecap="round"/>' +
      dots([[34, 46], [46, 44]], R, 4.4, 2);
  }

  function dessertGlass() {
    return '<path d="M30 34h40l-4 46a7 7 0 0 1-7 6H41a7 7 0 0 1-7-6z" fill="' + W + '" ' + OUT + "/>" +
      '<path d="M36 70h28" stroke="' + R + '" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M34 56h32" stroke="' + Y + '" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M33 42h34" stroke="' + K + '" stroke-width="6" stroke-linecap="round"/>' +
      '<circle cx="50" cy="27" r="9" fill="' + W + '" stroke="' + K + '" stroke-width="3.5"/>' +
      '<circle cx="50" cy="24" r="3.4" fill="' + R + '"/>';
  }

  function fruitBowl() {
    return '<circle cx="34" cy="42" r="11" fill="' + R + '" stroke="' + K + '" stroke-width="3"/>' +
      '<circle cx="55" cy="37" r="12" fill="' + Y + '" stroke="' + K + '" stroke-width="3"/>' +
      '<circle cx="71" cy="45" r="10" fill="' + R + '" stroke="' + K + '" stroke-width="3"/>' +
      '<circle cx="47" cy="47" r="9" fill="' + W + '" stroke="' + K + '" stroke-width="3"/>' +
      '<path d="M14 50a36 36 0 0 0 72 0z" fill="' + W + '" ' + OUT + "/>" +
      '<ellipse cx="50" cy="50" rx="36" ry="9" fill="none" stroke="' + K + '" stroke-width="3.5"/>';
  }

  function milkshake() {
    return '<path d="M64 12L55 34" stroke="' + R + '" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M32 36h36l-4 48a7 7 0 0 1-7 6H43a7 7 0 0 1-7-6z" fill="' + W + '" ' + OUT + "/>" +
      '<path d="M35 54h30l-2 30H37z" fill="' + R + '"/>' +
      '<ellipse cx="50" cy="36" rx="18" ry="7.5" fill="' + W + '" stroke="' + K + '" stroke-width="3.5"/>' +
      '<circle cx="43" cy="25" r="7" fill="' + R + '" stroke="' + K + '" stroke-width="3"/>';
  }

  function brownie() {
    return '<rect x="21" y="34" width="58" height="42" rx="8" fill="' + K + '" stroke="' + W + '" stroke-width="3.5"/>' +
      '<path d="M27 47q11 9 22 0t22 0" fill="none" stroke="' + Y + '" stroke-width="4.5" stroke-linecap="round"/>' +
      '<path d="M27 62q11 9 22 0t22 0" fill="none" stroke="' + W + '" stroke-width="4.5" stroke-linecap="round"/>';
  }

  /* ------------------------------------------------------------ drinks */
  function coffeeCup() {
    return '<ellipse cx="47" cy="82" rx="37" ry="9" fill="' + W + '" ' + OUT + "/>" +
      '<path d="M68 46a13 13 0 0 1 0 22" fill="none" stroke="' + W + '" stroke-width="5.5" stroke-linecap="round"/>' +
      '<path d="M23 38h46v26a15 15 0 0 1-15 15H38a15 15 0 0 1-15-15z" fill="' + W + '" ' + OUT + "/>" +
      '<ellipse cx="46" cy="38" rx="23" ry="7.5" fill="' + K + '" stroke="' + K + '" stroke-width="3"/>' +
      '<path d="M37 26q6-6 0-12M53 26q6-6 0-12" fill="none" stroke="' + W + '" stroke-width="3.5" stroke-linecap="round"/>';
  }

  function teacup() {
    return '<ellipse cx="48" cy="78" rx="39" ry="10" fill="' + W + '" ' + OUT + "/>" +
      '<path d="M71 48a12 12 0 0 1 0 20" fill="none" stroke="' + W + '" stroke-width="5.5" stroke-linecap="round"/>' +
      '<path d="M21 44h52v18a17 17 0 0 1-17 17H38a17 17 0 0 1-17-17z" fill="' + W + '" ' + OUT + "/>" +
      '<ellipse cx="47" cy="44" rx="26" ry="7.5" fill="' + Y + '" stroke="' + K + '" stroke-width="3.5"/>' +
      '<path d="M36 30q6-6 0-12" fill="none" stroke="' + W + '" stroke-width="3.5" stroke-linecap="round"/>';
  }

  function tallDrink(lime) {
    var s = '<path d="M62 12L55 40" stroke="' + R + '" stroke-width="6.5" stroke-linecap="round"/>' +
      '<path d="M32 26h36v54a9 9 0 0 1-9 9H41a9 9 0 0 1-9-9z" fill="' + W + '" ' + OUT + "/>" +
      '<path d="M34 44h32v36a7 7 0 0 1-7 7H41a7 7 0 0 1-7-7z" fill="' + Y + '"/>' +
      '<rect x="38" y="48" width="13" height="13" rx="3" fill="' + W + '" stroke="' + K + '" stroke-width="2.6"/>' +
      '<path d="M56 42q9-9 15-3" fill="none" stroke="' + K + '" stroke-width="3.2" stroke-linecap="round"/>';
    if (lime) {
      s += '<circle cx="70" cy="30" r="10" fill="' + R + '" stroke="' + K + '" stroke-width="3"/>' +
        '<path d="M70 20v20M60 30h20" stroke="' + W + '" stroke-width="2.6"/>';
    } else {
      s += '<ellipse cx="50" cy="26" rx="18" ry="7.5" fill="' + W + '" stroke="' + K + '" stroke-width="3.5"/>' +
        '<circle cx="50" cy="23" r="3.4" fill="' + R + '"/>';
    }
    return s;
  }

  function cocktail() {
    return '<path d="M20 30h60L50 58v22M38 82h24" fill="none" stroke="' + W +
      '" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M26 36h48L50 56z" fill="' + R + '" stroke="' + K + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M74 18v-6" stroke="' + W + '" stroke-width="3.4" stroke-linecap="round"/>' +
      '<circle cx="74" cy="26" r="8" fill="' + Y + '" stroke="' + K + '" stroke-width="3"/>';
  }

  function juiceGlass() {
    return '<path d="M66 12L57 36" stroke="' + Y + '" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M30 30h40l-5 52a7 7 0 0 1-7 6H42a7 7 0 0 1-7-6z" fill="' + W + '" ' + OUT + "/>" +
      '<path d="M34 46h32l-3 36H37z" fill="' + Y + '"/>' +
      '<circle cx="70" cy="32" r="11" fill="' + R + '" stroke="' + K + '" stroke-width="3"/>' +
      '<path d="M70 21v22M59 32h22" stroke="' + W + '" stroke-width="2.8"/>';
  }

  function sodaCan() {
    return '<rect x="31" y="18" width="38" height="64" rx="9" fill="' + R + '" ' + OUT + "/>" +
      '<rect x="33" y="37" width="34" height="17" fill="' + Y + '"/>' +
      '<rect x="43" y="10" width="14" height="9" rx="3" fill="' + W + '" stroke="' + K + '" stroke-width="3"/>' +
      dots([[42, 64], [57, 70], [50, 61]], W, 4);
  }

  /* ------------------------------------------------------------ registry */
  var PRIMITIVES = {
    pizzaCreme:   function () { return pizzaRound("creme"); },
    pizzaSauce:   function () { return pizzaRound("sauce"); },
    pizzaPepper:  function () { return pizzaRound("pepperoni"); },
    pizzaExtra:   function () { return pizzaRound("extra"); },
    pizzaSlice:   pizzaSlice,
    taco:         taco,
    fries:        fries,
    crepeCone:    crepeCone,
    crepeRoll:    crepeRoll,
    crescent:     function () { return crescent(false); },
    crescentPlus: function () { return crescent(true); },
    bowlSweet:    bowlSweet,
    puddingCup:   puddingCup,
    cookie:       cookie,
    cakeSlice:    cakeSlice,
    cakeWhole:    cakeWhole,
    waffle:       waffle,
    bubbleWaffle: bubbleWaffle,
    pancakeStack: pancakeStack,
    dessertGlass: dessertGlass,
    fruitBowl:    fruitBowl,
    milkshake:    milkshake,
    brownie:      brownie,
    coffeeCup:    coffeeCup,
    teacup:       teacup,
    tallLime:     function () { return tallDrink(true); },
    tallFoam:     function () { return tallDrink(false); },
    cocktail:     cocktail,
    juiceGlass:   juiceGlass,
    sodaCan:      sodaCan
  };

  /* Each category cycles through a small set of drawings that all read as
     the same food, so 332 cards never look like 332 copies of one icon. */
  var BY_CATEGORY = {
    "base-creme-fraiche": ["pizzaCreme", "pizzaSlice", "pizzaPepper"],
    "base-sauce-pizza": ["pizzaSauce", "pizzaSlice", "pizzaPepper"],
    "pizza-speciale": ["pizzaPepper", "pizzaSlice", "pizzaSauce", "pizzaCreme"],
    "menu-supplements-extra-topping": ["pizzaExtra", "pizzaPepper", "pizzaSlice"],

    "souffle": ["crepeCone", "crepeRoll"],
    "tacos": ["taco", "fries"],
    "extras": ["fries", "taco"],

    "kabalino": ["crescent", "cookie"],
    "add-ons-kabalino": ["crescentPlus", "crescent"],
    "sweet-koshari": ["bowlSweet", "puddingCup"],
    "om-ali": ["bowlSweet", "puddingCup"],
    "mahalabia": ["puddingCup", "bowlSweet"],
    "mudallaa": ["puddingCup", "dessertGlass"],
    "sultana": ["cakeSlice", "cakeWhole"],
    "kikat-ahmed": ["cookie", "cakeSlice"],
    "happy-cake": ["cakeWhole", "cakeSlice"],
    "rice-pudding": ["bowlSweet", "puddingCup"],
    "imbalia": ["bowlSweet", "cakeSlice"],
    "cake-boom": ["cakeWhole", "cakeSlice"],
    "qashtouta": ["cakeSlice", "dessertGlass"],
    "faz3at-el-haram": ["cookie", "crescent"],

    "gaufres-waffles": ["waffle", "bubbleWaffle"],
    "crepes": ["crepeRoll", "crepeCone"],
    "pancakes": ["pancakeStack", "waffle"],
    "bubble-waffle": ["bubbleWaffle", "waffle"],
    "cheesecake": ["cakeSlice", "dessertGlass"],
    "tiramisu": ["dessertGlass", "cakeSlice"],
    "salade-de-fruits": ["fruitBowl", "bowlSweet"],
    "gateaux-patisserie": ["cakeSlice", "cakeWhole"],
    "milkshake": ["milkshake", "tallFoam"],
    "mousse": ["dessertGlass", "milkshake"],
    "brownies": ["brownie", "cookie"],

    "mojito": ["tallLime", "juiceGlass"],
    "cafe": ["coffeeCup", "teacup"],
    "cocktails": ["cocktail", "tallLime"],
    "frappuccino": ["tallFoam", "milkshake"],
    "jus-solo": ["juiceGlass", "tallLime"],
    "boisson-chaude": ["coffeeCup", "teacup"],
    "the": ["teacup", "coffeeCup"],
    "boissons": ["sodaCan", "juiceGlass"]
  };

  var BY_SECTION = {
    pizza:    ["pizzaPepper", "pizzaSlice", "pizzaSauce"],
    fast:     ["taco", "fries"],
    sweets:   ["cakeSlice", "cakeWhole", "bowlSweet"],
    desserts: ["waffle", "pancakeStack", "cakeSlice"],
    drinks:   ["juiceGlass", "tallFoam", "coffeeCup"]
  };

  var CACHE = {};

  function draw(key, fn) {
    if (!CACHE[key]) CACHE[key] = wrap(fn());
    return CACHE[key];
  }

  function pick(list, index) {
    var name = list[(index || 0) % list.length];
    return PRIMITIVES[name] ? draw("p:" + name, PRIMITIVES[name]) : "";
  }

  window.MP_ART = {
    forCategory: function (catId, sectionId, index) {
      var list = BY_CATEGORY[catId] || BY_SECTION[sectionId] || BY_SECTION.pizza;
      return pick(list, index);
    },
    forSection: function (sectionId, index) {
      return pick(BY_SECTION[sectionId] || BY_SECTION.pizza, index);
    }
  };
})();
