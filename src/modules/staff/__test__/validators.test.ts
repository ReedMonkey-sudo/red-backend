import { describe, expect, it } from "vitest";
import {
  createStaffSchema,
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

  it("allows admin updates to employment and account fields", () => {
    expect(
      updateStaffSchema.safeParse({
        alternativePhone: null,
        employmentStatus: "on_leave",
        accountStatus: false,
        role: "admin",
      }).success,
    ).toBe(true);
    expect(updateStaffSchema.safeParse({}).success).toBe(false);
  });
});
