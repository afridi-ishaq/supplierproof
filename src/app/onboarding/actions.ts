
"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

export async function createOrganization(formData: FormData) {
  // 1. Verify the authenticated user
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims) {
    redirect("/login");
  }

  const userId = data.claims.sub;

  if (typeof userId !== "string") {
    redirect("/login");
  }

  // 2. Validate organization name
  const name = String(formData.get("name") ?? "").trim();

  if (name.length < 2 || name.length > 100) {
    redirect("/onboarding?error=invalid_name");
  }

  // 3. Check existing organization membership
  const existingMembership = await prisma.membership.findFirst({
    where: {
      userId,
      status: "ACTIVE",
    },
  });

  if (existingMembership) {
    redirect("/");
  }

  // 4. Generate a unique organization slug
  const baseSlug =
    name
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40) || "organization";

  const slug = `${baseSlug}-${randomUUID().slice(0, 8)}`;

  // 5. Create organization and owner membership atomically
  try {
    await prisma.$transaction(async (tx) => {
      const organization = await tx.organization.create({
        data: {
          name,
          slug,
        },
      });

      await tx.membership.create({
        data: {
          organizationId: organization.id,
          userId,
          role: "OWNER",
          status: "ACTIVE",
        },
      });
    });
  } catch (error) {
    console.error("Organization creation failed:", error);
    redirect("/onboarding?error=creation_failed");
  }

  // 6. Enter the workspace
 redirect("/");
}
