import app from "./app";
import config from "./config";
import { connectMongo } from "./lib/mongo";
import { seedAdmin, seedSampleData } from "./utils/seed";

const PORT = config.port;

const main = async () => {
    try {
        await connectMongo();
        console.log("Mongooes Connected")
        await seedAdmin();
        console.log("Admin Seeded");
        await seedSampleData();
        console.log("Sample Seed Data")
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Error starting the server:", error);
        process.exit(1);
    }
};

main();