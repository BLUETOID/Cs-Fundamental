export type SubjectId = "os" | "dbms" | "cn" | "oops";

export type SimulatorId =
  | "cpu-scheduling"
  | "page-replacement"
  | "acid-isolation"
  | "sql-join-btree"
  | "tcp-handshake"
  | "subnetting-osi"
  | "vtable-memory"
  | "copy-semantics";

export type DiagramId =
  | "os-process-states"
  | "os-syscall-boundary"
  | "os-deadlock-rag"
  | "dbms-three-schema"
  | "dbms-normalization-ladder"
  | "cn-osi-vs-tcpip"
  | "cn-tls-handshake"
  | "oops-diamond-problem";

export type TopicStatus = "not-started" | "learning" | "mastered";

export interface StudyReference {
  title: string;
  authorOrSource: string;
  kind: "Textbook" | "Official Docs" | "Interactive Guide" | "Video / Course";
  focus: string;
  url: string;
}

export interface SubjectMeta {
  id: SubjectId;
  shortTitle: string;
  title: string;
  tagline: string;
  description: string;
  placementWeight: string;
  accentVar: string;
  accentSoftVar: string;
  accentBorderVar: string;
  accentHexLight: string;
  accentHexDark: string;
  references: StudyReference[];
}

export type ContentBlock =
  | {
      type: "heading";
      id: string;
      text: string;
      level?: 2 | 3;
    }
  | {
      type: "prose";
      paragraphs: string[];
    }
  | {
      type: "callout";
      variant: "intuition" | "interview-trap" | "note" | "formula" | "worked-example";
      title: string;
      body: string;
    }
  | {
      type: "table";
      caption?: string;
      headers: string[];
      rows: string[][];
    }
  | {
      type: "code";
      language: "cpp" | "sql" | "text" | "http";
      title?: string;
      code: string;
      caption?: string;
    }
  | {
      type: "diagram";
      diagramId: DiagramId;
      caption: string;
    }
  | {
      type: "simulator";
      simulatorId: SimulatorId;
      title: string;
      prompt: string;
    }
  | {
      type: "key-points";
      title?: string;
      items: { label: string; detail: string }[];
    };

export interface InterviewQuestion {
  id: string;
  subjectId: SubjectId;
  topicSlug: string;
  topicTitle: string;
  difficulty: "Core" | "Tricky" | "Deep Dive";
  question: string;
  answer: string;
  interviewerNote: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Topic {
  slug: string;
  subjectId: SubjectId;
  order: number;
  title: string;
  subtitle: string;
  readTimeMinutes: number;
  yield: "High Yield" | "Essential" | "Product Favorite";
  simulatorId?: SimulatorId;
  summary: string;
  blocks: ContentBlock[];
  interviewQuestions: Omit<InterviewQuestion, "subjectId" | "topicSlug" | "topicTitle">[];
  quiz: QuizQuestion[];
  revisionBullets: string[];
}

export interface SimulatorMeta {
  id: SimulatorId;
  subjectId: SubjectId;
  topicSlug: string;
  title: string;
  shortTitle: string;
  description: string;
  concepts: string[];
}
