import Stripe from "stripe";
import { NextResponse } from "next/server";
import { headers } from "next/headers";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: Request) {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string);
  const sig = (await headers()).get("stripe-signature") as string;
  const buf = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      buf,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET as string
    );
  } catch (err) {
    return new NextResponse("", { status: 400 });
  }
  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const email =
      session.customer_details?.email || session.customer_email || "";
    const admin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL as string,
      process.env.SUPABASE_SERVICE_ROLE_KEY as string
    );
    const { data: users } = await admin.auth.admin.listUsers({
      page: 1,
      perPage: 200,
    });
    const matched = users?.users.find((u) => u.email === email);
    if (matched?.id) {
      await admin
        .from("app.entitlements")
        .upsert({ user_id: matched.id as any, product: "pro", active: true });
    }
  }
  return NextResponse.json({ received: true });
}
