
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { createOrganization } from "./actions";
import { OrganizationForm } from "./organization-form";
import { connection } from "next/server";


export default async function OnboardingPage() {
    await connection();
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims?.sub) {
    redirect("/login");
  }

  const membership = await prisma.membership.findFirst({
    where: {
      userId: data.claims.sub,
      status: "ACTIVE",
    },
    select: {
      id: true,
    },
  });

  if (membership) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md space-y-8">
        <div className="space-y-3 text-center">
          <h1 className="text-3xl font-semibold tracking-tight">
            Create your organization
          </h1>

          <p className="text-sm text-muted-foreground">
            Set up your organization to start managing suppliers,
            supply chain evidence, and compliance information.
          </p>
        </div>

        <OrganizationForm action={createOrganization} />
      </div>
    </main>
  );
}
