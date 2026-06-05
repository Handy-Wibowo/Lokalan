"use server";

import { hash } from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";

const buyerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  locale: z.enum(["id", "en"]),
});

const sellerSchema = buyerSchema.extend({
  storeName: z.string().min(2),
  artisanName: z.string().min(2),
  location: z.string().min(2),
  originRegion: z.string().min(2),
  descriptionId: z.string().min(10),
  descriptionEn: z.string().min(10),
});

export async function registerBuyer(formData: FormData) {
  const parsed = buyerSchema.parse(Object.fromEntries(formData));
  const passwordHash = await hash(parsed.password, 12);

  await prisma.user.create({
    data: {
      name: parsed.name,
      email: parsed.email.toLowerCase(),
      passwordHash,
      role: "BUYER",
      carts: { create: {} },
    },
  });

  redirect(`/${parsed.locale}/login`);
}

export async function registerSeller(formData: FormData) {
  const parsed = sellerSchema.parse(Object.fromEntries(formData));
  const passwordHash = await hash(parsed.password, 12);
  const slugBase = slugify(parsed.storeName);

  await prisma.user.create({
    data: {
      name: parsed.name,
      email: parsed.email.toLowerCase(),
      passwordHash,
      role: "SELLER",
      seller: {
        create: {
          storeName: parsed.storeName,
          artisanName: parsed.artisanName,
          slug: `${slugBase}-${Date.now().toString(36)}`,
          location: parsed.location,
          originRegion: parsed.originRegion,
          descriptionId: parsed.descriptionId,
          descriptionEn: parsed.descriptionEn,
          verificationStatus: "PENDING",
          verifications: {
            create: {
              status: "PENDING",
              notes: "Seller registered through public MVP form.",
            },
          },
        },
      },
    },
  });

  redirect(`/${parsed.locale}/login`);
}
