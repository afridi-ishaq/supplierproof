
import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

const ORGANIZATION_COOKIE = "supplierproof_organization_id";

export async function getOrganizationContext() {
    // Authenticate the current user
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getClaims();

    const userId = data?.claims?.sub;

    if (error || typeof userId !== "string") {
        redirect("/login");
    }

    // Fetch only active organization memberships belonging to this user
    const memberships = await prisma.membership.findMany({
        where: {
            userId,
            status: "ACTIVE",
        },
        include: {
            organization: true,
        },
        orderBy: {
            createdAt: "asc",
        },
    });

    if (memberships.length === 0) {
        redirect("/onboarding");
    }

    // Resolve the selected organization, but never trust the cookie alone
    const cookieStore = await cookies();
    const selectedOrganizationId = cookieStore.get(
        ORGANIZATION_COOKIE
    )?.value;

    const membership =
        memberships.find(
            (item) => item.organizationId === selectedOrganizationId
        ) ?? memberships[0];

    return {
        userId,
        userEmail:
            typeof data?.claims?.email === "string"
                ? data.claims.email
                : null,
        membership,
        organization: membership.organization,
    };
}
