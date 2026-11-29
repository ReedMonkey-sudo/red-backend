import db from "@/config/db/index";
import users from "./schema";
import type { UserColumn } from "./resource";
import Repository from "./repository";
import { sql, not, eq, or, type SQL } from "drizzle-orm";

class User {
  private static toDateString(
    value: string | Date | null | undefined,
  ): string | null | undefined {
    if (value === null) return null;
    if (value === undefined || value === "") return undefined;
    if (value instanceof Date) return value.toISOString().split("T")[0];
    return value.includes("T") ? value.split("T")[0] : value;
  }

  static async findAllAndCount(params: any) {
    const { page, limit, email, phone } = params;
    const conditions: SQL[] = [];
    if (email) {
      conditions.push(eq(users.email, email));
    }
    if (phone) {
      conditions.push(eq(users.phone, phone));
    }
    const offset = (page - 1) * limit;
    const result = await db
      .select(Repository.selectQuery)
      .from(users)
      .where(conditions.length ? or(...conditions) : not(eq(users.id, 1)))
      .limit(limit)
      .offset(offset);

    const [{ count }]: any = await db
      .select({ count: sql<number>`count(*)` })
      .from(users)
      .where(not(eq(users.id, 1)));
    return {
      items: result,
      page,
      totalItems: parseInt(count.toString(), 10),
      totalPages: Math.ceil(count / limit),
    };
  }
  static async findAllInvitation(params: any) {
    const { page, limit, email, phone } = params;
    const conditions: SQL[] = [];
    if (email) {
      conditions.push(eq(users.email, email));
    }
    if (phone) {
      conditions.push(eq(users.phone, phone));
    }
    const offset = (page - 1) * limit;
    const result = await db
      .select(Repository.selectQuery)
      .from(users)
      .where(conditions.length ? or(...conditions) : not(eq(users.id, 1)))
      .limit(limit)
      .offset(offset);

    const [{ count }]: any = await db
      .select({ count: sql<number>`count(*)` })
      .from(users)
      .where(not(eq(users.id, 1)));
    return {
      items: result,
      page,
      totalItems: parseInt(count.toString(), 10),
      totalPages: Math.ceil(count / limit),
    };

  }

  static async create(params: Partial<UserColumn>, password: string) {
    const insertParams: any = {
      ...params,
      dateOfBirth: User.toDateString(params.dateOfBirth),
      phone: params.phone ?? `+977${Date.now()}`,
      password,
    };


    const result = await db.insert(users).values(insertParams).returning();
    return result[0];
  }

  static async find(
    params: Partial<UserColumn>,
    options: { includePassword: true },
  ): Promise<(UserColumn & { password: string }) | null>;
  static async find(
    params: Partial<UserColumn>,
    options?: { includePassword?: false },
  ): Promise<UserColumn | null>;
  static async find(
    params: Partial<UserColumn>,
    options: { includePassword?: boolean } = {},
  ): Promise<(UserColumn & { password: string }) | UserColumn | null> {
    const { id, email, phone } = params;
    const conditions = [];
    if (id !== undefined) {
      conditions.push(eq(users.id, id));
    }
    if (email !== undefined && email !== null) {
      conditions.push(eq(users.email, email));
    }

    if (phone !== undefined) {
      conditions.push(eq(users.phone, phone));
    }

    if (conditions.length === 0) {
      return null;
    }
    const selectShape = options.includePassword
      ? Repository.authSelectQuery
      : Repository.selectQuery;

    const result = await db
      .select(selectShape)
      .from(users)
      .where(conditions.length === 1 ? conditions[0] : or(...conditions));
    return result[0] || null;
  }
  static async update(
    params: Partial<UserColumn | { password: string }>,
    id: number,
  ) {
    const updatedParams: any = {
      ...params,
    };

    if ("dateOfBirth" in updatedParams) {
      const normalizedDate = User.toDateString(updatedParams.dateOfBirth);
      if (normalizedDate !== undefined) updatedParams.dateOfBirth = normalizedDate;
      else delete updatedParams.dateOfBirth;
    }

    const result: any = await db
      .update(users)
      .set(updatedParams)
      .where(eq(users.id, id))
      .returning();
    return result[0] || null;
  }
  static async destroy(id: number) {
    const result = await db.delete(users).where(eq(users.id, id)).returning();
    return result;
  }
}

export default User;
