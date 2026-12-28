/* ==========================================================================
   Vedic Chants — Accurate 18-Script Telugu-to-Indic & Roman Transliterator
   Fixes Grantha (U+11300) & Modi (U+11600) supplementary-plane codepoints,
   Tamil consonant folding, Gurmukhi/Bengali/Assamese specifics, and Sinhala.
   ========================================================================== */

window.VEDIC_LANGUAGES = [
  { code: "telugu",     native: "తెలుగు",          eng: "Telugu" },
  { code: "devanagari", native: "संस्कृत / हिन्दी", eng: "Sanskrit / Hindi" },
  { code: "iast",       native: "English (IAST)",   eng: "Diacritics" },
  { code: "roman",      native: "English (Simple)", eng: "Easy Read" },
  { code: "tamil",      native: "தமிழ்",            eng: "Tamil" },
  { code: "kannada",    native: "ಕನ್ನಡ",            eng: "Kannada" },
  { code: "malayalam",  native: "മലയാളം",           eng: "Malayalam" },
  { code: "gujarati",   native: "ગુજરાતી",          eng: "Gujarati" },
  { code: "bengali",    native: "বাংলা",            eng: "Bengali" },
  { code: "oriya",      native: "ଓଡ଼ିଆ",             eng: "Odia" },
  { code: "gurmukhi",   native: "ਪੰਜਾਬੀ",           eng: "Punjabi" },
  { code: "assamese",   native: "অসমীয়া",          eng: "Assamese" },
  { code: "marathi",    native: "मराठी",            eng: "Marathi" },
  { code: "nepali",     native: "नेपाली",           eng: "Nepali" },
  { code: "konkani",    native: "कोंकणी",           eng: "Konkani" },
  { code: "sinhala",    native: "සිංහල",            eng: "Sinhala" },
  { code: "grantha",    native: "𑌗𑍍𑌰𑌨𑍍𑌥",          eng: "Grantha" },
  { code: "modi",       native: "𑘦𑘻𑘛𑘲",             eng: "Modi" }
];

