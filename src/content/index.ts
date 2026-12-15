import type { InterviewQuestion, SubjectId, Topic } from "@/types/curriculum";
import { OS_TOPICS } from "./os";
import { DBMS_TOPICS } from "./dbms";
import { CN_TOPICS } from "./cn";
import { OOPS_TOPICS } from "./oops";

export const TOPICS_BY_SUBJECT: Record<SubjectId, Topic[]> = {
  os: OS_TOPICS,
  dbms: DBMS_TOPICS,
  cn: CN_TOPICS,
  oops: OOPS_TOPICS,
};

export const ALL_TOPICS: Topic[] = [
  ...OS_TOPICS,
  ...DBMS_TOPICS,
  ...CN_TOPICS,
  ...OOPS_TOPICS,
];

export function getSubjectTopics(subjectId: SubjectId): Topic[] {
  return TOPICS_BY_SUBJECT[subjectId] ?? [];
}

export function getTopic(subjectId: SubjectId, slug: string): Topic | undefined {
  return TOPICS_BY_SUBJECT[subjectId]?.find((t) => t.slug === slug);
}

export function getNextPrevTopics(subjectId: SubjectId, slug: string) {
  const list = getSubjectTopics(subjectId);
  const idx = list.findIndex((t) => t.slug === slug);
  return {
    prev: idx > 0 ? list[idx - 1] : null,
    next: idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null,
  };
}

export function getAllInterviewQuestions(): InterviewQuestion[] {
  const out: InterviewQuestion[] = [];
  for (const topic of ALL_TOPICS) {
    for (const q of topic.interviewQuestions) {
      out.push({
        ...q,
        subjectId: topic.subjectId,
        topicSlug: topic.slug,
        topicTitle: topic.title,
      });
    }
  }
  return out;
}
