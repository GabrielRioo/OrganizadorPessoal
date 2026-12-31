import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { parseBody } from "../lib/http.js";
import { formatIsoDate, parseIsoDate } from "../lib/isoDate.js";
import { ownedBy } from "../lib/owned.js";
import { paramId, requireAccessibleTrip } from "../lib/tripAccess.js";
import {
  checklistItemCreateSchema,
  checklistItemUpdateSchema,
  itineraryItemCreateSchema,
  itineraryItemUpdateSchema,
  tripExpenseCreateSchema,
  tripExpenseUpdateSchema,
  tripNoteCreateSchema,
  tripNoteUpdateSchema,
} from "../validation/schemas.js";

export const travelModulesRouter = Router();

function serializeDay(day: {
  id: string;
  date: Date;
  dayNumber: number;
  notes: string | null;
  isOutOfRange: boolean;
  items: Array<{
    id: string;
    title: string;
    description: string | null;
    location: string | null;
    scheduledTime: string | null;
    category: string | null;
    isCompleted: boolean;
    sortOrder: number;
    notes: string | null;
    createdAt: Date;
    updatedAt: Date;
  }>;
}) {
  return {
    id: day.id,
    date: formatIsoDate(day.date),
    dayNumber: day.dayNumber,
    notes: day.notes,
    isOutOfRange: day.isOutOfRange,
    items: [...day.items]
      .sort((left, right) => {
        if (left.sortOrder !== right.sortOrder) {
          return left.sortOrder - right.sortOrder;
        }
        const leftTime = left.scheduledTime ?? "99:99";
        const rightTime = right.scheduledTime ?? "99:99";
        if (leftTime !== rightTime) {
          return leftTime.localeCompare(rightTime);
        }
        return left.createdAt.getTime() - right.createdAt.getTime();
      })
      .map((item) => ({
        id: item.id,
        title: item.title,
        description: item.description,
        location: item.location,
        scheduledTime: item.scheduledTime,
        category: item.category,
        isCompleted: item.isCompleted,
        sortOrder: item.sortOrder,
        notes: item.notes,
        createdAt: item.createdAt.toISOString(),
        updatedAt: item.updatedAt.toISOString(),
      })),
  };
}

travelModulesRouter.get("/:id/itinerary", async (req, res, next) => {
  try {
    const trip = await requireAccessibleTrip(req, res);
    if (!trip) {
      return;
    }
    const days = await prisma.itineraryDay.findMany({
      where: { tripId: trip.id },
      include: { items: true },
      orderBy: { date: "asc" },
    });
    res.json(days.map(serializeDay));
  } catch (error) {
    next(error);
  }
});

travelModulesRouter.post("/:id/itinerary", async (req, res, next) => {
  try {
    const trip = await requireAccessibleTrip(req, res);
    if (!trip) {
      return;
    }
    const body = parseBody(itineraryItemCreateSchema, req, res);
    if (!body) {
      return;
    }
    const day = await prisma.itineraryDay.findFirst({
      where: { id: body.itineraryDayId, tripId: trip.id },
      select: { id: true },
    });
    if (!day) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    const last = await prisma.itineraryItem.aggregate({
      where: { itineraryDayId: day.id },
      _max: { sortOrder: true },
    });
    const item = await prisma.itineraryItem.create({
      data: {
        tripId: trip.id,
        itineraryDayId: day.id,
        title: body.title,
        description: body.description || null,
        location: body.location || null,
        scheduledTime: body.scheduledTime || null,
        category: body.category ?? null,
        notes: body.notes || null,
        sortOrder: (last._max.sortOrder ?? -1) + 1,
      },
    });
    res.status(201).json({
      id: item.id,
      title: item.title,
      description: item.description,
      location: item.location,
      scheduledTime: item.scheduledTime,
      category: item.category,
      isCompleted: item.isCompleted,
      sortOrder: item.sortOrder,
      notes: item.notes,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    });
  } catch (error) {
    next(error);
  }
});

