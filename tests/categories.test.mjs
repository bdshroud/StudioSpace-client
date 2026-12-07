import test from "node:test";
import assert from "node:assert/strict";
import {
  categories,
  getCategoryBadgeColor,
  matchesCategory,
} from "../src/data/categories.ts";

test("categories export 6 canonical categories with valid badges", () => {
  assert.equal(categories.length, 6);
  for (const category of categories) {
    const color = getCategoryBadgeColor(category.name);
    assert.ok(color.startsWith("bg-"));
  }
});

test("matchesCategory resolves canonical and legacy category aliases", () => {
  assert.equal(matchesCategory("Photography Studio", "All"), true);
  assert.equal(matchesCategory("Photo Studio", "Photography Studio"), true);
  assert.equal(matchesCategory("Sound Stage", "Video Production"), true);
  assert.equal(matchesCategory("Art Workshop", "Painting Studio"), true);
  assert.equal(matchesCategory("Music Studio", "Podcast Room"), false);
});
