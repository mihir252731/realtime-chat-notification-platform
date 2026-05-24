import { connectDatabase } from "../config/db.js";
import { seedDemoData } from "./demoSeed.js";

await connectDatabase();
await seedDemoData();
console.log("Demo seed completed.");
process.exit(0);
