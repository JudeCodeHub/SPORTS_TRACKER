import Link from "next/link";
import { Button } from "@/components/ui/button";

export function FinalCta() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="flex flex-col items-center gap-5 rounded-2xl bg-accent px-6 py-12 text-center text-accent-foreground">
        <h2 className="text-2xl font-semibold sm:text-3xl">Ready to never miss a match?</h2>
        <Button asChild size="lg" variant="secondary">
          <Link href="/sign-in">Get started</Link>
        </Button>
      </div>
    </section>
  );
}
