export function tierName(tier: number): string {
  switch (tier) {
    case 1:
      return "First Contribution";
    case 2:
      return "Merged Contributor";
    case 3:
      return "Trusted Contributor";
    case 4:
      return "Core Contributor";
    default:
      return "Unknown Tier";
  }
}