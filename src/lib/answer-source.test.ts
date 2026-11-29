import { describe, expect, it } from "vitest";
import { answerSources, toBrowsableUrl } from "./answer-source";

describe("answer sources", () => {
  it("labels answers without tools as direct AI", () => {
    expect(answerSources([])).toEqual([{ kind: "ai", label: "Direct AI answer" }]);
  });
  it("labels web search answers", () => {
    expect(answerSources(["research_web", "research_web"]).map((s) => s.kind)).toEqual(["web"]);
  });
});

describe("web preview input", () => {
  it("keeps domains as sites", () => {
    expect(toBrowsableUrl("example.com")).toBe("https://example.com");
  });
  it("turns plain words into a search", () => {
    expect(toBrowsableUrl("AI news")).toBe("https://html.duckduckgo.com/html/?q=AI%20news");
  });
});
