import type { Prisma } from "@prisma/client";
import type { Request, Response } from "express";
import { prisma } from "./prisma.js";
import { userIdOf } from "./session.js";

export function paramId(req: Request, key: string): string | null {
  const raw = req.params[key];
  const id = Array.isArray(raw) ? raw[0] : raw;
  return id?.trim() ? id : null;
}

export function accessibleTripWhere(userId: string): Prisma.TripWhereInput {
  return {
    OR: [{ userId }, { shares: { some: { userId } } }],
  };
}

type TripAccess = {
  id: string;
  userId: string;
  startDate: Date;
  endDate: Date;
};

async function findTrip(
  req: Request,
  res: Response,
  where: Prisma.TripWhereInput,
): Promise<TripAccess | null> {
  const id = paramId(req, "id");
  if (!id) {
    res.status(400).json({ error: "Invalid input" });
    return null;
  }
  const trip = await prisma.trip.findFirst({
    where: { id, ...where },
    select: { id: true, userId: true, startDate: true, endDate: true },
  });
  if (!trip) {
    res.status(404).json({ error: "Not found" });
    return null;
  }
  return trip;
}

export async function requireAccessibleTrip(req: Request, res: Response): Promise<TripAccess | null> {
  return findTrip(req, res, accessibleTripWhere(userIdOf(req)));
}

export async function requireOwnedTrip(req: Request, res: Response): Promise<TripAccess | null> {
  return findTrip(req, res, { userId: userIdOf(req) });
}