window.TELUGU_TO_INDIC = (function () {
  // Standard BMP Indic Unicode block bases (aligned with ISCII/Telugu 0x0C00)
  const BMP_OFFSETS = {
    telugu:     0x0C00,
    devanagari: 0x0900,
    marathi:    0x0900,
    nepali:     0x0900,
    konkani:    0x0900,
    bengali:    0x0980,
    assamese:   0x0980,
    gurmukhi:   0x0A00,
    gujarati:   0x0A80,
    oriya:      0x0B00,
    tamil:      0x0B80,
    kannada:    0x0C80,
    malayalam:  0x0D00,
    grantha:    0x11300 // Supplementary plane — uses String.fromCodePoint()
  };

  // Explicit Modi (U+11600) mapping because Modi layout does not match ISCII offsets
  const MODI_MAP = {
    "అ":"𑘀","ఆ":"𑘁","ఇ":"𑘂","ఈ":"𑘃","ఉ":"𑘄","ఊ":"𑘅","ఋ":"𑘆","ౠ":"𑘇",
    "ఎ":"𑘊","ఏ":"𑘊","ఐ":"𑘋","ఒ":"𑘌","ఓ":"𑘌","ఔ":"𑘍",
    "ా":"𑘰","ి":"𑘱","ీ":"𑘲","ు":"𑘳","ూ":"𑘴","ృ":"𑘵","ౄ":"𑘶",
    "ె":"𑘹","ే":"𑘹","ై":"𑘺","ొ":"𑘻","ో":"𑘻","ౌ":"𑘼","్":"𑘿",
    "ం":"𑘽","ః":"𑘾","ఁ":"𑘽",
    "క":"𑘎","ఖ":"𑘏","గ":"𑘐","ఘ":"𑘑","ఙ":"𑘒",
    "చ":"𑘓","ఛ":"𑘔","జ":"𑘕","ఝ":"𑘖","ఞ":"𑘗",
    "ట":"𑘘","ఠ":"𑘙","డ":"𑘚","ఢ":"𑘛","ణ":"𑘜",
    "త":"𑘝","థ":"𑘞","ద":"𑘟","ధ":"𑘠","న":"𑘡",
    "ప":"𑘢","ఫ":"𑘣","బ":"𑘤","భ":"𑘥","మ":"𑘦",
    "య":"𑘧","ర":"𑘨","ఱ":"𑘨","ల":"𑘩","ళ":"𑘯","వ":"𑘪",
    "శ":"𑘫","ష":"𑘬","స":"𑘭","హ":"𑘮",
    "౦":"𑙐","౧":"𑙑","౨":"𑙒","౩":"𑙓","౪":"𑙔",
    "౫":"𑙕","౬":"𑙖","౭":"𑙗","౮":"𑙘","౯":"𑙙",
    "।":"𑙁","॥":"𑙂"
  };

  const IAST_MAP = {
    "అ":"a","ఆ":"ā","ఇ":"i","ఈ":"ī","ఉ":"u","ఊ":"ū","ఋ":"ṛ","ౠ":"ṝ",
    "ఎ":"e","ఏ":"ē","ఐ":"ai","ఒ":"o","ఓ":"ō","ఔ":"au",
    "ా":"ā","ి":"i","ీ":"ī","ు":"u","ూ":"ū","ృ":"ṛ","ౄ":"ṝ",
    "ె":"e","ే":"ē","ై":"ai","ొ":"o","ో":"ō","ౌ":"au","్":"",
    "ం":"ṃ","ః":"ḥ","ఁ":"m̐","ఽ":"'",
    "క":"ka","ఖ":"kha","గ":"ga","ఘ":"gha","ఙ":"ṅa",
    "చ":"ca","ఛ":"cha","జ":"ja","ఝ":"jha","ఞ":"ña",
    "ట":"ṭa","ఠ":"ṭha","డ":"ḍa","ఢ":"ḍha","ణ":"ṇa",
    "త":"ta","థ":"tha","ద":"da","ధ":"dha","న":"na",
    "ప":"pa","ఫ":"pha","బ":"ba","భ":"bha","మ":"ma",
    "య":"ya","ర":"ra","ఱ":"ṟa","ల":"la","ళ":"ḷa","వ":"va",
    "శ":"śa","ష":"ṣa","స":"sa","హ":"ha",
    "౦":"0","౧":"1","౨":"2","౩":"3","౪":"4","౫":"5","౬":"6","౭":"7","౮":"8","౯":"9",
    "॥":"||","।":"|"
  };

  const SIMPLE_MAP = {
    "అ":"a","ఆ":"aa","ఇ":"i","ఈ":"ee","ఉ":"u","ఊ":"oo","ఋ":"ru","ౠ":"roo",
    "ఎ":"e","ఏ":"e","ఐ":"ai","ఒ":"o","ఓ":"o","ఔ":"au",
    "ా":"aa","ి":"i","ీ":"ee","ు":"u","ూ":"oo","ృ":"ru","ౄ":"roo",
    "ె":"e","ే":"e","ై":"ai","ొ":"o","ో":"o","ౌ":"au","్":"",
    "ం":"m","ః":"h","ఁ":"n","ఽ":"'",
    "క":"ka","ఖ":"kha","గ":"ga","ఘ":"gha","ఙ":"nga",
    "చ":"cha","ఛ":"chha","జ":"ja","ఝ":"jha","ఞ":"nya",
    "ట":"ta","ఠ":"tha","డ":"da","ఢ":"dha","ణ":"na",
    "త":"ta","థ":"tha","ద":"da","ధ":"dha","న":"na",
    "ప":"pa","ఫ":"pha","బ":"ba","భ":"bha","మ":"ma",
    "య":"ya","ర":"ra","ఱ":"ra","ల":"la","ళ":"la","వ":"va",
    "శ":"sha","ష":"sha","స":"sa","హ":"ha",
    "౦":"0","౧":"1","౨":"2","౩":"3","౪":"4","౫":"5","౬":"6","౭":"7","౮":"8","౯":"9",
    "॥":"||","।":"|"
  };

  const SINHALA_MAP = {
    "అ":"අ","ఆ":"ආ","ఇ":"ඉ","ఈ":"ඊ","ఉ":"උ","ఊ":"ඌ","ఋ":"ඍ","ౠ":"ඎ",
    "ఎ":"එ","ఏ":"ඒ","ఐ":"ඓ","ఒ":"ඔ","ఓ":"ඕ","ఔ":"ඖ",
    "ా":"ා","ి":"ි","ీ":"ී","ు":"ු","ూ":"ූ","ృ":"ෘ","ౄ":"ෲ",
    "ె":"ෙ","ే":"ේ","ై":"ෛ","ొ":"ො","ో":"ෝ","ౌ":"ෞ","్":"්",
    "ం":"ං","ః":"ඃ","ఁ":"ං",
    "క":"ක","ఖ":"ඛ","గ":"ග","ఘ":"ඝ","ఙ":"ඞ",
    "చ":"ච","ఛ":"ඡ","జ":"ජ","ఝ":"ඣ","ఞ":"ඤ",
    "ట":"ට","ఠ":"ඨ","డ":"ඩ","ఢ":"ඪ","ణ":"ණ",
    "త":"ත","థ":"ථ","ద":"ද","ధ":"ධ","న":"න",
    "ప":"ප","ఫ":"ඵ","బ":"බ","భ":"භ","మ":"ම",
    "య":"ය","ర":"ර","ఱ":"ර","ల":"ල","ళ":"ළ","వ":"ව",
    "శ":"ශ","ష":"ෂ","స":"ස","హ":"හ"
  };

  const VOWEL_SIGNS = new Set(["ా","ి","ీ","ు","ూ","ృ","ౄ","ె","ే","ై","ొ","ో","ౌ","్"]);

  function mapCharByChar(text, map, stripInherentA) {
    let out = "";
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (map[ch] !== undefined) {
        let val = map[ch];
        if (stripInherentA && val.endsWith("a") && val.length > 1 && VOWEL_SIGNS.has(text[i + 1])) {
          val = val.slice(0, -1);
        }
        out += val;
      } else {
        out += ch;
      }
    }
    return out;
  }

  return function transliterate(text, lang) {
    if (!text || lang === "telugu") return text || "";
    if (lang === "iast") return mapCharByChar(text, IAST_MAP, true);
    if (lang === "roman") return mapCharByChar(text, SIMPLE_MAP, true);
    if (lang === "sinhala") return mapCharByChar(text, SINHALA_MAP, false);
    if (lang === "modi") return mapCharByChar(text, MODI_MAP, false);

    const targetBase = BMP_OFFSETS[lang];
    if (!targetBase) return text;

    const isSouthern = (targetBase === 0x0C80 || targetBase === 0x0D00 || targetBase === 0x0B80);
    let res = "";

    for (let i = 0; i < text.length; i++) {
      const code = text.charCodeAt(i);
      if (code >= 0x0C01 && code <= 0x0C6F) {
        let diff = code - 0x0C00;

        // Normalize short e/o and rra for northern/Grantha scripts
        if (!isSouthern) {
          if (diff === 0x0E) diff = 0x0F; // ఎ -> ए
          if (diff === 0x12) diff = 0x13; // ఒ -> ओ
          if (diff === 0x46) diff = 0x47; // ె -> े
          if (diff === 0x4A) diff = 0x4B; // ొ -> ो
          if (diff === 0x31) diff = 0x30; // ఱ -> र
          if (diff === 0x33 && (targetBase === 0x0980 || targetBase === 0x0A00)) diff = 0x32;
        }

        // Assamese uses U+09F0 (ৰ) for ra instead of Bengali U+09B0 (র)
        if (lang === "assamese" && diff === 0x30) {
          res += "\u09F0";
          continue;
        }

        // Gurmukhi lacks vocalic r (ఋ/ృ), avagraha, and sha/ssa distinctions
        if (targetBase === 0x0A00) {
          if (diff === 0x0B) { res += "ਰਿ"; continue; }
          if (diff === 0x43) { res += "੍ਰਿ"; continue; }
          if (diff === 0x36 || diff === 0x37) diff = 0x38; // శ/ష -> ਸ
          if (diff === 0x3D) { res += "'"; continue; }
        }

        // Tamil folds aspirated/voiced stops into base voiceless consonants
        if (targetBase === 0x0B80) {
          if (diff === 0x0B) { res += "ரு"; continue; }
          if (diff === 0x43) { res += "்ரு"; continue; }
          if (diff === 0x3D) { res += "'"; continue; }
          if (diff === 0x01 || diff === 0x02) { res += "ம்"; continue; }
          if (diff === 0x16 || diff === 0x17 || diff === 0x18) diff = 0x15; // ఖ,గ,ఘ -> க
          if (diff === 0x1B || diff === 0x1D) diff = 0x1A;                  // ఛ,ఝ -> ச
          if (diff === 0x20 || diff === 0x21 || diff === 0x22) diff = 0x1F; // ఠ,డ,ఢ -> ட
          if (diff === 0x25 || diff === 0x26 || diff === 0x27) diff = 0x24; // థ,ద,ధ -> த
          if (diff === 0x2B || diff === 0x2C || diff === 0x2D) diff = 0x2A; // ఫ,బ,భ -> ப
        }

        // Grantha specific vowel/digit adjustments (Grantha lacks 0x66-0x6F digits)
        if (targetBase === 0x11300) {
          if (diff >= 0x66 && diff <= 0x6F) {
            res += String(diff - 0x66);
            continue;
          }
          if (diff === 0x01) diff = 0x01;
          if (diff === 0x46) diff = 0x47;
          if (diff === 0x4A) diff = 0x4B;
        }

        res += String.fromCodePoint(targetBase + diff);
      } else {
        res += text[i];
      }
    }
    return res;
  };
})();
