import type { Metadata } from "next";
import { RuleManager } from "@/components/admin/RuleManager";
import { requireAdminPage } from "@/lib/auth/page-guard";

export const metadata: Metadata = { title: "규칙 버전 관리 — Astune" };

export default async function AdminRuleVersionsPage() {
  await requireAdminPage("/admin/rule-versions");
  return <section><span className="badge">Admin</span><h1 className="section-title">규칙 버전 관리</h1><p className="help">초안의 해석 문구를 작성하고 검토한 뒤 게시하세요. 게시된 버전과 변경 이력은 보존됩니다.</p><RuleManager /></section>;
}
