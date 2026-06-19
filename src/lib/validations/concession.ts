import * as z from "zod";

export const CombinedConcessionSchema = z.object({
  // Beneficiary Fields
  fullNameKh: z.string().min(1, "សូមបញ្ចូលឈ្មោះភាសាខ្មែរ"),
  fullNameEn: z.string().min(1, "Full Name (EN) is required"),
  identityNumber: z.string().regex(/^[0-9]{9,12}$/, "លេខអត្តសញ្ញាណប័ណ្ណមិនត្រឹមត្រូវ (៩-១២ ខ្ទង់)"),
  dateOfBirth: z.coerce.date(),
  gender: z.enum(["MALE", "FEMALE"]),
  contactNumber: z.string().min(9, "លេខទូរស័ព្ទត្រូវមានយ៉ាងតិច ៩ ខ្ទង់"),
  address: z.string().min(1, "សូមបញ្ចូលអាសយដ្ឋាន"),

  // Concession Fields
  location: z.string().min(1, "សូមបញ្ចូលទីតាំងដី"),
  areaHectares: z.coerce.number().positive("ផ្ទៃដីត្រូវតែជាលេខវិជ្ជមាន"),
  category: z.enum(["POOR_CITIZEN", "VETERAN", "ARMED_FORCES"]),
});

export type CombinedConcessionValues = z.infer<typeof CombinedConcessionSchema>;
