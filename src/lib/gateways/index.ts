import type { PaymentGateway } from "./types";
import type { Market } from "../market";

function mock(id: "PAYTR" | "STRIPE", currency: "TRY" | "USD", liveEnv: string[]): PaymentGateway {
  return {
    id, currency,
    isLive: () => liveEnv.every((k) => !!process.env[k]),
    async createCheckout({ orderNumber, locale, origin }) {
      // Mock flow: hosted-page stand-in at /{locale}/pay/{order}.
      // For live mode, replace this body with the provider call (PayTR get-token iframe / Stripe Checkout Session)
      // and verify the signature in /api/webhooks/{paytr|stripe}.
      return { reference: `${id.toLowerCase()}_mock_${orderNumber}`, redirectUrl: `${origin}/${locale}/pay/${orderNumber}` };
    },
  };
}
export const paytr = mock("PAYTR", "TRY", ["PAYTR_MERCHANT_ID", "PAYTR_MERCHANT_KEY", "PAYTR_MERCHANT_SALT"]);
export const stripe = mock("STRIPE", "USD", ["STRIPE_SECRET_KEY"]);
export const gatewayFor = (m: Market): PaymentGateway => (m === "TR" ? paytr : stripe);
export const gatewayById = (id: string) => (id === "PAYTR" ? paytr : stripe);
