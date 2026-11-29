// import db from "@/config/db/index";
// import { invitation, guestCategoryschema } from "./config/db/schema";
// import { inArray } from "drizzle-orm";
// import logger from "./config/logger";

// const normalize = (s: string) => s.trim().toLowerCase();

// const invitationList = async () => {
//   await db.transaction(async (tx) => {

//     const invitations = await tx
//       .select({ id: invitation.id, category: invitation.category, eventId: invitation.eventId })
//       .from(invitation);

//     // All existing guest categories
//     let categories = await tx
//       .select({
//         id: guestCategoryschema.id,
//         category_title: guestCategoryschema.category_title,
//         eventId: guestCategoryschema.eventId,
//       })
//       .from(guestCategoryschema);

//     const invitationCategoryId: Map<number, number> = new Map();

//     for (const inv of invitations) {
//       // Skip invitations with no usable category value
//       if (!inv.category?.trim()) {
//         console.warn(`Invitation ${inv.id} has no category, skipping`);
//         continue;
//       }

//       // Try to find a matching category for this event (normalized comparison)
//       let matchingCategory = categories.find(
//         (c) => c.eventId === inv.eventId && normalize(c.category_title) === normalize(inv.category)
//       );

//       // If none exists, create it and cache it so later invitations reuse it
//       if (!matchingCategory) {
//         const [newCategory] = await tx
//           .insert(guestCategoryschema)
//           .values({
//             category_title: inv.category,
//             eventId: inv.eventId,
//           })
//           .returning({
//             id: guestCategoryschema.id,
//             category_title: guestCategoryschema.category_title,
//             eventId: guestCategoryschema.eventId,
//           });

//         matchingCategory = newCategory;
//         categories.push(newCategory as any);
//       }


//       invitationCategoryId.set(inv.id, matchingCategory?.id as any);
//     }

//     // Group invitation ids by categoryId for bulk update
//     const categoryInvitationIds: Map<number, number[]> = new Map();
//     for (const [invitationId, categoryId] of invitationCategoryId.entries()) {
//       const list = categoryInvitationIds.get(categoryId) ?? [];
//       list.push(invitationId);
//       categoryInvitationIds.set(categoryId, list);
//     }

//     // Bulk update invitations with their resolved categoryId
//     for (const [categoryId, invitationIds] of categoryInvitationIds.entries()) {
//       if (invitationIds.length === 0) continue;
//       await tx
//         .update(invitation)
//         .set({ categoryId })
//         .where(inArray(invitation.id, invitationIds));
//     }

//     logger.debug(`Updated ${invitationCategoryId.size} of ${invitations.length} invitations`);
//   });
// };

// export default invitationList;
