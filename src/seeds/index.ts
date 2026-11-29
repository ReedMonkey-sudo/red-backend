// import logger from "@/config/logger";
// import { clearDatabase } from "./sections/clear";
// import type { SeedContext } from "./sections/types";
// import { seedAdmin } from "./sections/admin";
// import { seedUsers } from "./sections/user";
// import { seedFamilies } from "./sections/family";
// import { seedGeneralCategories } from "./sections/general-category";
// import { seedVendorCategories } from "./sections/vendor-category";
// import { seedCategories } from "./sections/category";
// import { seedBusinesses } from "./sections/businesses";
// import { seedTags } from "./sections/tags";
// import { seedVendorVenues } from "./sections/vendor-venues";
// import { seedVendorServices } from "./sections/vendor-services";
// import { seedCurrencies } from "./sections/currency";
// import { seedLocations } from "./sections/locations";
// import { seedEvents } from "./sections/event";
// import { seedEventMembers } from "./sections/event-member";
// import { seedGallery } from "./sections/gallery";
// import { seedEventVehicles } from "./sections/event-vehicle";
// import { seedGuestCategories } from "./sections/guest-category";
// import { seedRooms } from "./sections/room";
// import { seedInvitations } from "./sections/invitation";
// import { seedAssignedVehicles } from "./sections/assigned-vehicle";
// import { seedTodos } from "./sections/todo";
// import { seedAssignedTodos } from "./sections/assigned-todo";
// import { seedBudgetCategories } from "./sections/budget-category";
// import { seedCatering } from "./sections/catering";
// import { seedMenu } from "./sections/menu";
// import { seedGifts } from "./sections/gift";
// import { seedGiftAssignment } from "./sections/gift-assignment";
// import { seedExpenses } from "./sections/expense";
// import { seedPayments } from "./sections/payment";
// import { seedVendorPackages } from "./sections/vendor-package";
// import { seedPackageItems } from "./sections/package-item";
// import { seedEventVendors } from "./sections/event-vendor";
// import { seedEventPackages } from "./sections/event-package";
// import { seedEventPackageItems } from "./sections/event-package-item";
// import { seedEventVendorContracts } from "./sections/event-vendor-contract";
// import { seedReviews } from "./sections/review";
// import { seedFavourites } from "./sections/favourites";
// import { seedPerformance } from "./sections/performance";
// import { seedCommunity } from "./sections/community";
// import { seedQuiz } from "./sections/quiz";
// import { seedWordPuzzle } from "./sections/word-puzzle";
// import { seedPicturePuzzle } from "./sections/picture-puzzle";
// import { seedLeaderboard } from "./sections/leaderboard";
// import { seedJobs } from "./sections/job";
// import { seedMarketplace } from "./sections/marketplace";

// const seed = async () => {
//   try {
//     logger.info("🌱 Starting database seeding...");

//     const ctx: SeedContext = {
//       userMap: new Map(),
//       businessMap: new Map(),
//     };

//     // Clear DB
//     await clearDatabase();

