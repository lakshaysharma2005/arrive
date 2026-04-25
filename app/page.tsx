import Link from "next/link";

import { OnboardingForm } from "@/components/OnboardingForm";
import { HUB_PATH } from "@/lib/routes";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12">
      <OnboardingForm />
      <p className="mt-8 text-center text-sm text-slate-500">
        <Link
          href={HUB_PATH}
          className="font-medium text-[#E03A3E] underline-offset-4 hover:underline"
        >
          Skip onboarding — go to app menu
        </Link>
      </p>
    </main>
  );
}
