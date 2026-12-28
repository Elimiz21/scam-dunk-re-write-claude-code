import { getConversionFunnelReport } from "@/lib/admin/conversion-funnel";
import { prisma } from "@/lib/db";

jest.mock("@/lib/db", () => ({
  prisma: {
    user: { count: jest.fn().mockResolvedValue(2), groupBy: jest.fn().mockResolvedValue([]),
      findMany: jest.fn().mockImplementation(({ select }) => select.firstTouchSource ? [
        { id: "subscriber", firstTouchSource: "facebook", firstTouchMedium: "paid_social", firstTouchCampaign: "interview", _count: { conversionFunnelEvents: 2 } },
        { id: "free", firstTouchSource: "facebook", firstTouchMedium: "organic_social", firstTouchCampaign: "interview", _count: { conversionFunnelEvents: 0 } },
      ] : []) },
    scanHistory: { groupBy: jest.fn().mockResolvedValue([{ userId: "subscriber" }]), findMany: jest.fn().mockResolvedValue([]) },
    conversionFunnelEvent: { findMany: jest.fn().mockResolvedValue([]) },
  },
}));

test("counts a repeat purchaser once and assigns milestones to the right first touch", async () => {
  const report = await getConversionFunnelReport();
  expect(prisma.user.findMany).toHaveBeenCalledWith(expect.objectContaining({
    select: expect.objectContaining({ _count: { select: { conversionFunnelEvents: { where: { eventType: "PURCHASE" } } } } }),
  }));
  expect(report.acquisition.sources).toEqual(expect.arrayContaining([
    { source: "facebook", medium: "paid_social", campaign: "interview", signUps: 1, firstScans: 1, subscribers: 1 },
    { source: "facebook", medium: "organic_social", campaign: "interview", signUps: 1, firstScans: 0, subscribers: 0 },
  ]));
});
