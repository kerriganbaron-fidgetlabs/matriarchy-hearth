import { describe, it, expect } from "vitest";
import { parseJson, adapterConfigured } from "@/lib/adapter";

describe("model output parsing (loose bounds by design)", () => {
  it("parses clean JSON", () => {
    expect(parseJson<{ a: number }>('{"a": 1}')).toEqual({ a: 1 });
  });

  it("parses fenced JSON", () => {
    expect(parseJson('```json\n{"cards": []}\n```')).toEqual({ cards: [] });
  });

  it("parses JSON wrapped in prose", () => {
    expect(parseJson('Here is the result:\n{"x": "y"} \nHope that helps.')).toEqual({ x: "y" });
  });

  it("returns null on garbage instead of throwing", () => {
    expect(parseJson("no json here")).toBeNull();
    expect(parseJson("{broken")).toBeNull();
  });
});

describe("adapter configuration", () => {
  it("reports unconfigured without an API key", () => {
    const prev = process.env.ANTHROPIC_API_KEY;
    delete process.env.ANTHROPIC_API_KEY;
    expect(adapterConfigured()).toBe(false);
    if (prev) process.env.ANTHROPIC_API_KEY = prev;
  });
});
