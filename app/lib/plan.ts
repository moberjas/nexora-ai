import { clerkClient } from "@clerk/nextjs/server";

export type Plan = "free" | "pro";
export type Kind = "chat" | "image";

// ⚙️ عدّل الأرقام من هنا (الحد اليومي لكل مستخدم)
export const LIMITS: Record<Plan, Record<Kind, number>> = {
  free: { chat: 10, image: 2 },
  pro: { chat: 300, image: 30 },
};

type Stored = {
  plan?: Plan;
  day?: string;
  chat?: number;
  image?: number;
  polarSubscriptionId?: string;
};

export type Usage = {
  plan: Plan;
  chat: { used: number; limit: number };
  image: { used: number; limit: number };
};

const today = () => new Date().toISOString().slice(0, 10);

export async function getUsage(userId: string): Promise<Usage> {
  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  const m = (user.privateMetadata ?? {}) as Stored;
  const plan: Plan = m.plan === "pro" ? "pro" : "free";
  const fresh = m.day === today();
  return {
    plan,
    chat: { used: fresh ? m.chat ?? 0 : 0, limit: LIMITS[plan].chat },
    image: { used: fresh ? m.image ?? 0 : 0, limit: LIMITS[plan].image },
  };
}

export function isAllowed(usage: Usage, kind: Kind): boolean {
  return usage[kind].used < usage[kind].limit;
}

export async function recordUse(userId: string, usage: Usage, kind: Kind) {
  const client = await clerkClient();
  await client.users.updateUserMetadata(userId, {
    privateMetadata: {
      day: today(),
      chat: usage.chat.used + (kind === "chat" ? 1 : 0),
      image: usage.image.used + (kind === "image" ? 1 : 0),
    },
  });
}

export async function setPlan(
  userId: string,
  plan: Plan,
  subscriptionId?: string
) {
  const client = await clerkClient();
  await client.users.updateUserMetadata(userId, {
    privateMetadata: {
      plan,
      ...(subscriptionId ? { polarSubscriptionId: subscriptionId } : {}),
    },
  });
}

// يحدد أي مستخدم دفع: أولاً reference_id (اللي بنرسله بالرابط)، وبعدها الإيميل
export async function resolveUserId(data: unknown): Promise<string | null> {
  const d = data as {
    metadata?: Record<string, unknown>;
    customer?: { email?: string | null; external_id?: string | null };
  };

  const ref = d?.metadata?.reference_id ?? d?.metadata?.referenceId;
  if (typeof ref === "string" && ref.startsWith("user_")) return ref;

  const ext = d?.customer?.external_id;
  if (typeof ext === "string" && ext.startsWith("user_")) return ext;

  const email = d?.customer?.email;
  if (email) {
    const client = await clerkClient();
    const res = await client.users.getUserList({ emailAddress: [email] });
    if (res.data.length === 1) return res.data[0].id;
  }
  return null;
}
