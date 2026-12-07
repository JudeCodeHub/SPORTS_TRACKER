import { db, pool } from "./db";
import { sport } from "../src/db/schema";

const sports = [
  { slug: "football", name: "Football", isActive: true },
  { slug: "cricket", name: "Cricket", isActive: false },
  { slug: "f1", name: "F1", isActive: false },
  { slug: "motogp", name: "MotoGP", isActive: false },
  { slug: "tennis", name: "Tennis", isActive: false },
  { slug: "badminton", name: "Badminton", isActive: false },
  { slug: "basketball", name: "Basketball", isActive: false },
];

async function main() {
  for (const s of sports) {
    await db
      .insert(sport)
      .values(s)
      .onConflictDoUpdate({
        target: sport.slug,
        set: { name: s.name, isActive: s.isActive },
      });
  }
  console.log(`Seeded ${sports.length} sports.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
