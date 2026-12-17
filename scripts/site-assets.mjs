// GitHub Pages caches every file for 10 minutes, and a Storybook build renames its hashed chunks. A browser holding the previous iframe.html
// then asks for chunks that no longer exist and those stories fail with "Failed to fetch dynamically imported module".
// So a site build keeps the chunks of the PREVIOUS build next to the new ones (one generation back, older ones are dropped):
//
//   node scripts/site-assets.mjs save      before `storybook build` (it empties the output folder): sets aside the previous build's own chunks
//   node scripts/site-assets.mjs restore   after it: puts back the ones the new build did not produce, and records which chunks the new build made
//
// assets-current.txt (in the output folder) lists the chunks of the last build only, so chunks of older builds do not pile up.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const [mode, out = "storybook-static"] = process.argv.slice(2);
const assets = join(out, "assets");
const manifest = join(out, "assets-current.txt");
const stash = join(tmpdir(), "ips-previous-assets");

if (mode === "save") {
  rmSync(stash, { recursive: true, force: true });
  mkdirSync(stash, { recursive: true });
  if (existsSync(assets)) {
    // The first time there is no manifest: everything there counts as the previous build
    const own = existsSync(manifest) ? readFileSync(manifest, "utf8").split("\n").filter(Boolean) : readdirSync(assets);
    own.filter(f => existsSync(join(assets, f))).forEach(f => cpSync(join(assets, f), join(stash, f)));
    console.log(`site-assets: ${own.length} chunks of the previous build set aside`);
  }
} else if (mode === "restore") {
  const mine = readdirSync(assets);
  writeFileSync(manifest, mine.join("\n") + "\n");
  let kept = 0;
  if (existsSync(stash)) readdirSync(stash).forEach(f => { if (!existsSync(join(assets, f))) { cpSync(join(stash, f), join(assets, f)); kept++; } });
  console.log(`site-assets: ${mine.length} chunks from this build, ${kept} kept from the previous one`);
} else {
  console.error("usage: node scripts/site-assets.mjs save|restore [outputDir]"); process.exit(1);
}
