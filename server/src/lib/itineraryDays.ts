import { prisma } from "./prisma.js";
import { eachIsoDate, formatIsoDate, parseIsoDate } from "./isoDate.js";

export type ExistingItineraryDay = {
  id: string;
  date: string;
  dayNumber: number;
  activityCount: number;
};

export type ItineraryDayPlan = {
  toCreate: Array<{ date: string; dayNumber: number; isOutOfRange: boolean }>;
  toUpdate: Array<{ id: string; dayNumber: number; isOutOfRange: boolean }>;
  toDelete: string[];
};

export function planItineraryDays(
  existing: ExistingItineraryDay[],
  startDate: string,
  endDate: string,
): ItineraryDayPlan {
  const range = eachIsoDate(startDate, endDate);
  const rangeSet = new Set(range);
  const byDate = new Map(existing.map((day) => [day.date, day]));

  const toCreate = range
    .filter((date) => !byDate.has(date))
    .map((date) => ({
      date,
      dayNumber: range.indexOf(date) + 1,
      isOutOfRange: false,
    }));

  const toUpdate: ItineraryDayPlan["toUpdate"] = [];
  const toDelete: string[] = [];

  for (const day of existing) {
    if (rangeSet.has(day.date)) {
      toUpdate.push({
        id: day.id,
        dayNumber: range.indexOf(day.date) + 1,
        isOutOfRange: false,
      });
      continue;
    }

    if (day.activityCount > 0) {
      toUpdate.push({
        id: day.id,
        dayNumber: day.dayNumber,
        isOutOfRange: true,
      });
      continue;
    }

    toDelete.push(day.id);
  }

  return { toCreate, toUpdate, toDelete };
}

export async function syncItineraryDays(tripId: string, startDate: string, endDate: string): Promise<void> {
  const days = await prisma.itineraryDay.findMany({
    where: { tripId },
    select: {
      id: true,
      date: true,
      dayNumber: true,
      _count: { select: { items: true } },
    },
  });

  const plan = planItineraryDays(
    days.map((day) => ({
      id: day.id,
      date: formatIsoDate(day.date),
      dayNumber: day.dayNumber,
      activityCount: day._count.items,
    })),
    startDate,
    endDate,
  );

  await prisma.$transaction([
    ...plan.toCreate.map((day) =>
      prisma.itineraryDay.create({
        data: {
          tripId,
          date: parseIsoDate(day.date),
          dayNumber: day.dayNumber,
          isOutOfRange: day.isOutOfRange,
        },
      }),
    ),
    ...plan.toUpdate.map((day) =>
      prisma.itineraryDay.update({
        where: { id: day.id },
        data: {
          dayNumber: day.dayNumber,
          isOutOfRange: day.isOutOfRange,
        },
      }),
    ),
    ...(plan.toDelete.length > 0
      ? [prisma.itineraryDay.deleteMany({ where: { id: { in: plan.toDelete }, tripId } })]
      : []),
  ]);
}
