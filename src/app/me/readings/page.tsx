import type { Metadata } from "next";
import { AccountReadings } from "@/components/reading/AccountReadings";

export const metadata: Metadata = { title: "내 리딩 — Astune" };

export default function MyReadingsPage() {
  return <section>
    <header className="collection-heading"><h1>내가 간직한 별의 이야기</h1></header>
    <AccountReadings />
  </section>;
}
