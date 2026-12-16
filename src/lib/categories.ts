export const CATEGORIES = ["PRODUCTS", "DIGITAL", "APPEARANCES", "CLUB", "PROJECTS"] as const;
export type Category = (typeof CATEGORIES)[number];
export const CATEGORY_ICON: Record<Category, string> = {
  PRODUCTS: "🧤", DIGITAL: "📱", APPEARANCES: "🎤", CLUB: "🏟️", PROJECTS: "🤝",
};
export const ORDER_FLOW = [
  "PAYMENT_RECEIVED", "PENDING_APPROVAL", "SENT_TO_ATHLETE", "ATHLETE_APPROVED", "DELIVERED",
] as const;
export const ALL_STATUSES = ["AWAITING_PAYMENT", ...ORDER_FLOW, "CANCELLED", "REFUNDED"] as const;
