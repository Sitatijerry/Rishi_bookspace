import Stripe from "stripe";
import { NextResponse } from "next/server";

export async function GET() {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string);
  const price = process.env.NEXT_PUBLIC_STRIPE_PRICE_ID as string;
  const url = process.env.NEXT_PUBLIC_APP_URL as string;
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price, quantity: 1 }],
    success_url: `${url}/dashboard`,
    cancel_url: `${url}/pricing`
  });
  return NextResponse.redirect(session.url as string);
}
