import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isOwner, requireOwner } from "@/lib/hq/auth";
import { HQ_EMPTY_CARDS, findEmptyCard } from "@/lib/hq/emptyCards";
import EmptyCard from "@/components/hq/EmptyCard";

export const dynamic = "force-dynamic";

// Signed out, the 404 must carry no HQ wording, so the title is only set for the owner.
export async function generateMetadata({ params }: { params: Promise<{ card: string }> }): Promise<Metadata> {
  if (!(await isOwner())) return {};
  const c = findEmptyCard((await params).card);
  return c ? { title: `${c.title} – ESP HQ` } : {};
}

export default async function HqEmptyCardPage({ params }: { params: Promise<{ card: string }> }) {
  await requireOwner();
  const card = findEmptyCard((await params).card);
  if (!card) notFound();
  const idx = HQ_EMPTY_CARDS.indexOf(card);
  const prev = HQ_EMPTY_CARDS[idx - 1];
  const next = HQ_EMPTY_CARDS[idx + 1];
  const link = "inline-flex min-h-11 items-center text-sm font-bold text-[#0E2141] hover:underline";
  return (
    <div className="space-y-4">
      <Link href="/hq" className={link}>
        ← Back to HQ
      </Link>
      <EmptyCard card={card} headingLevel="h1" />
      <nav aria-label="Other cards" className="flex items-center justify-between gap-3">
        {prev ? (
          <Link href={`/hq/cards/${prev.slug}`} className={link}>
            ← {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={`/hq/cards/${next.slug}`} className={link}>
            {next.title} →
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}
