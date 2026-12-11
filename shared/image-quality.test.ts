import { describe, expect, it } from "vitest";
import { FREE_VIEW_MAX_EDGE, clampImageSize, mediumEncodeMaxEdge } from "./image-quality";

describe("clampImageSize", () => {
  it("leaves small images unchanged", () => {
    expect(clampImageSize(800, 1200, FREE_VIEW_MAX_EDGE)).toEqual({ width: 800, height: 1200 });
  });

  it("scales long edge to the free cap", () => {
    expect(clampImageSize(4000, 6000, FREE_VIEW_MAX_EDGE)).toEqual({ width: 800, height: 1200 });
    expect(clampImageSize(6000, 4000, FREE_VIEW_MAX_EDGE)).toEqual({ width: 1200, height: 800 });
  });
});

describe("mediumEncodeMaxEdge", () => {
  it("defaults to free view cap", () => {
    const prev = process.env.IMPORT_MEDIUM_SIZE;
    delete process.env.IMPORT_MEDIUM_SIZE;
    expect(mediumEncodeMaxEdge()).toBe(FREE_VIEW_MAX_EDGE);
    if (prev === undefined) delete process.env.IMPORT_MEDIUM_SIZE;
    else process.env.IMPORT_MEDIUM_SIZE = prev;
  });

  it("never allows env above the free cap", () => {
    const prev = process.env.IMPORT_MEDIUM_SIZE;
    process.env.IMPORT_MEDIUM_SIZE = "1920";
    expect(mediumEncodeMaxEdge()).toBe(FREE_VIEW_MAX_EDGE);
    if (prev === undefined) delete process.env.IMPORT_MEDIUM_SIZE;
    else process.env.IMPORT_MEDIUM_SIZE = prev;
  });
});
