import { z } from "zod";
import { isAllowedCoverUrl } from "../lib/coverUrl.js";

const notes = z.string().trim().max(2000).optional().nullable();

const coverUrl = z
  .string()
  .trim()
  .max(500)
  .nullable()
  .optional()
  .transform((value) => (value === "" ? null : value))
  .refine((value) => value == null || isAllowedCoverUrl(value), "Invalid cover URL");

export const loginSchema = z
  .object({
    password: z.string().trim().min(1).max(200),
  })
  .strict();

export const accessPasswordCreateSchema = z
  .object({
    label: z.string().trim().min(1).max(80),
    password: z
      .string()
      .trim()
      .max(200)
      .optional()
      .nullable()
      .transform((value) => (!value ? undefined : value))
      .refine((value) => value === undefined || value.length >= 8, "Password too short"),
  })
  .strict();

export const gameCreateSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    platform: z.string().trim().min(1).max(80),
    status: z.enum(["WISHLIST", "BACKLOG", "PLAYING", "PAUSED", "PLAYED", "ABANDONED", "SHELVED", "ONLINE", "CASUAL", "EVENTUAL"]),
    queuePosition: z.number().int().min(1).max(999).optional().nullable(),
    notes,
    coverUrl,
    playtimeHours: z.number().int().min(1).max(9999).optional().nullable(),
  })
  .strict();

export const gameUpdateSchema = gameCreateSchema.partial();

export const coverIdsSchema = z
  .object({
    ids: z.array(z.string().trim().min(1).max(40)).min(1).max(60),
  })
  .strict();

export const mediaCreateSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    kind: z.enum(["MOVIE", "SERIES", "ANIME"]),
    status: z.enum(["WATCHLIST", "WATCHING", "PAUSED", "WAITING", "WATCHED"]),
    currentSeason: z.number().int().min(0).max(999).optional().nullable(),
    currentEpisode: z.number().int().min(0).max(9999).optional().nullable(),
    rating: z.enum(["GREAT", "GOOD", "OKAY", "BAD", "TERRIBLE"]).optional().nullable(),
    genre: z.string().trim().max(80).optional().nullable(),
    watchedOn: z.string().trim().max(80).optional().nullable(),
    notes,
    coverUrl,
    year: z.number().int().min(1870).max(2100).optional().nullable(),
  })
  .strict();

export const mediaUpdateSchema = mediaCreateSchema.partial();

const optionalText = (max: number) => z.string().trim().max(max).optional().nullable();

export const tripCreateSchema = z
  .object({
    name: z.string().trim().min(1).max(200),
    destination: z.string().trim().min(1).max(200),
    country: z.string().trim().min(1).max(80),
    state: optionalText(80),
    city: optionalText(80),
    startDate: z.string().date(),
    endDate: z.string().date(),
    budget: z.number().finite().min(0).max(99_999_999.99).optional().nullable(),
    notes,
    status: z.enum(["PLANNED", "IN_PROGRESS", "COMPLETED", "CANCELLED"]).optional(),
  })
  .strict()
  .refine((value) => value.endDate >= value.startDate, "End date must be on or after start date")
  .refine((value) => {
    const start = new Date(`${value.startDate}T00:00:00.000Z`);
    const end = new Date(`${value.endDate}T00:00:00.000Z`);
    const days = Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1;
    return days <= 90;
  }, "Trip cannot be longer than 90 days");

export const tripUpdateSchema = z
  .object({
    name: z.string().trim().min(1).max(200).optional(),
    destination: z.string().trim().min(1).max(200).optional(),
    country: z.string().trim().min(1).max(80).optional(),
    state: optionalText(80),
    city: optionalText(80),
    startDate: z.string().date().optional(),
    endDate: z.string().date().optional(),
    budget: z.number().finite().min(0).max(99_999_999.99).optional().nullable(),
    notes,
    status: z.enum(["PLANNED", "IN_PROGRESS", "COMPLETED", "CANCELLED"]).optional(),
  })
  .strict();

export const itineraryItemCreateSchema = z
  .object({
    itineraryDayId: z.string().trim().min(1).max(80),
    title: z.string().trim().min(1).max(200),
    description: optionalText(2000),
    location: optionalText(200),
    scheduledTime: z
      .string()
      .trim()
      .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
      .optional()
      .nullable(),
    category: z
      .enum(["MEAL", "BEACH", "TOUR", "TRANSPORT", "LODGING", "SHOPPING", "EVENT", "OTHER"])
      .optional()
      .nullable(),
    notes,
  })
  .strict();

