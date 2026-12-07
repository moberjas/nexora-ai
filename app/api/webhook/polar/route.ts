import { clerkClient } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const payload = JSON.parse(rawBody);
    const eventType = payload.type;
    const data = payload.data;

    if (
      eventType === "order.paid" ||
      eventType === "subscription.active" ||
      eventType === "subscription.created"
    ) {
      const userId =
        data?.metadata?.reference_id ||
        data?.custom_field_data?.reference_id ||
        data?.customer?.external_id;

      const customerEmail =
        data?.customer?.email || data?.user?.email;

      const client = await clerkClient();

      if (userId) {
        await client.users.updateUserMetadata(userId, {
          publicMetadata: { isPro: true },
        });
      } else if (customerEmail) {
        const users = await client.users.getUserList({
          emailAddress: [customerEmail],
        });
        if (users.data.length > 0) {
          await client.users.updateUserMetadata(users.data[0].id, {
            publicMetadata: { isPro: true },
          });
        }
      }
    }

    if (
      eventType === "subscription.canceled" ||
      eventType === "subscription.revoked"
    ) {
      const customerEmail = data?.customer?.email;
      if (customerEmail) {
        const client = await clerkClient();
        const users = await client.users.getUserList({
          emailAddress: [customerEmail],
        });
        if (users.data.length > 0) {
          await client.users.updateUserMetadata(users.data[0].id, {
            publicMetadata: { isPro: false },
          });
        }
      }
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (err) {
    console.error("Polar webhook error:", err);
    return NextResponse.json({ error: "Webhook failed" }, { status: 500 });
  }
}
