import { Router } from "express";
import type { PackingCategory } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { parseBody } from "../lib/http.js";
import { ownedBy, requireOwnedId } from "../lib/owned.js";
import { packingItemCreateSchema, packingItemUpdateSchema } from "../validation/schemas.js";

export const packingItemsRouter = Router();

function serialize(item: {
  id: string;
  name: string;
  quantity: number;
  category: PackingCategory | null;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: item.id,
    name: item.name,
    quantity: item.quantity,
    category: item.category,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  };
}

packingItemsRouter.get("/", async (req, res, next) => {
  try {
    const items = await prisma.packingItem.findMany({
      where: ownedBy(req),
      orderBy: [{ category: "asc" }, { name: "asc" }],
    });
    res.json(items.map(serialize));
  } catch (error) {
    next(error);
  }
});

packingItemsRouter.post("/", async (req, res, next) => {
  try {
    const body = parseBody(packingItemCreateSchema, req, res);
    if (!body) {
      return;
    }
    const item = await prisma.packingItem.create({
      data: {
        ...ownedBy(req),
        name: body.name,
        quantity: body.quantity ?? 1,
        category: body.category ?? null,
      },
    });
    res.status(201).json(serialize(item));
  } catch (error) {
    next(error);
  }
});

packingItemsRouter.patch("/:id", async (req, res, next) => {
  try {
    const body = parseBody(packingItemUpdateSchema, req, res);
    if (!body) {
      return;
    }
    const id = await requireOwnedId(req, res, (rowId, userId) =>
      prisma.packingItem.findFirst({ where: { id: rowId, userId }, select: { id: true } }),
    );
    if (!id) {
      return;
    }
    const item = await prisma.packingItem.update({
      where: { id },
      data: {
        ...(body.name !== undefined ? { name: body.name } : {}),
        ...(body.quantity !== undefined ? { quantity: body.quantity } : {}),
        ...(body.category !== undefined ? { category: body.category } : {}),
      },
    });
    res.json(serialize(item));
  } catch (error) {
    next(error);
  }
});

packingItemsRouter.delete("/:id", async (req, res, next) => {
  try {
    const id = await requireOwnedId(req, res, (rowId, userId) =>
      prisma.packingItem.findFirst({ where: { id: rowId, userId }, select: { id: true } }),
    );
    if (!id) {
      return;
    }
    await prisma.packingItem.delete({ where: { id } });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});
