// Opening hours, shared by the website and the order server.
// Days are 0 (Sunday) to 6 (Saturday). Times are 24-hour "HH:MM", in TIME_ZONE.
export const TIME_ZONE = "Europe/Dublin";

export const HOURS = [
  { label: "Mon – Thu", days: [1, 2, 3, 4], open: "16:00", close: "23:00" },
  { label: "Friday", days: [5], open: "16:00", close: "00:00" },
  { label: "Saturday", days: [6], open: "13:00", close: "00:00" },
  { label: "Sunday", days: [0], open: "13:00", close: "23:00" },
];
