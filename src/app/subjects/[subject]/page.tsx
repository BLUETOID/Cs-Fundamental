import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import { isSubjectId, SUBJECT_LIST, SUBJECTS } from "@/content/subjects";
import { getSubjectTopics } from "@/content";
import { SubjectRoadmapClient } from "@/components/subject/SubjectRoadmapClient";

export function generateStaticParams() {
  return SUBJECT_LIST.map((s) => ({ subject: s.id }));
}

async function SubjectContent({
  params,
}: {
  params: Promise<{ subject: string }>;
}) {
  const { subject: subjectParam } = await params;
  if (!isSubjectId(subjectParam)) {
    notFound();
  }
  const subject = SUBJECTS[subjectParam];
  const topics = getSubjectTopics(subjectParam);

  return <SubjectRoadmapClient subject={subject} topics={topics} />;
}

export default function SubjectPage({
  params,
}: {
  params: Promise<{ subject: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="max-w-[960px] mx-auto px-6 py-10 font-mono text-xs text-ink-muted">
          Loading syllabus...
        </div>
      }
    >
      <SubjectContent params={params} />
    </Suspense>
  );
}
