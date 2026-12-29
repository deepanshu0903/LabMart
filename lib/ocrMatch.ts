// Finds lab tests inside text read from a prescription (printed or handwritten).
// Kept simple on purpose: plain functions and plain dictionaries.
//
// findTestsInText(text, allTests) returns:
//   matches     -> tests from allTests that were found in the text
//   unavailable -> things the prescription asks for that are NOT in our test list
//                  (for example "MRI Neck" if we have no MRI Neck test)

// Other names doctors write -> exact test name in our list.
// A line is used only if the test name really exists in allTests.
const SYNONYMS: Record<string, string> = {
  "cbp": "Complete Blood Count (CBC)",
  "complete blood picture": "Complete Blood Count (CBC)",
  "hemogram": "Complete Blood Count (CBC)",
  "haemogram": "Complete Blood Count (CBC)",
  "haemoglobin": "Hemoglobin",
  "hb": "Hemoglobin",
  "hgb": "Hemoglobin",
  "platelets": "Platelet Count",
  "fasting sugar": "Fasting Blood Sugar (FBS)",
  "fasting blood glucose": "Fasting Blood Sugar (FBS)",
  "fasting glucose": "Fasting Blood Sugar (FBS)",
  "pp sugar": "Post Prandial Blood Sugar (PPBS)",
  "post prandial sugar": "Post Prandial Blood Sugar (PPBS)",
  "post prandial glucose": "Post Prandial Blood Sugar (PPBS)",
  "random sugar": "Random Blood Sugar (RBS)",
  "random blood glucose": "Random Blood Sugar (RBS)",
  "glycosylated hemoglobin": "HbA1c",
  "glycosylated haemoglobin": "HbA1c",
  "glycated hemoglobin": "HbA1c",
  "a1c": "HbA1c",
  "hba1c": "HbA1c",
  "liver function": "Liver Function Test (LFT)",
  "kidney function": "Kidney Function Test (KFT)",
  "renal function": "Renal Function Test (RFT)",
  "creatinine": "Serum Creatinine",
  "urea": "Blood Urea",
  "sgot": "SGOT / AST",
  "ast": "SGOT / AST",
  "sgpt": "SGPT / ALT",
  "alt": "SGPT / ALT",
  "lipid": "Lipid Profile",
  "lipid panel": "Lipid Profile",
  "vit d": "Vitamin D",
  "vitamin d3": "Vitamin D",
  "25 oh vitamin d": "Vitamin D",
  "vit b12": "Vitamin B12",
  "urine routine": "Urine Routine Examination",
  "urine r m": "Urine Routine Examination",
  "urine re": "Urine Routine Examination",
  "electrocardiogram": "ECG",
  "ekg": "ECG",
  "2d echo": "Echocardiogram",
  "tread mill test": "TMT",
  "treadmill test": "TMT",
};

// Words doctors use for an MRI body part -> the part name used in our test names ("MRI <part>").
const MRI_PARTS: Record<string, string> = {
  "head": "Brain",
  "brain": "Brain",
  "neck": "Neck",
  "chest": "Chest",
  "thorax": "Chest",
  "abdomen": "Abdomen",
  "abdominal": "Abdomen",
  "pelvis": "Pelvis",
  "pelvic": "Pelvis",
  "spine": "Spine",
  "spinal": "Spine",
  "cervical": "Spine",
  "dorsal": "Spine",
  "lumbar": "Spine",
  "lumbosacral": "Spine",
  "knee": "Knee",
  "shoulder": "Shoulder",
};

