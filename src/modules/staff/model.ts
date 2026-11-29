import db from "@/config/db/index";
import { and, asc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import staff from "./schema";
import Repository from "./repository";
import type { StaffColumn, StaffRecord } from "./resource";

type StaffInsert = typeof staff.$inferInsert;
type StaffUpdate = Partial<StaffInsert>;

class Staff {
  static async findAllAndCount(params: {
    page?: string | number;
    limit?: string | number;
    search?: string;
  }) {
    const parsedPage = Number(params.page);
    const parsedLimit = Number(params.limit);
    const page =
      Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
    const limit =
      Number.isInteger(parsedLimit) && parsedLimit > 0
        ? Math.min(parsedLimit, 100)
        : 20;
    const conditions: SQL[] = [];

    const searchTerm =
      typeof params.search === "string" ? params.search.trim() : "";
    if (searchTerm) {
      const search = `%${searchTerm}%`;
      const searchCondition = or(
        ilike(staff.staffCode, search),
        ilike(staff.firstName, search),
        ilike(staff.lastName, search),
        ilike(staff.email, search),
        ilike(staff.phone, search),
      );
      if (searchCondition) conditions.push(searchCondition);
    }

    const where = conditions.length ? and(...conditions) : undefined;
    const offset = (page - 1) * limit;
    const items = await db
      .select(Repository.selectQuery)
      .from(staff)
      .where(where)
      .orderBy(asc(staff.id))
      .limit(limit)
      .offset(offset);
    const [{ count }] = await db
      .select({ count: sql<number>`count(*)` })
      .from(staff)
      .where(where);

    const totalItems = Number(count);
    return {
      items,
      page,
      totalItems,
      totalPages: Math.ceil(totalItems / limit),
    };
  }

  static async create(params: StaffInsert): Promise<StaffRecord> {
    const [created] = await db.insert(staff).values(params).returning();
    return created;
  }

  static async findById(id: number): Promise<StaffColumn | null> {
    const [result] = await db
      .select(Repository.selectQuery)
      .from(staff)
      .where(eq(staff.id, id))
      .limit(1);
    return result ?? null;
  }

  static async findByIdWithPassword(id: number): Promise<StaffRecord | null> {
    const [result] = await db
      .select(Repository.authSelectQuery)
      .from(staff)
      .where(eq(staff.id, id))
      .limit(1);
    return result ?? null;
  }

  static async findByEmailWithPassword(email: string): Promise<StaffRecord | null> {
    const [result] = await db
      .select(Repository.authSelectQuery)
      .from(staff)
      .where(eq(staff.email, email))
      .limit(1);
    return result ?? null;
  }

  static async findByStaffCode(staffCode: string): Promise<StaffColumn | null> {
    const [result] = await db
      .select(Repository.selectQuery)
      .from(staff)
      .where(eq(staff.staffCode, staffCode))
      .limit(1);
    return result ?? null;
  }

  static async findByEmail(email: string): Promise<StaffColumn | null> {
    const [result] = await db
      .select(Repository.selectQuery)
      .from(staff)
      .where(eq(staff.email, email))
      .limit(1);
    return result ?? null;
  }

  static async findByPhone(phone: string): Promise<StaffColumn | null> {
    const [result] = await db
      .select(Repository.selectQuery)
      .from(staff)
      .where(eq(staff.phone, phone))
      .limit(1);
    return result ?? null;
  }

  static async update(
    params: StaffUpdate,
    id: number,
  ): Promise<StaffRecord | null> {
    const [updated] = await db
      .update(staff)
      .set(params)
      .where(eq(staff.id, id))
      .returning();
    return updated ?? null;
  }

  static async destroy(id: number): Promise<StaffRecord | null> {
    const [deleted] = await db
      .delete(staff)
      .where(eq(staff.id, id))
      .returning();
    return deleted ?? null;
  }
}

export default Staff;
