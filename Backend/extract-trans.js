import fs from "fs";
import path from "path";

/* ---------------- Paths ---------------- */

const SRC_DIR = path.resolve("../src");
const TRANSLATE_FILE = path.resolve("translate.json");

/* ---------------- Helpers ---------------- */

function humanize(key) {
  const last = key.split(".").pop();

  return last
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2") // camelCase → camel Case
    .replace(/_/g, " ")
    .replace(/-/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/* ---------------- Default languages ---------------- */

const defaultLangs = (key, defaultText) => ({
  "en-us": defaultText || humanize(key),
  "en-uk": defaultText || humanize(key),
  "de": "",
  "fr": "",
  "es-ES": "",
  "pl": "",
  "nl": "",
  "ja": "",
  "te": "",
});

/* ---------------- Load existing JSON ---------------- */

let translateJSON = {};
if (fs.existsSync(TRANSLATE_FILE)) {
  translateJSON = JSON.parse(fs.readFileSync(TRANSLATE_FILE, "utf-8"));
}

/* ---------------- Read files recursively ---------------- */

function walk(dir, filelist = []) {
  fs.readdirSync(dir).forEach((file) => {
    const fullPath = path.join(dir, file);

    if (fs.statSync(fullPath).isDirectory()) {
      walk(fullPath, filelist);
    } else if (/\.(js|jsx|ts|tsx)$/.test(file)) {
      filelist.push(fullPath);
    }
  });

  return filelist;
}

/* ---------------- Extract <Trans i18nKey="" defaults=""> ---------------- */

function extractKeys(content) {
  const regex =
    /<Trans\s+[^>]*i18nKey=["']([^"']+)["'][^>]*?(?:defaults=["']([^"']+)["'])?[^>]*\/?>/g;

  const result = [];
  let match;

  while ((match = regex.exec(content))) {
    result.push({
      key: match[1],
      defaults: match[2] || "",
    });
  }

  return result;
}

/* ---------------- Process files ---------------- */

const files = walk(SRC_DIR);

files.forEach((file) => {
  const content = fs.readFileSync(file, "utf-8");
  const entries = extractKeys(content);

  entries.forEach(({ key, defaults }) => {
    if (!translateJSON[key]) {
      // New key
      translateJSON[key] = {
        ...defaultLangs(key, defaults),
        isNew: true,
        isExist: true,
      };
    } else {
      // Existing key
      translateJSON[key].isExist = true;
      translateJSON[key].isNew = false;

      // Prefer defaults from <Trans>
      if (defaults) {
        translateJSON[key]["en-us"] = defaults;
        translateJSON[key]["en-uk"] ||= defaults;
      }

      // Fallback if en-us still empty
      if (!translateJSON[key]["en-us"]) {
        translateJSON[key]["en-us"] = humanize(key);
      }
    }
  });
});

/* ---------------- Write back ---------------- */

fs.writeFileSync(
  TRANSLATE_FILE,
  JSON.stringify(translateJSON, null, 2),
  "utf-8"
);

console.log(" Translation keys updated (defaults + camelCase supported)");




