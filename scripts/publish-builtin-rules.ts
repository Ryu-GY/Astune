import { PrismaClient } from "@prisma/client";
import { DEFAULT_INTERPRETATION_RULES, DEFAULT_RULE_VERSION } from "../src/lib/readings/fixtures/default-rules";
import { toPrismaRule } from "../src/lib/readings/repositories/prisma-rule-mapper";
import { publishInTransaction } from "../src/server/services/rule-publishing";

/**
 * Publish the built-in rule version (src/lib/readings/fixtures/default-rules.ts) to a database that serves
 * ASTUNE_RULE_SOURCE=database. The previous published version is archived, not deleted, and saved readings keep
 * their own snapshots. Without --apply it only reports what it would do.
 *
 *   npx tsx scripts/publish-builtin-rules.ts            # dry run
 *   npx tsx scripts/publish-builtin-rules.ts --apply    # create and publish in one transaction
 */
async function main() {
  const apply = process.argv.includes("--apply");
  const db = new PrismaClient();
  try {
    const published = await db.ruleVersion.findFirst({ where: { status: "PUBLISHED" }, orderBy: { publishedAt: "desc" },
      include: { _count: { select: { rules: true } } } });
    const existing = await db.ruleVersion.findUnique({ where: { id: DEFAULT_RULE_VERSION.id } });
    const admin = await db.user.findFirst({ where: { role: "ADMIN" }, orderBy: { createdAt: "asc" } });
    console.log(JSON.stringify({
      mode: apply ? "apply" : "dry-run",
      currentlyPublished: published && { id: published.id, name: published.name, rules: published._count.rules },
      target: { id: DEFAULT_RULE_VERSION.id, name: DEFAULT_RULE_VERSION.versionCode, rules: DEFAULT_INTERPRETATION_RULES.length },
      targetAlreadyExists: existing?.status ?? false,
      adminFound: Boolean(admin),
    }, null, 2));
    if (!admin) throw new Error("No ADMIN user exists to record as the publisher.");
    if (existing?.status === "PUBLISHED") { console.log("Already published; nothing to do."); return; }
    if (existing && existing.status !== "DRAFT") throw new Error(`Target version is ${existing.status}; refusing to reuse it.`);
    if (!apply) { console.log("Dry run only. Re-run with --apply to publish."); return; }

    await db.$transaction(async tx => {
      if (!existing) {
        await tx.ruleVersion.create({ data: {
          id: DEFAULT_RULE_VERSION.id, name: DEFAULT_RULE_VERSION.versionCode,
          description: DEFAULT_RULE_VERSION.note, createdById: admin.id,
        } });
      }
      for (const rule of DEFAULT_INTERPRETATION_RULES) {
        await tx.interpretationRule.upsert({ where: { id: rule.id }, update: toPrismaRule(rule), create: toPrismaRule(rule) });
      }
      await publishInTransaction(tx, DEFAULT_RULE_VERSION.id, admin.id);
    }, { maxWait: 10000, timeout: 120000 });

    const now = await db.ruleVersion.findFirst({ where: { status: "PUBLISHED" }, include: { _count: { select: { rules: true } } } });
    console.log(`Published ${now?.name} with ${now?._count.rules} rules; ${published?.name ?? "nothing"} archived.`);
  } finally {
    await db.$disconnect();
  }
}

main().catch(error => { console.error(error instanceof Error ? error.message : error); process.exitCode = 1; });
