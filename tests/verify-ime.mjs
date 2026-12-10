import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const sandbox = {};
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(rootDir, "rules-poj.js"), "utf8"), sandbox);
vm.runInContext(fs.readFileSync(path.join(rootDir, "ime-engine.js"), "utf8"), sandbox);

const engine = new sandbox.window.TaigiVietTelexEngine(
  sandbox.window.TAIGI_VIET_TELEX_POJ_RULES
);

function typeSequence(seq) {
  const keys = Array.isArray(seq) ? seq : Array.from(seq);
  let text = "";
  for (const key of keys) {
    const res = engine.apply(text, "", key);
    if (res.matched) {
      text = res.text;
    } else if (key === "BKSP") {
      text = text.slice(0, -1);
    } else if (key !== "TAB") {
      text += key;
    }
  }
  return text;
}

const cases = [
  // Basic tone keys (2=s, 3=f, 5=r, 7=j, 8=j, 9=w, ~=x)
  ["as", "á"],
  ["af", "à"],
  ["ar", "â"],
  ["aj", "ā"],
  ["ahj", "a̍h"],
  ["aw", "ă"],
  ["ax", "ã"],

  // Vowel doubling shortcuts
  ["aa", "â"],
  ["ee", "ê"],
  ["ii", "î"],
  ["uu", "û"],

  // Special letters & consonant shortcuts
  ["oo", "o͘"],
  ["q", "o͘"],
  ["nn", "ⁿ"],
  ["d", "ch"],
  ["D", "Ch"],
  ["x", "chh"],
  ["X", "Chh"],
  ["w", "ṳ"],
  ["v", "o̤"],

  // Double-tap undo / literal letters
  ["fijj", "fij"],
  ["kannn", "kann"],
  ["laww", "law"],
  ["beee", "bee"],
  ["dd", "d"],
  ["xx", "x"],
  ["qq", "q"],
  ["qqq", "qq"],
  ["www", "w"],
  ["wwww", "ww"],
  ["WWW", "W"],
  ["gww", "gw"],
  ["ooo", "oo"],
  ["ad", "ad"],
  ["qu", "qu"],

  // Real Taiwanese POJ words & phrases
  ["Tair-gis", "Tâi-gí"],
  ["Taai-gis", "Tâi-gí"],
  ["Pehj-oej-jij", "Pe̍h-ōe-jī"],
  ["pehj-oej-jij", "pe̍h-ōe-jī"],
  ["oo-as", "o͘-á"],
  ["q-as", "o͘-á"],
  ["sann-langr", "saⁿ-lâng"],
  ["diahj-pngj", "chia̍h-pn̄g"],
  ["mj-sij", "m̄-sī"],
  ["xuf", "chhù"],
  ["duis", "chúi"],
  ["goas", "góa"],
  ["kongs", "kóng"],
  ["tair-oanr", "tâi-oân"],
  ["hos-bor", "hó-bô"],
  ["bej-sais", "bē-sái"],
  ["kiarnn-looj", "kiâⁿ-lō͘"],
  ["phah-jij", "phah-jī"],

  // Tone switching without retyping
  ["asf", "à"],
  ["koasf", "kòa"],
  ["tairj", "tāi"],

  // Entering tone from macron + p/t/k/h
  ["pejh", "pe̍h"],
  ["aajp", "a̍p"],

  // Backspace strips tone mark
  [["k", "o", "a", "s", "BKSP"], "koa"],
  [["t", "a", "i", "r", "BKSP"], "tai"],
  [["p", "e", "h", "j", "BKSP"], "peh"],

  // Hanji TAB conversion is disabled (tâi gí remains POJ)
  [["t", "a", "i", "r", " ", "g", "i", "s", "TAB"], "tâi gí"],

  // Z -> U+0323 (combining dot below) at tone-mark position
  ["az", "a\u0323"],
  ["asz", "á\u0323"],
  ["azs", "á\u0323"],
  ["taiz", "ta\u0323i"],
  ["tairz", "tâ\u0323i"],
  ["taizr", "tâ\u0323i"],
  ["taizrs", "tá\u0323i"], // tone switch preserves U+0323
  ["Tairz-gisz", "Tâ\u0323i-gí\u0323"],
  ["koaz", "ko\u0323a"],
  ["koasz", "kó\u0323a"],
  ["koazs", "kó\u0323a"],
  ["kiaz", "kia\u0323"],
  ["kiauz", "kia\u0323u"],
  ["koaiz", "koa\u0323i"],
  ["oanz", "oa\u0323n"],
  ["oangz", "oa\u0323ng"],
  ["ooz", "o\u0323\u0358"],
  ["oozs", "ó\u0323\u0358"],
  ["oosz", "ó\u0323\u0358"],
  ["qz", "o\u0323\u0358"],
  ["sannz", "sa\u0323ⁿ"],
  ["pngz", "pn\u0323g"],
  ["pngjz", "pn\u0304\u0323g"],
  ["pngzj", "pn\u0304\u0323g"],
  ["mz", "m\u0323"],
  ["mjz", "m\u0304\u0323"],
  ["mzj", "m\u0304\u0323"],
  ["pehz", "pe\u0323h"],
  ["pehjz", "pe\u030D\u0323h"],
  ["pehzj", "pe\u030D\u0323h"],
  ["diahz", "chia\u0323h"],
  ["diahjz", "chia\u030D\u0323h"],
  ["diahzj", "chia\u030D\u0323h"],
  ["oohz", "o\u0323\u0358h"],
  ["oohjz", "o\u030D\u0323\u0358h"],
  ["oehz", "oe\u0323h"],
  ["oahz", "oa\u0323h"],
  ["isz", "í\u0323"],
  ["ifz", "ì\u0323"],
  ["irz", "î\u0323"],
  ["ijz", "ī\u0323"],
  ["ihjz", "i\u030D\u0323h"],
  ["ihzj", "i\u030D\u0323h"],
  ["TAIZ", "TA\u0323I"],
  ["OOZ", "O\u0323\u0358"],

  // Double-tap z -> undo U+0323 & literal z; literal z when no tone target
  ["azz", "az"],
  ["taizz", "taiz"],
  ["tairzz", "tâiz"],
  ["oozz", "o\u0358z"],
  ["z", "z"],
  ["kz", "kz"],
  ["TAIZZ", "TAIZ"],

  // Backspace strips U+0323 first, then tone mark on second Backspace
  [["t", "a", "i", "z", "BKSP"], "tai"],
  [["t", "a", "i", "r", "z", "BKSP"], "tâi"],
  [["t", "a", "i", "r", "z", "BKSP", "BKSP"], "tai"],

  // Double hyphen "--" -> " ·" (space + U+00B7 middle dot)
  ["--", " \u00B7"],
  ["kongs--lair", "kóng \u00B7lâi"],
  ["diahj--lohj-khif", "chia̍h \u00B7lo̍h-khì"],
  ["---", "--"],
  ["----", "---"],
  [["k", "o", "n", "g", "s", "-", "-", "BKSP"], "kóng-"],

  // Uppercase "NN" -> "ᴺ" (U+1D3A) and uppercase nasalized syllables
  ["NN", "\u1D3A"],
  ["NNN", "NN"],
  ["SANN", "SA\u1D3A"],
  ["SANNS", "SÁ\u1D3A"],
  ["SANNs", "SÁ\u1D3A"],
  ["SANNSF", "SÀ\u1D3A"],
  ["SANNSS", "SA\u1D3AS"],
  ["KOANNS", "KÓA\u1D3A"],
  ["SANNZ", "SA\u0323\u1D3A"],
  ["SANNSZ", "SÁ\u0323\u1D3A"],
  ["SANNZS", "SÁ\u0323\u1D3A"],
  [["K", "O", "A", "N", "N", "S", "BKSP"], "KOA\u1D3A"],
];

for (const [input, expected] of cases) {
  const actual = typeSequence(input);
  assert.equal(
    actual,
    expected,
    `Mismatch for ${JSON.stringify(input)}: got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`
  );
}

console.log(`All ${cases.length} taigi_viet_telex v2.0.1 engine test cases passed!`);
