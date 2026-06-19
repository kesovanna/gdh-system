"use server";

import { prisma } from "@/lib/prisma";
import { CombinedConcessionSchema, CombinedConcessionValues } from "@/lib/validations/concession";
import { pusherServer } from "@/lib/pusher";
import { revalidatePath } from "next/cache";

export type ActionResponse = {
  success: boolean;
  message: string;
  data?: any;
  error?: string;
};

export async function registerConcessionWithBeneficiary(
  data: CombinedConcessionValues
): Promise<ActionResponse> {
  try {
    // 1. Server-side validation
    const validated = CombinedConcessionSchema.parse(data);

    // 2. Atomic Transaction
    const result = await prisma.$transaction(async (tx) => {
      // Step A: Upsert Beneficiary (Get existing or create new)
      const beneficiary = await tx.beneficiary.upsert({
        where: { identityNumber: validated.identityNumber },
        update: {
          fullNameKh: validated.fullNameKh,
          fullNameEn: validated.fullNameEn,
          contactNumber: validated.contactNumber,
          address: validated.address,
        },
        create: {
          fullNameKh: validated.fullNameKh,
          fullNameEn: validated.fullNameEn,
          identityNumber: validated.identityNumber,
          dateOfBirth: validated.dateOfBirth,
          gender: validated.gender,
          contactNumber: validated.contactNumber,
          address: validated.address,
        },
      });

      // Step B: Create Land Concession
      const concession = await tx.landConcession.create({
        data: {
          location: validated.location,
          areaHectares: validated.areaHectares,
          category: validated.category,
          beneficiaryId: beneficiary.id,
          identityNumber: validated.identityNumber,
        },
      });

      return { beneficiary, concession };
    });

    // 3. Real-time Notification
    await pusherServer.trigger("gdh-notifications", "new-concession", {
      titleEn: "New Land Registration",
      titleKh: "ការចុះបញ្ជីដីធ្លីថ្មី",
      message: `${validated.fullNameKh} - ${validated.location}`,
      path: "/land-concessions",
    });

    revalidatePath("/land-concessions");

    return {
      success: true,
      message: "Data recorded successfully. / ទិន្នន័យត្រូវបានរក្សាទុកដោយជោគជ័យ។",
      data: result,
    };

  } catch (error: any) {
    console.error("Transaction Error:", error);
    return {
      success: false,
      message: "An error occurred during registration. / មានបញ្ហាកើតឡើងក្នុងពេលចុះបញ្ជី។",
      error: error.message,
    };
  }
}

export async function getPaginatedConcessions({
  page = 1,
  limit = 10,
  search = "",
}) {
  const skip = (page - 1) * limit;

  const where = search ? {
    OR: [
      { beneficiary: { fullNameEn: { contains: search, mode: 'insensitive' } } },
      { beneficiary: { fullNameKh: { contains: search } } },
      { identityNumber: { contains: search } },
      { concessionRef: { contains: search } },
    ]
  } : {};

  const [data, total] = await Promise.all([
    prisma.landConcession.findMany({
      where: where as any,
      include: { beneficiary: true },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.landConcession.count({ where: where as any }),
  ]);

  return {
    data: JSON.parse(JSON.stringify(data)), // Decimal serialization fix
    meta: {
      total,
      pageCount: Math.ceil(total / limit),
    }
  };
}
