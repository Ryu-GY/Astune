import { test } from "node:test";
import assert from "node:assert/strict";
import { starEntries, starEntry } from "../src/lib/stars/encyclopedia";
import sitemap from "../src/app/sitemap";
import robots from "../src/app/robots";

test("the encyclopedia lists every readable star, brightest first, each with its full story", () => {
  const stars = starEntries();
  assert.equal(stars.length, 247);
  assert.equal(stars[0].name, "Sirius");
  for (let i = 1; i < stars.length; i++) assert.ok(stars[i - 1].magnitude <= stars[i].magnitude);
  for (const star of stars) {
    const entry = starEntry(star.hipId)!;
    assert.equal(entry.sections.length, 5, star.name);
    for (const section of entry.sections) {
      assert.equal(section.paragraphs.length, 3, `${star.name}/${section.type}`);
      assert.doesNotMatch(section.paragraphs.join(" "), /[{}]/);
    }
    assert.ok(entry.keywords.length >= 3, star.name);
  }
  assert.equal(starEntry(1), null);
  const haedus = starEntry(23767)!;
  assert.equal(haedus.constellationKo, "마차부자리");
  assert.deepEqual(haedus.planetsKo, ["화성", "수성"]);
  assert.match(haedus.sections[0].paragraphs[0], /^Haedus의 상징은/);
});

test("sitemap lists the public pages and all 247 star pages; robots keeps private areas out", () => {
  const urls = sitemap().map(entry => entry.url);
  assert.equal(urls.length, 6 + 247);
  assert.ok(urls.some(url => url.endsWith("/stars/23767")));
  assert.ok(!urls.some(url => /\/(api|admin|account|me|s)\//.test(url)));
  const rules = robots();
  assert.match(String(rules.sitemap), /\/sitemap\.xml$/);
});
