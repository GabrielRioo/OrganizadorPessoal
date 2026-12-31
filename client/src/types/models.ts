export type GameStatus = "WISHLIST" | "BACKLOG" | "PLAYING" | "PAUSED" | "PLAYED" | "ABANDONED" | "SHELVED" | "ONLINE" | "CASUAL" | "EVENTUAL";
export type MediaKind = "MOVIE" | "SERIES" | "ANIME";
export type MediaStatus = "WATCHLIST" | "WATCHING" | "PAUSED" | "WAITING" | "WATCHED";
export type MediaRating = "GREAT" | "GOOD" | "OKAY" | "BAD" | "TERRIBLE";
export type TripStatus = "PLANNED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
export type TripScope = "upcoming" | "done" | "cancelled" | "";
export type ItineraryCategory = "MEAL" | "BEACH" | "TOUR" | "TRANSPORT" | "LODGING" | "SHOPPING" | "EVENT" | "OTHER";
export type ExpenseCategory =
  | "LODGING"
  | "TRANSPORT"
  | "FOOD"
  | "ACTIVITIES"
  | "TICKETS"
  | "SHOPPING"
  | "TAXI"
  | "FUEL"
  | "FEES"
  | "OTHER";
export type PaymentMethod = "CASH" | "DEBIT" | "CREDIT" | "PIX" | "TRANSFER" | "OTHER";
export type PackingCategory =
  | "CLOTHES"
  | "HYGIENE"
  | "HEALTH"
  | "SHOES"
  | "ELECTRONICS"
  | "BEACH"
  | "DOCUMENTS"
  | "ACCESSORIES"
  | "OTHER";
export type ProjectStatus = "PLANNED" | "IN_PROGRESS" | "PAUSED" | "DONE";
export type TaskKind = "TASK" | "IDEA";
export type TaskStatus = "TODO" | "DOING" | "DONE";

export type Game = {
  id: string;
  title: string;
  platform: string;
  status: GameStatus;
  queuePosition: number | null;
  notes: string | null;
  coverUrl: string | null;
  playtimeHours: number | null;
  createdAt: string;
  updatedAt: string;
};

export type MediaItem = {
  id: string;
  title: string;
  kind: MediaKind;
  status: MediaStatus;
  currentSeason: number | null;
  currentEpisode: number | null;
  rating: MediaRating | null;
  genre: string | null;
  watchedOn: string | null;
  notes: string | null;
  coverUrl: string | null;
  year: number | null;
  createdAt: string;
  updatedAt: string;
};

export type TripShare = {
  userId: string;
  label: string;
};

export type Trip = {
  id: string;
  name: string;
  destination: string;
  country: string;
  state: string | null;
  city: string | null;
  startDate: string;
  endDate: string;
  budget: number | null;
  notes: string | null;
  status: TripStatus;
  expensesTotal: number;
  checklistTotal: number;
  checklistPrepared: number;
  notesCount: number;
  itineraryActivities: number;
  isOwner: boolean;
  shares: TripShare[];
  createdAt: string;
  updatedAt: string;
};

export type ItineraryItem = {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  scheduledTime: string | null;
  category: ItineraryCategory | null;
  isCompleted: boolean;
  sortOrder: number;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ItineraryDay = {
  id: string;
  date: string;
  dayNumber: number;
  notes: string | null;
  isOutOfRange: boolean;
  items: ItineraryItem[];
};

export type TripChecklistItem = {
  id: string;
  name: string;
  quantity: number;
  category: PackingCategory | null;
  isPrepared: boolean;
  createdAt: string;
  updatedAt: string;
};

export type PackingItem = {
  id: string;
  name: string;
  quantity: number;
  category: PackingCategory | null;
  createdAt: string;
  updatedAt: string;
};

export type TripExpense = {
  id: string;
  description: string;
  amount: number;
  date: string;
  category: ExpenseCategory;
  location: string | null;
  paymentMethod: PaymentMethod | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

export type TripNote = {
  id: string;
  title: string | null;
  content: string;
  createdAt: string;
  updatedAt: string;
};

export type Project = {
  id: string;
  title: string;
  status: ProjectStatus;
  description: string | null;
  deadline: string | null;
  published: boolean;
  monetize: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Task = {
  id: string;
  title: string;
  kind: TaskKind;
  status: TaskStatus;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Countdown = {
  id: string;
  title: string;
  targetDate: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

export type BuyStatus = "WANT" | "RESEARCHING" | "WAITING_DEAL" | "BOUGHT" | "DROPPED";
export type BuyPriority = "HIGH" | "MEDIUM" | "LOW";
export type BuyCurrency = "BRL" | "USD" | "EUR";

export type BuyLink = {
  url: string;
  label: string | null;
};

export type BuyItem = {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  currentPrice: number | null;
  targetPrice: number | null;
  currency: BuyCurrency;
  quantity: number;
  priority: BuyPriority;
  status: BuyStatus;
  links: BuyLink[];
  notes: string | null;
  hasImage: boolean;
  createdAt: string;
  updatedAt: string;
};

export type PomodoroSession = {
  id: string;
  startedAt: string;
  endedAt: string | null;
  durationMin: number;
  label: string | null;
  createdAt: string;
};

export type DashboardBuyItem = {
  id: string;
  name: string;
  currentPrice: number | null;
  currency: BuyCurrency;
  status: BuyStatus;
};

export type DashboardData = {
  doingTasks: Task[];
  playingGames: Game[];
  watchingMedia: MediaItem[];
  upcomingCountdowns: Countdown[];
  recentPomodoros: PomodoroSession[];
  wantToBuy: DashboardBuyItem[];
};
