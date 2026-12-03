import {
  indianPhoneSchema,
  ownerRegisterSchema,
  userRegisterSchema,
} from "@/utils/validation";

describe("Validation Schemas", () => {
  it("validates 10-digit Indian phone numbers", () => {
    expect(indianPhoneSchema.safeParse("9876543210").success).toBe(true);
    expect(indianPhoneSchema.safeParse("+91 9876543210").success).toBe(true);
    expect(indianPhoneSchema.safeParse("1234567890").success).toBe(false);
    expect(indianPhoneSchema.safeParse("98765").success).toBe(false);
  });

  it("enforces conditional fields for student vs employee", () => {
    const base = {
      full_name: "Aarav K",
      dob: "2002-05-14",
      email: "aarav@example.com",
      address: "14 Anna Salai, Chennai",
      phone: "9876543210",
      gender: "Male" as const,
      password: "Password123",
    };

    const missingStudent = userRegisterSchema.safeParse({
      ...base,
      occupation: "student",
    });
    expect(missingStudent.success).toBe(false);

    const validStudent = userRegisterSchema.safeParse({
      ...base,
      occupation: "student",
      college_name: "Anna University",
      course_degree: "B.E.",
      year_of_study: "3rd Year",
    });
    expect(validStudent.success).toBe(true);

    const validEmployee = userRegisterSchema.safeParse({
      ...base,
      occupation: "employee",
      company_name: "TCS",
      years_of_experience: "2",
    });
    expect(validEmployee.success).toBe(true);
  });

  it("validates owner PG rent_max >= rent_min", () => {
    const invalidRent = ownerRegisterSchema.safeParse({
      full_name: "Karthik",
      pg_name: "Sri Sai PG",
      pg_contact: "9840123456",
      email: "owner@example.com",
      address: "24 GST Road, Pallavaram",
      city: "Chennai",
      locality: "Pallavaram",
      rent_min: 12000,
      rent_max: 8000,
      gender_category: "boys",
      room_type: "ac",
      food_available: true,
      sharing_options: [2, 3],
      washing_machine: true,
      wifi: true,
      parking: false,
      password: "Password123",
    });
    expect(invalidRent.success).toBe(false);
  });
});
