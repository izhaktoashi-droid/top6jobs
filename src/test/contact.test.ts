import { describe, expect, it } from "vitest";
import { WHATSAPP_CONTACT_URL } from "@/lib/contact";

describe("WhatsApp contact", () => {
  it("opens contact with the requested Israeli phone number", () => {
    const url = new URL(WHATSAPP_CONTACT_URL);
    expect(url.origin).toBe("https://wa.me");
    expect(url.pathname).toBe("/972545363347");
  });
});