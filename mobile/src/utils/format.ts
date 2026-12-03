export function formatINR(amount: number): string {
  return `Rs. ${amount.toLocaleString("en-IN")}`;
}

export function formatRentRange(min: number, max: number): string {
  return `${formatINR(min)} - ${formatINR(max)}/mo`;
}

export function formatGenderLabel(g: string): string {
  if (g === "boys") return "Boys";
  if (g === "girls") return "Girls";
  return "Unisex";
}

export function formatRoomTypeLabel(rt: string): string {
  if (rt === "ac") return "AC";
  if (rt === "non_ac") return "Non-AC";
  return "AC & Non-AC";
}
