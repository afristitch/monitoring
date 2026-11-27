import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-GH", {
    style: "currency",
    currency: "GHS",
  }).format(amount);
}

export function isProOrg(
  org?: {
    subscriptionPlan?: string | null;
    subscriptionStatus?: string | null;
    subscriptionEndsAt?: string | null;
  } | null
): boolean {
  if (!org) return false;
  const plan = (org.subscriptionPlan || "").toLowerCase();
  if (plan === "premium" || plan.includes("pro") || plan.includes("premium")) {
    return true;
  }
  // RevenueCat or legacy records may have active status + future expiration date even if plan name wasn't 'premium'
  if (
    org.subscriptionStatus === "active" &&
    org.subscriptionEndsAt &&
    new Date(org.subscriptionEndsAt) > new Date()
  ) {
    return true;
  }
  return false;
}
