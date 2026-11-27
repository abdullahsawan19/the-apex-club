import { DEFAULT_SESSION_SLOTS } from "@/lib/schedule";

const firstSlot = DEFAULT_SESSION_SLOTS[0];
const lastSlot = DEFAULT_SESSION_SLOTS[DEFAULT_SESSION_SLOTS.length - 1];

export const SITE = {
  name: "The Apex Club",
  email: "abdullahsawan19@gmail.com",
  whatsappNumber: "201000525917",
  whatsappDisplay: "+20 100 052 5917",
  addressLines: ["9th District", "El Obour City, Egypt"],
  hours: `Daily, ${firstSlot.split(" - ")[0]} to ${lastSlot.split(" - ")[1]} (Cairo time)`,
};

export const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("9th District, El Obour City, Egypt")}`;

export function getWhatsAppUrl(message?: string): string {
  const base = `https://wa.me/${SITE.whatsappNumber}`;

  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}