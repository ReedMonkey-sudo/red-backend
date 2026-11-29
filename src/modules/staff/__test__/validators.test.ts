import { describe, expect, it } from "vitest";
import {
  changeOwnPasswordSchema,
  createStaffSchema,
  updateOwnProfileSchema,
  updateStaffSchema,
} from "../validators";

describe("staff validators", () => {
  it("accepts staff creation fields and normalizes date inputs", () => {
    const result = createStaffSchema.safeParse({
      staffCode: "ST-001",
      firstName: "Rina",
      lastName: "Sharma",
      email: "rina@example.com",
      phone: "+9779812345678",
      password: "secure-password",
      role: "consultant",
      employmentStatus: "active",
      dateOfBirth: "1995-03-12",
      joiningDate: new Date("2022-01-05T00:00:00.000Z"),
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.dateOfBirth).toBe("1995-03-12");
      expect(result.data.joiningDate).toBe("2022-01-05");
    }
  });

  it("allows nullable admin updates but rejects an empty update", () => {
    expect(
      updateStaffSchema.safeParse({
        alternativePhone: null,
        employmentStatus: "on_leave",
      }).success,
    ).toBe(true);
    expect(updateStaffSchema.safeParse({}).success).toBe(false);
  });

  it("limits self-service updates to profile fields", () => {
    expect(
      updateOwnProfileSchema.safeParse({ address: "Main Street" }).success,
    ).toBe(true);
    expect(updateOwnProfileSchema.safeParse({ role: "admin" }).success).toBe(
      false,
    );
  });

  it("requires the password confirmation to match", () => {
    expect(
      changeOwnPasswordSchema.safeParse({
        currentPassword: "old-password",
        newPassword: "new-password",
        confirmPassword: "different-password",
      }).success,
    ).toBe(false);
  });
});
