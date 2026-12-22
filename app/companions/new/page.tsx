import CompanionForm from "@/components/CompanionForm"
import { newCompanionPermissions } from "@/lib/actions/companion.actions";
import { auth } from "@clerk/nextjs/server";
import { Lock } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

const NewCompanion = async() => {
  const  {userId} = await auth();
  if (!userId) redirect("/sign-in");

  const canCreateCompanion = await newCompanionPermissions();

  return (
    <main className="max-w-[720px]">
        {canCreateCompanion ? (<article className="flex w-full flex-col gap-8">
          <header className="flex flex-col gap-2 fade-up">
            <p className="eyebrow">Companion builder</p>
            <h1>Build your companion.</h1>
            <p className="lead">Give it a name, a subject and a personality. You can start talking right after.</p>
          </header>
          <div className="fade-up fade-up-delay-1">
            <CompanionForm/>
          </div>
        </article>): (
          <article className="card flex flex-col items-center gap-5 px-8 py-16 text-center fade-up">
              <span className="flex size-16 items-center justify-center rounded-full bg-canvas">
                <Lock className="size-7 text-ink-secondary" strokeWidth={1.75} />
              </span>
              <div className="flex flex-col gap-2">
                <h1 className="text-[32px]">
                    You&apos;ve reached your limit.
                </h1>
                <p className="lead max-w-[460px]">
                  You&apos;ve reached your companion limit. Upgrade to create more companions and unlock premium features.
                </p>
              </div>
              <div className="flex items-center gap-6 max-sm:flex-col max-sm:gap-3">
                <Link href="/subscription" className="btn-pill">
                  See plans
                </Link>
                <Link href="/companions" className="link-chevron">
                  Back to companions
                </Link>
              </div>
          </article>
        )}
    </main>
  )
}

export default NewCompanion
