// Salted-Egg Chilli-Crisp Fried Rice — deterministic entry writer.
//
// Writes one complete fried-rice recipe to /output/entry.txt and validates
// it against the gate (UTF-8 text, 1-1000 characters, not only whitespace)
// before writing, so an invalid entry can never be submitted.
//
// The upgrade spine: mashed salted duck-egg yolks folded through the rice
// give a rich, savoury coating no plain soy-and-egg recipe has, chilli
// crisp adds heat and crunch, and a 90-second undisturbed press builds a
// golden wok crust. Amounts, heat levels and times are exact throughout.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const ENTRY = `Salted-Egg Chilli-Crisp Fried Rice (serves 2)
Sauce: 2 tbsp light soy, 1 tbsp Shaoxing wine, 1 tsp sesame oil, 1 tsp sugar. Protein: 2 mashed salted duck-egg yolks; 150g diced chicken thigh. Veg: 100g peas, 2 spring onions, whites+greens split. Egg: 2 eggs. Aromatics: 3 garlic cloves, 1 tbsp grated ginger, 2 tbsp chilli crisp.
1. Heat wok on highest heat till smoking; add 2 tbsp oil. 2. Fry chicken 3 min till golden; set aside. 3. Scramble eggs 30 sec; remove. 4. Fry garlic, ginger and onion whites 30 sec. 5. Add 3 cups cold day-old jasmine rice; press flat; rest 90 sec for a crust. 6. Drizzle sauce round the edges; toss 1 min. 7. Fold in yolks, chicken, peas, eggs, chilli crisp; toss 1 min.
Variations: veggie - 200g mushrooms instead of chicken, extra yolk; breakfast - top with bacon and a fried egg.
Tips: day-old cold rice keeps grains separate (retrograded starch); a smoking-hot wok gives smoky wok hei; don't crowd the pan - cook in batches or it steams soggy.`;

const OUTPUT_PATH = "/output/entry.txt";

function validateEntry(text: string): void {
  const charCount = [...text].length;
  if (charCount < 1 || charCount > 1000) {
    throw new Error(`entry must be 1-1000 characters, got ${charCount}`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  // Round-trip through UTF-8 to prove the text is valid UTF-8.
  const bytes = Buffer.from(text, "utf8");
  if (bytes.toString("utf8") !== text) {
    throw new Error("entry is not valid UTF-8 text");
  }
}

function main(): void {
  validateEntry(ENTRY);
  mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
  writeFileSync(OUTPUT_PATH, ENTRY, "utf8");
  // Read back what landed on disk and prove it is byte-identical to the
  // validated entry, so a partial write or encoding surprise can never
  // silently submit a different (or truncated) recipe.
  const written = readFileSync(OUTPUT_PATH, "utf8");
  if (written !== ENTRY) {
    throw new Error("verification failed: /output/entry.txt differs from entry");
  }
  const chars = [...ENTRY].length;
  const bytes = Buffer.byteLength(ENTRY, "utf8");
  console.log(`wrote ${OUTPUT_PATH}: ${chars} chars, ${bytes} bytes`);
}

main();
