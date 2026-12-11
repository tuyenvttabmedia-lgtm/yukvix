import { describe, expect, it } from "vitest";
import { detectAlbumCategorySlug } from "./album-category";

describe("detectAlbumCategorySlug", () => {
  it("maps AI Enhanced titles first", () => {
    expect(
      detectAlbumCategorySlug("[AI Enhanced] [Bimilstory] Suji (수지) Vol.02 - Dark Beauty")
    ).toBe("ai-enhanced");
  });

  it("maps Hangul and Korean brands to korea", () => {
    expect(detectAlbumCategorySlug("CreamSoda Bambi (밤비) - Vol.5")).toBe("korea");
    expect(detectAlbumCategorySlug("ArtGravia Vol.481 Dami")).toBe("korea");
    expect(detectAlbumCategorySlug("Espacia Korea EXC Vol.069 KANA 桃乃木かな")).toBe("korea");
  });

  it("maps Japanese kana to japan, but Coser+Han+sparse kana stays china", () => {
    expect(detectAlbumCategorySlug("Fantasy Factory (小丁) - うさぎメイド")).toBe("japan");
    expect(detectAlbumCategorySlug("Coser 年年Nnian Vol.045 - 护士长の秘密")).toBe("china");
    // Heavy kana costume title from Chinese coser → still china (Han + Coser)
    expect(detectAlbumCategorySlug("Coser Machi馬吉 - ホタルの下着報告です 第一弹")).toBe("china");
  });

  it("maps Chinese Han / Coser titles to china", () => {
    expect(detectAlbumCategorySlug("Coser 年年Nnian Vol.026 - 地狱吹雪")).toBe("china");
    expect(detectAlbumCategorySlug("Coser Xiaoyukiko小鱼 - Ganyu")).toBe("china");
  });

  it("maps Latin cosplay titles without CJK to cosplay", () => {
    expect(detectAlbumCategorySlug("Coser Micawaii - Kyaru")).toBe("cosplay");
    expect(detectAlbumCategorySlug("Coser Minichu - Marie Rose (Dead or Alive)")).toBe("cosplay");
  });

  it("maps AIGirl", () => {
    expect(detectAlbumCategorySlug("AIGirl Summer Lookbook")).toBe("aigirl");
  });
});
