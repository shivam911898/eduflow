import { createRouter, publicQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { runSeed } from "@db/seed-data";

export const seedRouter = createRouter({
  run: publicQuery.mutation(async () => {
    try {
      const db = getDb();
      const message = await runSeed(db);
      return { success: true, message };
    } catch (err) {
      const error = err as Error;
      return { success: false, message: error.message };
    }
  }),
});
