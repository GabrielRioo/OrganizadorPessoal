import { Router } from "express";
import type { Prisma, TripStatus } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { parseBody, queryString } from "../lib/http.js";
import { ownedBy, requireOwnedId } from "../lib/owned.js";
import { formatIsoDate, inclusiveDayCount, parseIsoDate } from "../lib/isoDate.js";
import { syncItineraryDays } from "../lib/itineraryDays.js";
import { serializeTrip } from "../lib/tripSerialize.js";
import { tripCreateSchema, tripUpdateSchema } from "../validation/schemas.js";
import { travelModulesRouter } from "./travelModules.js";

const statuses = new Set<TripStatus>(["PLANNED", "IN_PROGRESS", "COMPLETED", "CANCELLED"]);
const scopes = new Set(["upcoming", "done", "cancelled"]);

export const travelsRouter = Router();

travelsRouter.use(travelModulesRouter);

async function tripExtras(tripId: string) {
  const [expenses, checklistTotal, checklistPrepared, notesCount, itineraryActivities] = await Promise.all([
    prisma.tripExpense.aggregate({ where: { tripId }, _sum: { amount: true } }),
    prisma.tripChecklistItem.count({ where: { tripId } }),
    prisma.tripChecklistItem.count({ where: { tripId, isPrepared: true } }),
    prisma.tripNote.count({ where: { tripId } }),
    prisma.itineraryItem.count({ where: { tripId } }),
  ]);
  return {
    expensesTotal: expenses._sum.amount != null ? Number(expenses._sum.amount) : 0,
    checklistTotal,
    checklistPrepared,
    notesCount,
    itineraryActivities,
  };
}

travelsRouter.get("/", async (req, res, next) => {
  try {
    const q = queryString(req, "q");
    const statusParam = queryString(req, "status");
    const scopeParam = queryString(req, "scope");
    const status = statusParam && statuses.has(statusParam as TripStatus) ? (statusParam as TripStatus) : undefined;
    const scope = scopeParam && scopes.has(scopeParam) ? scopeParam : undefined;

    const where: Prisma.TripWhereInput = {
      ...ownedBy(req),
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { destination: { contains: q, mode: "insensitive" } },
              { country: { contains: q, mode: "insensitive" } },
              { state: { contains: q, mode: "insensitive" } },
              { city: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
      ...(status ? { status } : {}),
      ...(!status && scope === "upcoming" ? { status: { in: ["PLANNED", "IN_PROGRESS"] } } : {}),
      ...(!status && scope === "done" ? { status: "COMPLETED" } : {}),
      ...(!status && scope === "cancelled" ? { status: "CANCELLED" } : {}),
    };

    const items = await prisma.trip.findMany({
      where,
      orderBy: [{ startDate: "desc" }, { updatedAt: "desc" }],
      include: {
        expenses: { select: { amount: true } },
        checklistItems: { select: { isPrepared: true } },
        _count: { select: { tripNotes: true, itineraryItems: true } },
      },
    });

    res.json(
      items.map((item) =>
        serializeTrip(item, {
          expensesTotal: item.expenses.reduce((sum, expense) => sum + Number(expense.amount), 0),
          checklistTotal: item.checklistItems.length,
          checklistPrepared: item.checklistItems.filter((entry) => entry.isPrepared).length,
          notesCount: item._count.tripNotes,
          itineraryActivities: item._count.itineraryItems,
        }),
      ),
    );
  } catch (error) {
    next(error);
  }
});

travelsRouter.post("/", async (req, res, next) => {
  try {
    const body = parseBody(tripCreateSchema, req, res);
    if (!body) {
      return;
    }
    const item = await prisma.trip.create({
      data: {
        ...ownedBy(req),
        name: body.name,
        destination: body.destination,
        country: body.country,
        state: body.state || null,
        city: body.city || null,
        startDate: parseIsoDate(body.startDate),
        endDate: parseIsoDate(body.endDate),
        budget: body.budget ?? null,
        notes: body.notes || null,
        status: body.status ?? "PLANNED",
      },
    });
    await syncItineraryDays(item.id, body.startDate, body.endDate);
    res.status(201).json(serializeTrip(item));
  } catch (error) {
    next(error);
  }
});

travelsRouter.get("/:id", async (req, res, next) => {
  try {
    const id = await requireOwnedId(req, res, (rowId, userId) =>
      prisma.trip.findFirst({ where: { id: rowId, userId }, select: { id: true } }),
    );
    if (!id) {
      return;
    }
    const item = await prisma.trip.findFirst({ where: { id } });
    if (!item) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.json(serializeTrip(item, await tripExtras(id)));
  } catch (error) {
    next(error);
  }
});

travelsRouter.patch("/:id", async (req, res, next) => {
  try {
    const body = parseBody(tripUpdateSchema, req, res);
    if (!body) {
      return;
    }
    const id = await requireOwnedId(req, res, (rowId, userId) =>
      prisma.trip.findFirst({ where: { id: rowId, userId }, select: { id: true } }),
    );
    if (!id) {
      return;
    }
    const current = await prisma.trip.findFirst({ where: { id } });
    if (!current) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    const startDate = body.startDate ?? formatIsoDate(current.startDate);
    const endDate = body.endDate ?? formatIsoDate(current.endDate);
    if (endDate < startDate) {
      res.status(400).json({ error: "Invalid input" });
      return;
    }
    if (inclusiveDayCount(startDate, endDate) > 90) {
      res.status(400).json({ error: "Invalid input" });
      return;
    }

    const item = await prisma.trip.update({
      where: { id },
      data: {
        ...(body.name !== undefined ? { name: body.name } : {}),
        ...(body.destination !== undefined ? { destination: body.destination } : {}),
        ...(body.country !== undefined ? { country: body.country } : {}),
        ...(body.state !== undefined ? { state: body.state || null } : {}),
        ...(body.city !== undefined ? { city: body.city || null } : {}),
        ...(body.startDate !== undefined ? { startDate: parseIsoDate(body.startDate) } : {}),
        ...(body.endDate !== undefined ? { endDate: parseIsoDate(body.endDate) } : {}),
        ...(body.budget !== undefined ? { budget: body.budget } : {}),
        ...(body.notes !== undefined ? { notes: body.notes || null } : {}),
        ...(body.status !== undefined ? { status: body.status } : {}),
      },
    });

    if (body.startDate !== undefined || body.endDate !== undefined) {
      await syncItineraryDays(id, startDate, endDate);
    }

    res.json(serializeTrip(item, await tripExtras(id)));
  } catch (error) {
    next(error);
  }
});

travelsRouter.delete("/:id", async (req, res, next) => {
  try {
    const id = await requireOwnedId(req, res, (rowId, userId) =>
      prisma.trip.findFirst({ where: { id: rowId, userId }, select: { id: true } }),
    );
    if (!id) {
      return;
    }
    await prisma.trip.delete({ where: { id } });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});