// lower case, only letters and numbers, single spaces
function clean(text: string): string {
  return (text || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

// Is the whole phrase present as whole words?
function hasPhrase(cleanText: string, phrase: string): boolean {
  return (" " + cleanText + " ").includes(" " + phrase + " ");
}

// Number of single-letter edits between two words (small, simple version)
function editDistance(a: string, b: string): number {
  const row: number[] = [];
  for (let j = 0; j <= b.length; j++) row.push(j);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = row[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return row[b.length];
}

// Handwriting/OCR often makes one-letter mistakes (e.g. "hemoglobln").
// Only for single long words, so short names never match by accident.
function hasPhraseWithTypo(cleanText: string, phrase: string): boolean {
  if (hasPhrase(cleanText, phrase)) return true;
  if (phrase.includes(" ") || phrase.length < 7) return false;
  const words = cleanText.split(" ");
  for (const word of words) {
    if (Math.abs(word.length - phrase.length) <= 1 && editDistance(word, phrase) <= 1) return true;
  }
  return false;
}

// All phrases that can stand for one test name.
// "Complete Blood Count (CBC)" -> ["complete blood count", "cbc"]
// "SGOT / AST"                 -> ["sgot", "ast"]
function phrasesForTest(testName: string): string[] {
  const phrases: string[] = [];
  const brackets = testName.match(/\(([^)]+)\)/);
  const withoutBrackets = testName.replace(/\([^)]*\)/g, " ");
  for (const part of withoutBrackets.split("/")) {
    const c = clean(part);
    if (c) phrases.push(c);
  }
  if (brackets && brackets[1]) {
    const c = clean(brackets[1]);
    if (c) phrases.push(c);
  }
  return phrases;
}

export function findTestsInText(text: string, allTests: any[]) {
  const cleanText = clean(text);
  const found: { test: any; phrase: string }[] = [];

  // 1. Match by test name, abbreviation, or other common name
  for (const test of allTests) {
    const phrases = phrasesForTest(test.name);
    for (const synonym in SYNONYMS) {
      if (SYNONYMS[synonym] === test.name) phrases.push(synonym);
    }
    for (const phrase of phrases) {
      if (hasPhraseWithTypo(cleanText, phrase)) {
        found.push({ test: test, phrase: phrase });
        break;
      }
    }
  }

  // 2. If a longer phrase was found ("free t3"), drop the shorter one inside it ("t3")
  const kept = found.filter((item) => {
    return !found.some(
      (other) =>
        other.test.id !== item.test.id &&
        other.phrase.length > item.phrase.length &&
        hasPhrase(other.phrase, item.phrase)
    );
  });

  const matches = kept.map((item) => item.test);
  const unavailable: string[] = [];

  // 3. MRI: "MRI head, neck, chest..." -> MRI Brain, MRI Neck, MRI Chest...
  // Only associate anatomy with MRI on the same line or nearby words after MRI.
  // Do not guess an MRI body part from an unrelated diagnosis or another test.
  const rawLines = String(text||"").split(/\r?\n/);
  const mriContexts = rawLines.flatMap(line=>{
    const cleaned=clean(line);
    const match=cleaned.match(/(?:^| )(?:mri|m r i|magnetic resonance)(?: |$)(.*)/);
    if(!match)return [];
    // Limit to adjacent terms rather than the entire prescription line.
    return [match[1].split(" ").slice(0,6).join(" ")];
  });
  if (mriContexts.length) {
    const parts: string[] = [];
    for (const context of mriContexts) {
      const words=context.split(" ");
      for (const word of words) {
        if (MRI_PARTS[word] && !parts.includes(MRI_PARTS[word])) parts.push(MRI_PARTS[word]);
        if (word.startsWith("musculo") && !parts.includes("Musculoskeletal")) parts.push("Musculoskeletal");
      }
      if ((hasPhrase(context, "whole body") || hasPhrase(context, "full body")) && !parts.includes("Whole Body")) parts.push("Whole Body");
    }
    for (const part of parts) {
      const testName = "MRI " + part;
      const existing = allTests.find((t) => t.name.toLowerCase() === testName.toLowerCase());
      if (existing) {
        if (!matches.some((m) => m.id === existing.id)) matches.push(existing);
      } else {
        unavailable.push(testName);
      }
    }
  }

  return { matches: matches, unavailable: unavailable };
}
