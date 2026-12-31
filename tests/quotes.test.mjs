import { test } from "node:test";
import assert from "node:assert/strict";
import { readQuotes } from "../lib/quotes.ts";

const pair = { gu: "આજનો દિવસ માણો.", en: "Enjoy today." };
test("each published Gujarati line is immediately followed by its English translation", () => {
  const next = { gu: "સફરનો આનંદ માણો.", en: "Enjoy the journey." };
  for (const pairs of [[pair], [pair,next], Array(6).fill(pair)]) {
    const quotes = readQuotes(pairs);
    assert.deepEqual(quotes, pairs.flatMap(({gu,en}) => [{lang:"gu",text:gu},{lang:"en",text:en}]));
    assert.equal(quotes.at(-1).lang, "en");
  }
});
test("missing, malformed or incomplete settings preserve the original two pairs", () => {
  const originals = readQuotes(null);
  assert.deepEqual(originals.map(q => q.lang), ["gu","en","gu","en"]);
  assert.match(originals[0].text,/^સમય પાસે/);
  for (const value of [null,{},[],undefined,[{},pair],[{...pair,gu:" "}],[{gu:1,en:"Test"}],
    [pair,{gu:"Missing translation"}],[{...pair,revision:2}],[{...pair,en:"x".repeat(241)}],Array(7).fill(pair)]) {
    assert.deepEqual(readQuotes(value), originals);
  }
});
