/**
 * The salon's own details, shown in the footer.
 *
 * SalonBook is a fictional salon, so these are samples. The phone number is from a range
 * kept for fiction, and no real website or inbox can use a .example address. For a real
 * salon, replace everything here and set isFictional to false.
 */
export const salon = {
  phone: "555-0142",
  email: "hello@salonbook.example",
  address: ["24 Jasmine Row", "Dhaka, Bangladesh"],
  // Keep these in step with the time slots in the server's src/config/salon.ts.
  hours: ["Every day, 10:00 to 19:00", "Last appointment at 16:00"],
  social: [
    { label: "Instagram", href: "https://www.instagram.com/" },
    { label: "Facebook", href: "https://www.facebook.com/" },
    { label: "TikTok", href: "https://www.tiktok.com/" },
  ],
  isFictional: true,
};
