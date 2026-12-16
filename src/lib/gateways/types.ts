export interface CheckoutSession {
  /** Where to send the customer to pay. */
  redirectUrl: string;
  reference: string;
}
export interface PaymentGateway {
  id: "PAYTR" | "STRIPE";
  currency: "TRY" | "USD";
  /** true when real credentials are configured; otherwise the built-in mock flow is used. */
  isLive(): boolean;
  createCheckout(o: { orderNumber: string; amount: number; email: string; locale: string; origin: string }): Promise<CheckoutSession>;
}
