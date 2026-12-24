const u = (s) =>
  s.replace(/\\u([0-9a-fA-F]{4})/g, (_, h) =>
    String.fromCharCode(parseInt(h, 16)),
  );

function getStandardSubjectOrder(subObj) {
  const t = String(subObj?.title || subObj?.name || "")
    .trim()
    .toLowerCase();
  const is2nd = new RegExp(
    u(
      "\২\য়|\দ\্\ব\ি\ত\ী\য়|2nd|grammar|composition|\ব\্\য\া\ক\র\ণ|\ন\ি\র\্\ম\ি\ত\ি",
    ),
    "i",
  ).test(t);
  const isDruto = new RegExp(u("\আ\ন\ন\্\দ\প\া\ঠ|\দ\্\র\ু\ত"), "i").test(t);

  const rules = [
    [
      new RegExp(u("\স\া\হ\ি\ত\্\য \ক\ণ\ি\ক\া|\ব\া\ং\ল\া|bangla"), "i"),
      isDruto ? 14 : is2nd ? 12 : 10,
    ],
    [new RegExp(u("\ই\ং\র\ে\জ\ি|english"), "i"), is2nd ? 22 : 20],
    [new RegExp(u("\উ\চ\্\চ\ত\র \গ\ণ\ি\ত|higher math"), "i"), is2nd ? 36 : 35],
    [new RegExp(u("\গ\ণ\ি\ত|math"), "i"), 30],
    [new RegExp(u("\প\দ\া\র\্\থ|physics"), "i"), is2nd ? 42 : 40],
    [new RegExp(u("\র\স\া\য়\ন|chemistry"), "i"), is2nd ? 46 : 45],
    [
      new RegExp(u("\জ\ী\ব\ব\ি\জ\্\ঞ\া\ন|biology|\উ\দ\্\ভ\ি\দ|\প\্\র\া\ণ\ি"), "i"),
      is2nd ? 52 : 50,
    ],
    [new RegExp(u("\ব\ি\জ\্\ঞ\া\ন|science"), "i"), 55],
    [new RegExp(u("\ত\থ\্\য \ও \য\ো\গ\া\য\ো\গ|\\bict\\b"), "i"), 60],
    [
      new RegExp(
        u(
          "\ব\া\ং\ল\া\দ\ে\শ \ও \ব\ি\শ\্\ব\প\র\ি\চ\য়|\স\া\ধ\া\র\ণ \জ\্\ঞ\া\ন|\\bgk\\b",
        ),
        "i",
      ),
      70,
    ],
    [new RegExp(u("\ই\স\ল\া\ম"), "i"), 80],
    [new RegExp(u("\হ\ি\ন\্\দ\ু"), "i"), 82],
    [new RegExp(u("\খ\্\র\ি\ষ\্\ট|\খ\্\র\ী\ষ\্\ট"), "i"), 84],
    [new RegExp(u("\ব\ৌ\দ\্\ধ"), "i"), 86],
    [new RegExp(u("\ক\ৃ\ষ\ি|agriculture"), "i"), 90],
    [new RegExp(u("\গ\া\র\্\হ\স\্\থ\্\য|home"), "i"), 92],
    [new RegExp(u("\শ\া\র\ী\র\ি\ক"), "i"), 95],
    [new RegExp(u("\ক\র\্\ম \ও \জ\ী\ব\ন\ম\ু\খ\ী"), "i"), 98],
    [new RegExp(u("\চ\া\র\ু"), "i"), 100],
    [
      new RegExp(u("\হ\ি\স\া\ব\ব\ি\জ\্\ঞ\া\ন|accounting"), "i"),
      is2nd ? 112 : 110,
    ],
    [
      new RegExp(u("\ব\্\য\ব\স\া\য়|management|\উ\দ\্\য\ো\গ"), "i"),
      is2nd ? 116 : 115,
    ],
    [new RegExp(u("\ফ\ি\ন\্\য\া\ন\্\স|finance"), "i"), is2nd ? 122 : 120],
    [new RegExp(u("\উ\ৎ\প\া\দ\ন|marketing"), "i"), is2nd ? 126 : 125],
    [new RegExp(u("\ই\ত\ি\হ\া\স|history"), "i"), is2nd ? 132 : 130],
    [new RegExp(u("\প\ৌ\র\ন\ী\ত\ি|civics"), "i"), is2nd ? 136 : 135],
    [new RegExp(u("\অ\র\্\থ\ন\ী\ত\ি|economics"), "i"), is2nd ? 142 : 140],
    [new RegExp(u("\য\ু\ক\্\ত\ি\ব\ি\দ\্\য\া|logic"), "i"), is2nd ? 146 : 145],
    [
      new RegExp(u("\স\ম\া\জ|sociology|\ভ\ূ\গ\ো\ল|geography"), "i"),
      is2nd ? 152 : 150,
    ],
  ];

  for (const [rx, rank] of rules) {
    if (rx.test(t)) return rank;
  }
  return typeof subObj?.order === "number" ? subObj.order + 200 : 500;
}

export function compareSubjectsStandard(a, b) {
  const diff = getStandardSubjectOrder(a) - getStandardSubjectOrder(b);
  if (diff !== 0) return diff;
  return String(a?.title || a?.name || "").localeCompare(
    String(b?.title || b?.name || ""),
    "bn",
  );
}
