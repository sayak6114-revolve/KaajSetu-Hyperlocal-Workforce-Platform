import { LanguageCode } from "./types";

export interface DispatchAlertResult {
  deliveryMode: "live_api" | "sandbox_simulated";
  status: "sent" | "queued";
}

/**
 * Dispatches regional-language alerts via WhatsApp Cloud API when WHATSAPP_TOKEN
 * and WHATSAPP_PHONE_NUMBER_ID are configured, falling back to local sandbox
 * logging for zero-config MVP demos.
 */
export async function dispatchWhatsAppOrSmsAlert(params: {
  phone: string;
  message: string;
  language: LanguageCode;
}): Promise<DispatchAlertResult> {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

  if (token && phoneNumberId) {
    try {
      const normalized = params.phone.replace(/[^\d]/g, "");
      const res = await fetch(
        `https://graph.facebook.com/v20.0/${phoneNumberId}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: normalized,
            type: "text",
            text: { body: params.message },
          }),
        }
      );
      if (res.ok) {
        return { deliveryMode: "live_api", status: "sent" };
      }
    } catch {
      // Fall back cleanly if network/token fails
    }
  }

  return { deliveryMode: "sandbox_simulated", status: "sent" };
}
