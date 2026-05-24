import { getDb } from "../api/queries/connection";
import { runSeed } from "./seed-data";

async function main() {
  const db = getDb();
  console.log("Seeding database...");
  const result = await runSeed(db);
  console.log(result);
  console.log("\n=== Login Credentials (password: password123) ===");
  console.log("Admin:    admin@eduflow.com");
  console.log("Teacher:  rajesh@eduflow.com");
  console.log("Student:  student1@eduflow.com");
  console.log("Parent:   amitshah@parent.com");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