export const itineraryItemUpdateSchema = itineraryItemCreateSchema
  .omit({ itineraryDayId: true })
  .partial()
  .extend({
    isCompleted: z.boolean().optional(),
  })
  .strict();

export const tripShareCreateSchema = z
  .object({
    userId: z.string().trim().min(1).max(80),
  })
  .strict();

const packingCategory = z.enum([
  "CLOTHES",
  "HYGIENE",
  "HEALTH",
  "SHOES",
  "ELECTRONICS",
  "BEACH",
  "DOCUMENTS",
  "ACCESSORIES",
  "OTHER",
]);

export const packingItemCreateSchema = z
  .object({
    name: z.string().trim().min(1).max(200),
    quantity: z.number().int().min(1).max(999).optional(),
    category: packingCategory.optional().nullable(),
  })
  .strict();

export const packingItemUpdateSchema = packingItemCreateSchema.partial();

export const checklistItemCreateSchema = packingItemCreateSchema;

export const checklistItemUpdateSchema = z
  .object({
    name: z.string().trim().min(1).max(200).optional(),
    quantity: z.number().int().min(1).max(999).optional(),
    category: packingCategory.optional().nullable(),
    isPrepared: z.boolean().optional(),
  })
  .strict();

export const tripExpenseCreateSchema = z
  .object({
    description: z.string().trim().min(1).max(200),
    amount: z.number().finite().min(0).max(99_999_999.99),
    date: z.string().date(),
    category: z.enum([
      "LODGING",
      "TRANSPORT",
      "FOOD",
      "ACTIVITIES",
      "TICKETS",
      "SHOPPING",
      "TAXI",
      "FUEL",
      "FEES",
      "OTHER",
    ]),
    location: optionalText(200),
    paymentMethod: z.enum(["CASH", "DEBIT", "CREDIT", "PIX", "TRANSFER", "OTHER"]).optional().nullable(),
    notes,
  })
  .strict();

export const tripExpenseUpdateSchema = tripExpenseCreateSchema.partial();

export const tripNoteCreateSchema = z
  .object({
    title: optionalText(200),
    content: z.string().trim().min(1).max(4000),
  })
  .strict();

export const tripNoteUpdateSchema = tripNoteCreateSchema.partial();

export const projectCreateSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    status: z.enum(["PLANNED", "IN_PROGRESS", "PAUSED", "DONE"]),
    description: z.string().trim().max(4000).optional().nullable(),
    deadline: z.string().date().optional().nullable(),
    published: z.boolean().optional(),
    monetize: z.boolean().optional(),
  })
  .strict();

export const projectUpdateSchema = projectCreateSchema.partial();

export const taskCreateSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    kind: z.enum(["TASK", "IDEA"]),
    status: z.enum(["TODO", "DOING", "DONE"]),
    notes,
  })
  .strict();

export const taskUpdateSchema = taskCreateSchema.partial();

export const countdownCreateSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    targetDate: z.string().date(),
    notes,
  })
  .strict();

export const countdownUpdateSchema = countdownCreateSchema.partial();

export const pomodoroCreateSchema = z
  .object({
    startedAt: z.string().datetime(),
    endedAt: z.string().datetime().optional().nullable(),
    durationMin: z.number().int().min(1).max(180),
    label: z.string().trim().max(120).optional().nullable(),
  })
  .strict();

const money = z.number().finite().min(0).max(99_999_999.99).optional().nullable();

const httpUrl = z
  .string()
  .trim()
  .max(500)
  .url()
  .refine((value) => /^https?:\/\//i.test(value), "URL must be http or https");

const buyLinkSchema = z
  .object({
    url: httpUrl,
    label: z.string().trim().max(80).optional().nullable(),
  })
  .strict();

export const buyItemCreateSchema = z
  .object({
    name: z.string().trim().min(1).max(200),
    description: z.string().trim().max(4000).optional().nullable(),
    category: z.string().trim().max(80).optional().nullable(),
    currentPrice: money,
    targetPrice: money,
    currency: z.enum(["BRL", "USD", "EUR"]).optional(),
    quantity: z.number().int().min(1).max(999).optional(),
    priority: z.enum(["HIGH", "MEDIUM", "LOW"]),
    status: z.enum(["WANT", "RESEARCHING", "WAITING_DEAL", "BOUGHT", "DROPPED"]),
    links: z.array(buyLinkSchema).max(8).optional(),
    notes,
  })
  .strict();

export const buyItemUpdateSchema = buyItemCreateSchema.partial();
