import { assertEquals } from "../../deps.ts";
import { Card } from "../card.ts";
import { COLORS } from "../theme.ts";
import {
  AllSuperRankTrophy,
  MultipleLangTrophy,
  TotalCommitTrophy,
  TotalFollowerTrophy,
  TotalIssueTrophy,
  TotalRepositoryTrophy,
  Trophy,
} from "../trophy.ts";
import { UserInfo } from "../user_info.ts";
import { parseStyle, RANK } from "../utils.ts";

function createMockUserInfo(): UserInfo {
  return new UserInfo(
    {
      createdAt: "2020-01-01T00:00:00Z",
      contributionsCollection: {
        restrictedContributionsCount: 100,
        totalCommitContributions: 2500,
        totalPullRequestReviewContributions: 40,
      },
      organizations: { totalCount: 1 },
      followers: { totalCount: 150 },
    },
    {
      openIssues: { totalCount: 12 },
      closedIssues: { totalCount: 25 },
    },
    { pullRequests: { totalCount: 80 } },
    {
      repositories: {
        totalCount: 15,
        nodes: [
          {
            languages: {
              nodes: [{ name: "TypeScript" }, { name: "JavaScript" }],
            },
            stargazerCount: 20,
            createdAt: "2020-02-01T00:00:00Z",
          },
        ],
      },
    },
  );
}

Deno.test("parseStyle handles valid and fallback values", () => {
  assertEquals(parseStyle("modern"), "modern");
  assertEquals(parseStyle("MODERN"), "modern");
  assertEquals(parseStyle("  modern  "), "modern");
  assertEquals(parseStyle("classic"), "classic");
  assertEquals(parseStyle("unknown"), "classic");
  assertEquals(parseStyle(""), "classic");
});

Deno.test("Card renders classic style by default", () => {
  const userInfo = createMockUserInfo();
  const card = new Card([], [], 6, 2, 110, 8, 8, false, false);
  const svg = card.render(userInfo, COLORS.default);

  assertEquals(svg.includes('rx="4.5"'), true);
  assertEquals(svg.includes("modern-rank-"), false);
});

Deno.test("Card renders modern style when style=modern", () => {
  const userInfo = createMockUserInfo();
  const card = new Card([], [], 6, 2, 110, 8, 8, false, false, "modern");
  const svg = card.render(userInfo, COLORS.onedark);

  assertEquals(svg.includes('rx="12"'), true);
  assertEquals(svg.includes("modern-rank-"), true);
  assertEquals(svg.includes("-modern-rank-progress"), true);
  assertEquals(svg.includes('rx="4.5"'), false);
});

Deno.test("Modern trophy respects noBackground and noFrame", () => {
  const trophy = new TotalCommitTrophy(1200);
  const svg = trophy.render(COLORS.dracula, 0, 0, 110, true, true, "modern");

  assertEquals(svg.includes('fill-opacity="0"'), true);
  assertEquals(svg.includes('stroke-opacity="0"'), true);
});

Deno.test("Modern trophy renders cleanly across all rank tiers", () => {
  const trophies: Array<[Trophy, RANK]> = [
    [new MultipleLangTrophy(10), RANK.SECRET],
    [new AllSuperRankTrophy(1), RANK.SECRET],
    [new TotalCommitTrophy(5000), RANK.SSS],
    [new TotalCommitTrophy(1000), RANK.S],
    [new TotalFollowerTrophy(25), RANK.A],
    [new TotalRepositoryTrophy(12), RANK.B],
    [new TotalIssueTrophy(2), RANK.C],
    [new TotalIssueTrophy(0), RANK.UNKNOWN],
  ];

  for (const [trophy, expectedRank] of trophies) {
    assertEquals(trophy.rank, expectedRank);
    const svg = trophy.render(
      COLORS.default,
      0,
      0,
      110,
      false,
      false,
      "modern",
    );
    const expectedIdKey = expectedRank === RANK.UNKNOWN
      ? "unknown"
      : expectedRank;
    assertEquals(svg.includes(`id="modern-rank-${expectedIdKey}"`), true);
    assertEquals(svg.includes(`>${expectedRank}</text>`), true);
  }
});
