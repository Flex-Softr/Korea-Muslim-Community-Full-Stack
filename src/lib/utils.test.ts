import { describe, expect, it } from "vitest";
import { truncateWords } from "./utils";

describe("truncateWords", () => {
  it("returns empty string for empty input", () => {
    expect(truncateWords("")).toBe("");
  });

  it("returns original text when word count is within limit", () => {
    const text = "This is a short sentence.";
    expect(truncateWords(text, 10)).toBe(text);
  });

  it("truncates text and appends ellipsis when word count exceeds limit", () => {
    const text = "One two three four five six seven eight";
    expect(truncateWords(text, 5)).toBe("One two three four five...");
  });

  it("cleans trailing punctuation before appending ellipsis", () => {
    const text = "One two three, four five! six seven";
    expect(truncateWords(text, 5)).toBe("One two three, four five...");
  });

  it("handles Bengali text with danda punctuation properly", () => {
    const text = "এটি একটি সুন্দর নোটিশ। এখানে বিস্তারিত বিবরণ তুলে ধরা হয়েছে যা অনেক বড়।";
    expect(truncateWords(text, 4)).toBe("এটি একটি সুন্দর নোটিশ...");
  });

  it("defaults to 120 words limit", () => {
    const words = Array.from({ length: 150 }, (_, i) => `word${i + 1}`).join(" ");
    const result = truncateWords(words);
    const resultWords = result.replace(/\.\.\.$/, "").split(/\s+/);
    expect(resultWords.length).toBe(120);
    expect(result.endsWith("...")).toBe(true);
  });
});
