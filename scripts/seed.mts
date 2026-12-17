/**
 * Loads the sample projects, plots and landmarks from src/data into the
 * database, so they can be edited in the admin.
 *   npm run db:seed            only when there are no projects yet
 *   npm run db:seed -- --force replace ALL projects and plots with the samples
 *
 * Other content (settings, home page, FAQ ...) needs no seeding: until it is
 * saved in the admin, the website uses the samples in src/data.
 */
import postgres from "postgres";
import { landmarks } from "../src/data/landmarks.ts";
import { plots, projects } from "../src/data/projects.ts";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Add it to .env.local (see .env.example).");
  process.exit(1);
}
const force = process.argv.includes("--force");
const sql = postgres(url, { max: 1 });

try {
  const [{ n }] = await sql<{ n: number }[]>`select count(*)::int as n from projects`;
  if (n > 0 && !force) {
    console.log(`There are already ${n} projects. Nothing changed. Use "npm run db:seed -- --force" to replace them with the samples.`);
  } else {
    await sql.begin(async (tx) => {
      await tx`delete from projects`;
      for (const p of projects) {
        await tx`insert into projects (id, slug, sort_order, published, data, landmarks)
                 values (${p.id}, ${p.slug}, ${p.sortOrder}, true, ${tx.json(p)}, ${tx.json(landmarks[p.id] ?? [])})`;
      }
      for (const p of plots) {
        await tx`insert into plots (project_id, no, status, facing, width, depth, sqft, road_width, corner, park, rate_per_sqft, price)
                 values (${p.projectId}, ${p.no}, ${p.status}, ${p.facing}, ${p.width}, ${p.depth}, ${p.sqft}, ${p.roadWidth}, ${p.corner}, ${p.park}, ${p.ratePerSqft}, ${p.price})`;
      }
      await tx`insert into audit_log (entity, entity_id, summary) values ('project', 'all', ${`Loaded ${projects.length} sample projects and ${plots.length} plots (seed script)`})`;
    });
    console.log(`Loaded ${projects.length} projects and ${plots.length} plots.`);
  }
} finally {
  await sql.end();
}
