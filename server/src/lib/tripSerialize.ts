import type { Prisma, Trip } from "@prisma/client";
import { formatIsoDate } from "./isoDate.js";

export function decimalToNumber(value: Prisma.Decimal | null | undefined): number | null {
  return value != null ? Number(value) : null;
}

export type TripShareView = {
  userId: string;
  label: string;
};

export function serializeTrip(
  trip: Trip,
  extras?: {
    expensesTotal?: number;
    checklistTotal?: number;
    checklistPrepared?: number;
    notesCount?: number;
    itineraryActivities?: number;
    isOwner?: boolean;
    shares?: TripShareView[];
  },
) {
  return {
    id: trip.id,
    name: trip.name,
    destination: trip.destination,
    country: trip.country,
    state: trip.state,
    city: trip.city,
    startDate: formatIsoDate(trip.startDate),
    endDate: formatIsoDate(trip.endDate),
    budget: decimalToNumber(trip.budget),
    notes: trip.notes,
    status: trip.status,
    expensesTotal: extras?.expensesTotal ?? 0,
    checklistTotal: extras?.checklistTotal ?? 0,
    checklistPrepared: extras?.checklistPrepared ?? 0,
    notesCount: extras?.notesCount ?? 0,
    itineraryActivities: extras?.itineraryActivities ?? 0,
    isOwner: extras?.isOwner ?? true,
    shares: extras?.shares ?? [],
    createdAt: trip.createdAt.toISOString(),
    updatedAt: trip.updatedAt.toISOString(),
  };
}
