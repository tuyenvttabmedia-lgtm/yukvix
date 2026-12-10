import { describe, expect, it } from "vitest";
import { shouldAutoPublishAfterImport } from "./import-profile";

describe("import profile auto-publish", () => {
  it("publishes VIP albums without zip when vipZipMode is off", () => {
    expect(
      shouldAutoPublishAfterImport(
        {
          profileVersion: "1.0.0",
          profile: "default",
          publish: "published",
          vip: true,
          preview: 10,
          seo: "gemini",
          watermark: false,
          vipZipMode: "off",
          zipImportV2: true,
        },
        { photoCount: 12, vipZipReady: false, isVipAlbum: true }
      )
    ).toBe(true);
  });

  it("still requires zip when mode is copy and downloads are enabled", () => {
    const prev = process.env.ALBUM_ZIP_DOWNLOAD_ENABLED;
    process.env.ALBUM_ZIP_DOWNLOAD_ENABLED = "true";
    try {
      expect(
        shouldAutoPublishAfterImport(
          {
            profileVersion: "1.0.0",
            profile: "default",
            publish: "published",
            vip: true,
            preview: 10,
            seo: "gemini",
            watermark: false,
            vipZipMode: "copy",
            zipImportV2: true,
          },
          { photoCount: 12, vipZipReady: false, isVipAlbum: true }
        )
      ).toBe(false);
      expect(
        shouldAutoPublishAfterImport(
          {
            profileVersion: "1.0.0",
            profile: "default",
            publish: "published",
            vip: true,
            preview: 10,
            seo: "gemini",
            watermark: false,
            vipZipMode: "copy",
            zipImportV2: true,
          },
          { photoCount: 12, vipZipReady: true, isVipAlbum: true }
        )
      ).toBe(true);
    } finally {
      if (prev === undefined) delete process.env.ALBUM_ZIP_DOWNLOAD_ENABLED;
      else process.env.ALBUM_ZIP_DOWNLOAD_ENABLED = prev;
    }
  });
});
