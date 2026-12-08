import AccordionGallery from "@/components/accordion-gallery/AccordionGallery";
import { spaceGrotesk } from "@/lib/fonts";

const ITEMS: { image: string; label: string; link: string }[] = [
  { image: "/landing-page-2/messi.jpg", label: "Football", link: "" },
  { image: "/landing-page-2/lewis.jpg", label: "F1", link: "" },
  { image: "/landing-page-2/roger.jpeg", label: "Tennis", link: "" },
  { image: "/landing-page-2/virat.jpg", label: "Cricket", link: "" },
  { image: "/landing-page-2/badminton.png", label: "Badminton", link: "" },
  { image: "/landing-page-2/motogp.jpeg", label: "MotoGP", link: "" },
  { image: "/landing-page-2/curry.jpg", label: "Basketball", link: "" },
];

export function SportsStrip() {
  return (
    <section
      className="relative z-20 w-full overflow-hidden pb-10 pt-8"
      style={{
        background:
          "linear-gradient(to bottom, var(--color-background) 0px, var(--color-background) 40px, transparent 220px), " +
          "linear-gradient(to right, #2c1113 0%, var(--color-background) 22%, var(--color-background) 78%, #2c1113 100%)",
      }}
    >
      <h2 className={`text-center text-2xl font-bold sm:text-3xl ${spaceGrotesk.className}`}>
        Built for every sport
      </h2>

      <div className="mt-10 w-full px-4 sm:px-6">
        <AccordionGallery
          items={ITEMS}
          defaultIndex={0}
          height={700}
          accentColor="#f1111e"
          overlayColor="#0a0a0a"
          trigger="hover"
          autoPlay
          autoPlayInterval={2200}
        />
      </div>
    </section>
  );
}
