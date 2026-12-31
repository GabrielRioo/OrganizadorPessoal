import { prisma } from "./prisma.js";
import type { TripShareView } from "./tripSerialize.js";

export function userLabel(user: { role: "OWNER" | "GUEST"; label: string | null }): string {
  if (user.role === "OWNER") {
    return user.label?.trim() && user.label !== "Owner" ? user.label : "Organizador";
  }
  return user.label?.trim() || "Convidado";
}

export async function listShareCandidates(currentUserId: string): Promise<TripShareView[]> {
  const users = await prisma.user.findMany({
    where: {
      id: { not: currentUserId },
      OR: [{ role: "OWNER" }, { role: "GUEST", accessPassword: { revokedAt: null } }],
    },
    select: { id: true, role: true, label: true },
    orderBy: [{ role: "asc" }, { label: "asc" }],
  });
  return users.map((user) => ({ userId: user.id, label: userLabel(user) }));
}

export async function listTripShares(tripId: string): Promise<TripShareView[]> {
  const shares = await prisma.tripShare.findMany({
    where: { tripId },
    include: { user: { select: { id: true, role: true, label: true } } },
    orderBy: { createdAt: "asc" },
  });
  return shares.map((share) => ({
    userId: share.user.id,
    label: userLabel(share.user),
  }));
}

export async function findShareableUser(userId: string, currentUserId: string) {
  if (userId === currentUserId) {
    return null;
  }
  return prisma.user.findFirst({
    where: {
      id: userId,
      OR: [{ role: "OWNER" }, { role: "GUEST", accessPassword: { revokedAt: null } }],
    },
    select: { id: true },
  });
}
