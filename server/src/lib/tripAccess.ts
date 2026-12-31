import type { Request, Response } from "express";
import { prisma } from "./prisma.js";
import { userIdOf } from "./session.js";

export function paramId(req: Request, key: string): string | null {
  const raw = req.params[key];
  const id = Array.isArray(raw) ? raw[0] : raw;
  return id?.trim() ? id : null;
}

export async function requireOwnedTrip(
  req: Request,
  res: Response,
): Promise<{ id: string; startDate: Date; endDate: Date } | null> {
  const id = paramId(req, "id");
  if (!id) {
    res.status(400).json({ error: "Invalid input" });
    return null;
  }
  const trip = await prisma.trip.findFirst({
    where: { id, userId: userIdOf(req) },
    select: { id: true, startDate: true, endDate: true },
  });
  if (!trip) {
    res.status(404).json({ error: "Not found" });
    return null;
  }
  return trip;
}