travelModulesRouter.patch("/:id/itinerary/:itemId", async (req, res, next) => {
  try {
    const trip = await requireAccessibleTrip(req, res);
    if (!trip) {
      return;
    }
    const itemId = paramId(req, "itemId");
    if (!itemId) {
      res.status(400).json({ error: "Invalid input" });
      return;
    }
    const body = parseBody(itineraryItemUpdateSchema, req, res);
    if (!body) {
      return;
    }
    const existing = await prisma.itineraryItem.findFirst({
      where: { id: itemId, tripId: trip.id },
      select: { id: true },
    });
    if (!existing) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    const item = await prisma.itineraryItem.update({
      where: { id: itemId },
      data: {
        ...(body.title !== undefined ? { title: body.title } : {}),
        ...(body.description !== undefined ? { description: body.description || null } : {}),
        ...(body.location !== undefined ? { location: body.location || null } : {}),
        ...(body.scheduledTime !== undefined ? { scheduledTime: body.scheduledTime || null } : {}),
        ...(body.category !== undefined ? { category: body.category } : {}),
        ...(body.notes !== undefined ? { notes: body.notes || null } : {}),
        ...(body.isCompleted !== undefined ? { isCompleted: body.isCompleted } : {}),
      },
    });
    res.json({
      id: item.id,
      title: item.title,
      description: item.description,
      location: item.location,
      scheduledTime: item.scheduledTime,
      category: item.category,
      isCompleted: item.isCompleted,
      sortOrder: item.sortOrder,
      notes: item.notes,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    });
  } catch (error) {
    next(error);
  }
});

