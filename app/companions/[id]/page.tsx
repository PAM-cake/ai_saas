import { getCompanion } from "@/lib/actions/companion.actions";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Clock } from "lucide-react";
import SubjectIcon from "@/components/SubjectIcon";
import CompanionComponent from "@/components/CompanionComponent";
import DeleteCompanionButton from "@/components/DeleteCompanionButton";

interface CompanionSessionPageProps {
  params: Promise<{
    id: string;
  }>;
}

const CompanionSession = async ({ params }: CompanionSessionPageProps) => {
  const { id } = await params;

  const user = await currentUser();
  if (!user) redirect("/sign-in");

  const companion = await getCompanion(id);
  if (!companion) redirect("/companions");

  if (companion.author !== user.id) {
    redirect("/companions");
  }

  return (
    <main className="gap-6">
      {/* Back link */}
      <Link href="/companions" className="link-chevron w-fit text-[15px] fade-up">
        <ChevronLeft className="size-4" /> Companions
      </Link>

      {/* Companion header */}
      <header className="flex items-start justify-between gap-4 fade-up">
        <div className="flex items-center gap-4 min-w-0">
          <SubjectIcon subject={companion.subject} size={64} className="max-sm:hidden" />
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[clamp(1.75rem,3.5vw,2.5rem)] break-words">
                {companion.name}
              </h1>
              <span className="chip">{companion.subject}</span>
            </div>
            <p className="text-[17px] text-ink-secondary">
              {companion.topic}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="flex items-center gap-1.5 text-[15px] text-ink-secondary max-md:hidden">
            <Clock className="size-4" strokeWidth={1.75} />
            {companion.duration} min
          </span>
          <DeleteCompanionButton id={companion.id} name={companion.name} redirectTo="/companions" />
        </div>
      </header>

      <div className="fade-up fade-up-delay-1">
      <CompanionComponent
        companionId={companion.id}
        subject={companion.subject}
        topic={companion.topic}
        name={companion.name}
        userName={user.firstName || user.username || "You"}
        userImage={user.imageUrl}
        style={companion.style}
        voice={companion.voice}
        duration={companion.duration}
      />
      </div>
    </main>
  );
};

export default CompanionSession;
