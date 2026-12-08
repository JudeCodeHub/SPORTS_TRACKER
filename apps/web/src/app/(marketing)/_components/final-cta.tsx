import Link from "next/link";
import { Button } from "@/components/ui/button";

export function FinalCta() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="flex flex-col items-center gap-5 rounded-2xl bg-brand px-6 py-12 text-center text-brand-foreground">
        <h2 className="text-2xl font-bold sm:text-3xl">Ready to never miss a match?</h2>
        <Button asChild size="lg" className="bg-neutral-950 text-white hover:bg-neutral-900">
          <Link href="/sign-up">Get started</Link>
        </Button>
      </div>
    </section>
  );
}
