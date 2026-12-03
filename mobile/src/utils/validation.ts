import { z } from "zod";

export const indianPhoneSchema = z
  .string()
  .transform((v) => v.replace(/[\s\-+]/g, "").replace(/^91(?=\d{10}$)/, ""))
  .refine((v) => /^[6-9]\d{9}$/.test(v), {
    message: "Enter a valid 10-digit Indian mobile number",
  });

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .refine((v) => /[A-Za-z]/.test(v) && /\d/.test(v), {
    message: "Password must include at least one letter and one number",
  });

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
  role: z.enum(["user", "owner"]),
});

export const userRegisterSchema = z
  .object({
    full_name: z.string().min(2, "Full name is required"),
    dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format"),
    email: z.string().email("Enter a valid email address"),
    address: z.string().min(5, "Address must be at least 5 characters"),
    phone: indianPhoneSchema,
    gender: z.enum(["Male", "Female", "Other"]),
    occupation: z.enum(["student", "employee"]),
    college_name: z.string().optional(),
    course_degree: z.string().optional(),
    year_of_study: z.string().optional(),
    years_of_experience: z.string().optional(),
    company_name: z.string().optional(),
    password: passwordSchema,
  })
  .superRefine((data, ctx) => {
    if (data.occupation === "student") {
      if (!data.college_name?.trim()) {
        ctx.addIssue({ code: "custom", path: ["college_name"], message: "College/school name is required" });
      }
      if (!data.course_degree?.trim()) {
        ctx.addIssue({ code: "custom", path: ["course_degree"], message: "Course/degree is required" });
      }
      if (!data.year_of_study?.trim()) {
        ctx.addIssue({ code: "custom", path: ["year_of_study"], message: "Year of study is required" });
      }
    } else {
      if (!data.company_name?.trim()) {
        ctx.addIssue({ code: "custom", path: ["company_name"], message: "Company name is required" });
      }
      if (data.years_of_experience === undefined || data.years_of_experience.trim() === "" || isNaN(Number(data.years_of_experience))) {
        ctx.addIssue({ code: "custom", path: ["years_of_experience"], message: "Valid years of experience is required" });
      }
    }
  });

export const ownerRegisterSchema = z
  .object({
    full_name: z.string().min(2, "Owner name is required"),
    pg_name: z.string().min(2, "PG name is required"),
    pg_contact: indianPhoneSchema,
    email: z.string().email("Enter a valid email address"),
    address: z.string().min(5, "Full address is required"),
    city: z.string().min(2, "City is required"),
    locality: z.string().min(2, "Locality/area is required"),
    rent_min: z.coerce.number().min(500, "Minimum rent must be >= 500"),
    rent_max: z.coerce.number().min(500, "Maximum rent must be >= 500"),
    gender_category: z.enum(["boys", "girls", "unisex"]),
    room_type: z.enum(["ac", "non_ac", "both"]),
    food_available: z.boolean(),
    sharing_options: z.array(z.number()).min(1, "Select at least one sharing option"),
    washing_machine: z.boolean(),
    wifi: z.boolean(),
    parking: z.boolean(),
    password: passwordSchema,
  })
  .refine((d) => d.rent_max >= d.rent_min, {
    message: "Maximum rent must be >= minimum rent",
    path: ["rent_max"],
  });