//     // 1. Admin
//     await seedAdmin(ctx);
//     // 2. Users
//     await seedUsers(ctx);
//     // 3. Families
//     await seedFamilies(ctx);
//     // 4. General Categories
//     await seedGeneralCategories(ctx);
//     // 4.5. Vendor Categories
//     await seedVendorCategories(ctx);
//     // 5. Category
//     await seedCategories(ctx);
//     // 5.5. Currencies
//     await seedCurrencies(ctx);
//     // 5.6. Locations (Countries & Cities)
//     await seedLocations();
//     // 6. Businesses
//     await seedBusinesses(ctx);
//     // 6.5. Tags
//     await seedTags(ctx);
//     // 7. Vendor Venues
//     await seedVendorVenues(ctx);
//     // 8. Vendor Services
//     await seedVendorServices(ctx);
//     // 9. Events
//     await seedEvents(ctx);
//     // 10. Event Member
//     await seedEventMembers(ctx);
//     // 10.5. Gallery
//     await seedGallery(ctx);
//     // 11. Event Vehicles
//     await seedEventVehicles(ctx);
//     // 12. Guest Categories
//     await seedGuestCategories(ctx);
//     // 12.5. Event Vendors (must be before rooms: event_room references event_vendor_contact)
//     await seedEventVendors(ctx);
//     // 13. Rooms
//     await seedRooms(ctx);
//     // 14. Invitations
//     await seedInvitations(ctx);
//     // 15. Assigned Vehicles
//     await seedAssignedVehicles(ctx);
//     // 16. Todos
//     await seedTodos(ctx);
//     // 16.5. Assigned Todos
//     await seedAssignedTodos(ctx);
//     // 17. Budget Categories
//     await seedBudgetCategories(ctx);
//     // 18. Catering
//     await seedCatering(ctx);
//     // 19. Menu
//     await seedMenu(ctx);
//     // 20. Gift Categories & Gifts
//     await seedGifts(ctx);
//     // 21. Gift Assignment
//     await seedGiftAssignment(ctx);
//     // 22. Expenses
//     await seedExpenses(ctx);
//     // 23. Payments
//     await seedPayments(ctx);
//     // 24. Vendor Packages
//     await seedVendorPackages(ctx);
//     // 25. Package Items
//     await seedPackageItems(ctx);
//     // 26. Event Packages
//     await seedEventPackages(ctx);
//     // 28. Event Package Items
//     await seedEventPackageItems(ctx);
//     // 29. Event Vendor Contracts
//     await seedEventVendorContracts(ctx);
//     // 30. Reviews
//     await seedReviews(ctx);
//     // 31. Favourites
//     await seedFavourites(ctx);
//     // 32. Performance Playlists & Performers
//     await seedPerformance(ctx);
//     // 33. Community Rooms, Posts, Comments & Votes
//     await seedCommunity(ctx);
//     // 33.5. Quiz Games, Questions, Participants & Answers
//     await seedQuiz(ctx);
//     // 33.6. Word Puzzle Games, Words, Players & Found Words
//     await seedWordPuzzle(ctx);
//     // 33.7. Picture Puzzle Games, Pieces, Hints & Scans
//     await seedPicturePuzzle(ctx);
//     // 34. Leaderboard winners (event points ledger)
//     await seedLeaderboard(ctx);
//     // 35. Jobs and Job Applications
//     await seedJobs(ctx);
//     // 36. Marketplace Listings and Images
//     await seedMarketplace(ctx);

//     logger.info("✨ Database seeding completed successfully! ✨");
//     return { success: true, message: "Database successfully cleared and seeded with an expanded realistic mock dataset." };

//   } catch (error: any) {
//     logger.error("❌ Seeding failed with error: %s", error.message || error);
//     if (error.detail) logger.error("🔍 Postgres Detail: %s", error.detail);
//     if (error.hint) logger.error("🔍 Postgres Hint: %s", error.hint);
//     const cause = error.cause;
//     if (cause) {
//       logger.error("🔍 Cause Message: %s", cause.message);
//       if (cause.detail) logger.error("🔍 Cause Detail: %s", cause.detail);
//       if (cause.hint) logger.error("🔍 Cause Hint: %s", cause.hint);
//     }
//     throw error;
//   }
// };

// // If run directly from command line (Bun or tsx/node)
// if (typeof require !== "undefined" && require.main === module) {
//   seed().then(() => {
//     logger.info("Seeding script terminated successfully");
//     process.exit(0);
//   }).catch((err) => {
//     logger.error("CLI Seeding failed: %s", err);
//     process.exit(1);
//   });
// } else if (typeof (globalThis as any).Bun !== "undefined" && (import.meta as any).main) {
//   seed().then(() => {
//     logger.info("Seeding script terminated successfully");
//     process.exit(0);
//   }).catch((err) => {
//     logger.error("CLI Seeding failed: %s", err);
//     process.exit(1);
//   });
// }

// export default seed;
