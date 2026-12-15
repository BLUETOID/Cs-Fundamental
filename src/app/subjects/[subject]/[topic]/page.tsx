import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import { isSubjectId, SUBJECTS } from "@/content/subjects";
import { ALL_TOPICS, getNextPrevTopics, getSubjectTopics, getTopic } from "@/content";
import { TopicReader } from "@/components/article/TopicReader";

export function generateStaticParams() {
  return ALL_TOPICS.map((t) => ({
    subject: t.subjectId,
    topic: t.slug,
  }));
}

async function TopicContent({
  params,
}: {
  params: Promise<{ subject: string; topic: string }>;
}) {
  const { subject: subjectParam, topic: topicSlug } = await params;
  if (!isSubjectId(subjectParam)) {
    notFound();
  }
  const topic = getTopic(subjectParam, topicSlug);
  if (!topic) {
    notFound();
  }
  const subject = SUBJECTS[subjectParam];
  const allSubjectTopics = getSubjectTopics(subjectParam);
  const { prev, next } = getNextPrevTopics(subjectParam, topicSlug);

  return (
    <TopicReader
      subject={subject}
      topic={topic}
      allSubjectTopics={allSubjectTopics}
      prevTopic={prev}
      nextTopic={next}
    />
  );
}

export default function TopicPage({
  params,
}: {
  params: Promise<{ subject: string; topic: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="max-w-[960px] mx-auto px-6 py-10 font-mono text-xs text-ink-muted">
          Loading module...
        </div>
      }
    >
      <TopicContent params={params} />
    </Suspense>
  );
}
