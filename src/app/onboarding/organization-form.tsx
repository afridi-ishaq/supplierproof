"use client";

import { useState } from "react";
import { Building2 } from "lucide-react";

type OrganizationFormProps = {
  action: (formData: FormData) => void | Promise<void>;
};

export function OrganizationForm({ action }: OrganizationFormProps) {
  const [name, setName] = useState("");

  return (
    <form action={action} className="space-y-6">
      <div className="space-y-2">
        <label
          htmlFor="organization-name"
          className="text-sm font-medium"
        >
          Organization name
        </label>

        <div className="relative">
          <Building2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

          <input
            id="organization-name"
            name="name"
            type="text"
            required
            minLength={2}
            maxLength={100}
            autoComplete="organization"
            placeholder="e.g. Acme Textiles"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="h-11 w-full rounded-md border border-input bg-background pl-10 pr-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
          />
        </div>

        <p className="text-xs text-muted-foreground">
          You can invite team members after creating your organization.
        </p>
      </div>

      <button
        type="submit"
        disabled={name.trim().length < 2}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Create organization
      </button>
    </form>
  );
}