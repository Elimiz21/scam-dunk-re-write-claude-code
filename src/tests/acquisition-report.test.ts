import { buildAcquisitionBreakdown } from "@/lib/admin/acquisition-report";

describe("acquisition breakdown", () => {
  test("keeps paid and organic conversions distinct for the same campaign", () => {
    const visit = { source: "facebook", medium: "organic_social", campaign: "interview" };
    expect(buildAcquisitionBreakdown([
      { ...visit, scanned: true, purchased: true },
      { ...visit, scanned: true },
      { ...visit, medium: "paid_social", purchased: true },
    ])).toEqual([
      { ...visit, signUps: 2, firstScans: 2, subscribers: 1 },
      { ...visit, medium: "paid_social", signUps: 1, firstScans: 0, subscribers: 1 },
    ]);
  });
  test("groups null legacy attribution separately and ranks known sources by signups", () => {
    expect(
      buildAcquisitionBreakdown([
        { source: "google", medium: "organic", campaign: null },
        { source: "wsj.com", medium: "referral", campaign: null },
        { source: "wsj.com", medium: "referral", campaign: null },
        { source: null, medium: null, campaign: null },
      ]),
    ).toEqual([
      { source: "wsj.com", medium: "referral", campaign: null, signUps: 2, firstScans: 0, subscribers: 0 },
      { source: "google", medium: "organic", campaign: null, signUps: 1, firstScans: 0, subscribers: 0 },
      { source: "Unattributed", medium: "—", campaign: null, signUps: 1, firstScans: 0, subscribers: 0 },
    ]);
  });
});
