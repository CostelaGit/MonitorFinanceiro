import { describe, expect, it } from "vitest";
import { getAuthorLinks, siteConfig } from "./site-config";

describe("site-config getAuthorLinks", () => {
  it("omits empty or whitespace-only optional links", () => {
    const links = getAuthorLinks({
      name: "Luiz",
      role: "Dev",
      bio: "Bio",
      githubUrl: "https://github.com/luiz",
      linkedinUrl: "https://linkedin.com/in/luiz",
      repositoryUrl: "   ",
      portfolioUrl: "",
      email: undefined,
    });

    expect(links.map((l) => l.id)).toEqual(["github", "linkedin"]);
  });

  it("formats email links with mailto: and keeps non-empty links", () => {
    const links = getAuthorLinks({
      ...siteConfig.author,
      portfolioUrl: "https://luiz.dev",
      email: "luiz@example.com",
    });

    expect(links.map((l) => l.id)).toEqual([
      "repository",
      "github",
      "linkedin",
      "portfolio",
      "email",
    ]);
    const email = links.find((l) => l.id === "email");
    expect(email?.href).toBe("mailto:luiz@example.com");
    expect(email?.external).toBe(false);
  });
});
