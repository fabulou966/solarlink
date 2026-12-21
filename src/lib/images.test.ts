import { afterEach, describe, expect, it } from "vitest";
import { publicPhotoUrl, publicDocUrl, publicMediaUrl, thumbUrl } from "./images";

describe("image urls", () => {
  it("passes through absolute urls", () => {
    expect(publicPhotoUrl("https://example.com/x.webp")).toBe("https://example.com/x.webp");
  });
  it("passes through site-relative paths", () => {
    expect(publicPhotoUrl("/projects/a/cover.webp")).toBe("/projects/a/cover.webp");
  });
  it("returns empty for null/empty", () => {
    expect(publicPhotoUrl(null)).toBe("");
    expect(publicPhotoUrl("")).toBe("");
  });
  it("builds a thumbnail variant", () => {
    expect(thumbUrl("/projects/a/cover.webp")).toBe("/projects/a/cover-thumb.webp");
  });
  it("publicDocUrl passes through site-relative paths", () => {
    expect(publicDocUrl("/docs/x.pdf")).toBe("/docs/x.pdf");
  });
});

describe("supabase storage urls", () => {
  const saved = process.env.NEXT_PUBLIC_SUPABASE_URL;
  afterEach(() => {
    if (saved === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    else process.env.NEXT_PUBLIC_SUPABASE_URL = saved;
  });

  it("builds public projects-media URLs for photos and videos", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://demo.supabase.co/";
    expect(publicMediaUrl("a/b.mp4")).toBe(
      "https://demo.supabase.co/storage/v1/object/public/projects-media/a/b.mp4",
    );
    expect(publicPhotoUrl("projects-media/a/cover.webp")).toBe(
      "https://demo.supabase.co/storage/v1/object/public/projects-media/a/cover.webp",
    );
    expect(publicDocUrl("boq/x.pdf")).toBe(
      "https://demo.supabase.co/storage/v1/object/public/project-docs/boq/x.pdf",
    );
  });
});
