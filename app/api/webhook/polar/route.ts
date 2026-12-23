import { Webhooks } from "@polar-sh/nextjs";
import { resolveUserId, setPlan } from "../../../lib/plan";

export const POST = Webhooks({
  webhookSecret: process.env.POLAR_WEBHOOK_SECRET!,

  // الاشتراك صار فعّال (دفع ناجح) → فعّل PRO
  onSubscriptionActive: async (payload) => {
    const userId = await resolveUserId(payload.data);
    if (!userId) {
      console.error("Polar: no user found for subscription", payload.data.id);
      return;
    }
    await setPlan(userId, "pro", payload.data.id);
  },

  // الاشتراك انتهى فعلياً (إلغاء + انتهت المدة، أو فشل الدفع) → رجّعه مجاني
  onSubscriptionRevoked: async (payload) => {
    const userId = await resolveUserId(payload.data);
    if (!userId) {
      console.error("Polar: no user found for revoked sub", payload.data.id);
      return;
    }
    await setPlan(userId, "free");
  },
});