travelModulesRouter.delete("/:id/itinerary/:itemId", async (req, res, next) => {
  try {
    const trip = await requireAccessibleTrip(req, res);
    if (!trip) {
      return;
    }
    const itemId = paramId(req, "itemId");
    if (!itemId) {
      res.status(400).json({ error: "Invalid input" });
      return;
    }
    const existing = await prisma.itineraryItem.findFirst({
      where: { id: itemId, tripId: trip.id },
      select: { id: true },
    });
    if (!existing) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    await prisma.itineraryItem.delete({ where: { id: itemId } });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

travelModulesRouter.get("/:id/checklist", async (req, res, next) => {
  try {
    const trip = await requireAccessibleTrip(req, res);
    if (!trip) {
      return;
    }
    const items = await prisma.tripChecklistItem.findMany({
      where: { tripId: trip.id },
      orderBy: [{ isPrepared: "asc" }, { createdAt: "asc" }],
    });
    res.json(
      items.map((item) => ({
        id: item.id,
        name: item.name,
        quantity: item.quantity,
        isPrepared: item.isPrepared,
        createdAt: item.createdAt.toISOString(),
        updatedAt: item.updatedAt.toISOString(),
      })),
    );
  } catch (error) {
    next(error);
  }
});

travelModulesRouter.post("/:id/checklist/import", async (req, res, next) => {
  try {
    const trip = await requireAccessibleTrip(req, res);
    if (!trip) {
      return;
    }
    const [library, existing] = await Promise.all([
      prisma.packingItem.findMany({
        where: ownedBy(req),
        orderBy: { name: "asc" },
      }),
      prisma.tripChecklistItem.findMany({
        where: { tripId: trip.id },
        select: { name: true },
      }),
    ]);
    const existingNames = new Set(existing.map((item) => item.name.trim().toLowerCase()));
    const toCreate = library.filter((item) => !existingNames.has(item.name.trim().toLowerCase()));
    if (toCreate.length > 0) {
      await prisma.tripChecklistItem.createMany({
        data: toCreate.map((item) => ({
          tripId: trip.id,
          name: item.name,
          quantity: item.quantity,
        })),
      });
    }
    const items = await prisma.tripChecklistItem.findMany({
      where: { tripId: trip.id },
      orderBy: [{ isPrepared: "asc" }, { createdAt: "asc" }],
    });
    res.json({
      imported: toCreate.length,
      skipped: library.length - toCreate.length,
      items: items.map((item) => ({
        id: item.id,
        name: item.name,
        quantity: item.quantity,
        isPrepared: item.isPrepared,
        createdAt: item.createdAt.toISOString(),
        updatedAt: item.updatedAt.toISOString(),
      })),
    });
  } catch (error) {
    next(error);
  }
});

travelModulesRouter.post("/:id/checklist", async (req, res, next) => {
  try {
    const trip = await requireAccessibleTrip(req, res);
    if (!trip) {
      return;
    }
    const body = parseBody(checklistItemCreateSchema, req, res);
    if (!body) {
      return;
    }
    const item = await prisma.tripChecklistItem.create({
      data: {
        tripId: trip.id,
        name: body.name,
        quantity: body.quantity ?? 1,
      },
    });
    res.status(201).json({
      id: item.id,
      name: item.name,
      quantity: item.quantity,
      isPrepared: item.isPrepared,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    });
  } catch (error) {
    next(error);
  }
});

travelModulesRouter.patch("/:id/checklist/:itemId", async (req, res, next) => {
  try {
    const trip = await requireAccessibleTrip(req, res);
    if (!trip) {
      return;
    }
    const itemId = paramId(req, "itemId");
    if (!itemId) {
      res.status(400).json({ error: "Invalid input" });
      return;
    }
    const body = parseBody(checklistItemUpdateSchema, req, res);
    if (!body) {
      return;
    }
    const existing = await prisma.tripChecklistItem.findFirst({
      where: { id: itemId, tripId: trip.id },
      select: { id: true },
    });
    if (!existing) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    const item = await prisma.tripChecklistItem.update({
      where: { id: itemId },
      data: {
        ...(body.name !== undefined ? { name: body.name } : {}),
        ...(body.quantity !== undefined ? { quantity: body.quantity } : {}),
        ...(body.isPrepared !== undefined ? { isPrepared: body.isPrepared } : {}),
      },
    });
    res.json({
      id: item.id,
      name: item.name,
      quantity: item.quantity,
      isPrepared: item.isPrepared,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    });
  } catch (error) {
    next(error);
  }
});

travelModulesRouter.delete("/:id/checklist/:itemId", async (req, res, next) => {
  try {
    const trip = await requireAccessibleTrip(req, res);
    if (!trip) {
      return;
    }
    const itemId = paramId(req, "itemId");
    if (!itemId) {
      res.status(400).json({ error: "Invalid input" });
      return;
    }
    const existing = await prisma.tripChecklistItem.findFirst({
      where: { id: itemId, tripId: trip.id },
      select: { id: true },
    });
    if (!existing) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    await prisma.tripChecklistItem.delete({ where: { id: itemId } });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

function serializeExpense(item: {
  id: string;
  description: string;
  amount: { toString(): string } | number;
  date: Date;
  category: string;
  location: string | null;
  paymentMethod: string | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: item.id,
    description: item.description,
    amount: Number(item.amount),
    date: formatIsoDate(item.date),
    category: item.category,
    location: item.location,
    paymentMethod: item.paymentMethod,
    notes: item.notes,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  };
}

travelModulesRouter.get("/:id/expenses", async (req, res, next) => {
  try {
    const trip = await requireAccessibleTrip(req, res);
    if (!trip) {
      return;
    }
    const items = await prisma.tripExpense.findMany({
      where: { tripId: trip.id },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    });
    res.json(items.map(serializeExpense));
  } catch (error) {
    next(error);
  }
});

travelModulesRouter.post("/:id/expenses", async (req, res, next) => {
  try {
    const trip = await requireAccessibleTrip(req, res);
    if (!trip) {
      return;
    }
    const body = parseBody(tripExpenseCreateSchema, req, res);
    if (!body) {
      return;
    }
    const item = await prisma.tripExpense.create({
      data: {
        tripId: trip.id,
        description: body.description,
        amount: body.amount,
        date: parseIsoDate(body.date),
        category: body.category,
        location: body.location || null,
        paymentMethod: body.paymentMethod ?? null,
        notes: body.notes || null,
      },
    });
    res.status(201).json(serializeExpense(item));
  } catch (error) {
    next(error);
  }
});

travelModulesRouter.patch("/:id/expenses/:itemId", async (req, res, next) => {
  try {
    const trip = await requireAccessibleTrip(req, res);
    if (!trip) {
      return;
    }
    const itemId = paramId(req, "itemId");
    if (!itemId) {
      res.status(400).json({ error: "Invalid input" });
      return;
    }
    const body = parseBody(tripExpenseUpdateSchema, req, res);
    if (!body) {
      return;
    }
    const existing = await prisma.tripExpense.findFirst({
      where: { id: itemId, tripId: trip.id },
      select: { id: true },
    });
    if (!existing) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    const item = await prisma.tripExpense.update({
      where: { id: itemId },
      data: {
        ...(body.description !== undefined ? { description: body.description } : {}),
        ...(body.amount !== undefined ? { amount: body.amount } : {}),
        ...(body.date !== undefined ? { date: parseIsoDate(body.date) } : {}),
        ...(body.category !== undefined ? { category: body.category } : {}),
        ...(body.location !== undefined ? { location: body.location || null } : {}),
        ...(body.paymentMethod !== undefined ? { paymentMethod: body.paymentMethod } : {}),
        ...(body.notes !== undefined ? { notes: body.notes || null } : {}),
      },
    });
    res.json(serializeExpense(item));
  } catch (error) {
    next(error);
  }
});

travelModulesRouter.delete("/:id/expenses/:itemId", async (req, res, next) => {
  try {
    const trip = await requireAccessibleTrip(req, res);
    if (!trip) {
      return;
    }
    const itemId = paramId(req, "itemId");
    if (!itemId) {
      res.status(400).json({ error: "Invalid input" });
      return;
    }
    const existing = await prisma.tripExpense.findFirst({
      where: { id: itemId, tripId: trip.id },
      select: { id: true },
    });
    if (!existing) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    await prisma.tripExpense.delete({ where: { id: itemId } });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

travelModulesRouter.get("/:id/notes", async (req, res, next) => {
  try {
    const trip = await requireAccessibleTrip(req, res);
    if (!trip) {
      return;
    }
    const items = await prisma.tripNote.findMany({
      where: { tripId: trip.id },
      orderBy: { createdAt: "desc" },
    });
    res.json(
      items.map((item) => ({
        id: item.id,
        title: item.title,
        content: item.content,
        createdAt: item.createdAt.toISOString(),
        updatedAt: item.updatedAt.toISOString(),
      })),
    );
  } catch (error) {
    next(error);
  }
});

travelModulesRouter.post("/:id/notes", async (req, res, next) => {
  try {
    const trip = await requireAccessibleTrip(req, res);
    if (!trip) {
      return;
    }
    const body = parseBody(tripNoteCreateSchema, req, res);
    if (!body) {
      return;
    }
    const item = await prisma.tripNote.create({
      data: {
        tripId: trip.id,
        title: body.title || null,
        content: body.content,
      },
    });
    res.status(201).json({
      id: item.id,
      title: item.title,
      content: item.content,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    });
  } catch (error) {
    next(error);
  }
});

travelModulesRouter.patch("/:id/notes/:itemId", async (req, res, next) => {
  try {
    const trip = await requireAccessibleTrip(req, res);
    if (!trip) {
      return;
    }
    const itemId = paramId(req, "itemId");
    if (!itemId) {
      res.status(400).json({ error: "Invalid input" });
      return;
    }
    const body = parseBody(tripNoteUpdateSchema, req, res);
    if (!body) {
      return;
    }
    const existing = await prisma.tripNote.findFirst({
      where: { id: itemId, tripId: trip.id },
      select: { id: true },
    });
    if (!existing) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    if (body.content !== undefined && !body.content.trim()) {
      res.status(400).json({ error: "Invalid input" });
      return;
    }
    const item = await prisma.tripNote.update({
      where: { id: itemId },
      data: {
        ...(body.title !== undefined ? { title: body.title || null } : {}),
        ...(body.content !== undefined ? { content: body.content } : {}),
      },
    });
    res.json({
      id: item.id,
      title: item.title,
      content: item.content,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    });
  } catch (error) {
    next(error);
  }
});

travelModulesRouter.delete("/:id/notes/:itemId", async (req, res, next) => {
  try {
    const trip = await requireAccessibleTrip(req, res);
    if (!trip) {
      return;
    }
    const itemId = paramId(req, "itemId");
    if (!itemId) {
      res.status(400).json({ error: "Invalid input" });
      return;
    }
    const existing = await prisma.tripNote.findFirst({
      where: { id: itemId, tripId: trip.id },
      select: { id: true },
    });
    if (!existing) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    await prisma.tripNote.delete({ where: { id: itemId } });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});
