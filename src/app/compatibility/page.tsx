import type { Metadata } from "next";
import { CompatibilityView } from "@/components/compatibility/CompatibilityView";

export const metadata: Metadata = {
  title: "별 궁합 — Astune",
  description: "두 사람이 태어난 순간 머리 위에 있던 별로 보는 연애·친구·가족·동료 궁합.",
};

export default function CompatibilityPage() {
  return <CompatibilityView />;
}
