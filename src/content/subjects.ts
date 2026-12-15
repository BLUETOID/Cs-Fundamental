import type { SimulatorMeta, SubjectId, SubjectMeta } from "@/types/curriculum";

export const SUBJECTS: Record<SubjectId, SubjectMeta> = {
  os: {
    id: "os",
    shortTitle: "OS",
    title: "Operating Systems",
    tagline: "Processes, scheduling, concurrency, deadlocks, and virtual memory.",
    description:
      "Master how the kernel multiplexes CPU, memory, and I/O. Heavy emphasis on placement favorites: scheduling trade-offs, synchronization primitives, Banker's algorithm, paging, TLBs, and page replacement.",
    placementWeight: "Asked in ~90% of technical interviews",
    accentVar: "var(--accent-os)",
    accentSoftVar: "var(--accent-os-soft)",
    accentBorderVar: "var(--accent-os-border)",
    accentHexLight: "#b84a24",
    accentHexDark: "#f2966d",
    references: [
      {
        title: "Operating Systems: Three Easy Pieces (OSTEP)",
        authorOrSource: "Remzi & Andrea Arpaci-Dusseau (Free Online)",
        kind: "Textbook",
        focus: "Best intuitive deep-dive on Virtualization, Concurrency, and Persistence",
        url: "https://pages.cs.wisc.edu/~remzi/OSTEP/",
      },
      {
        title: "Operating System Concepts (Dinosaur Book)",
        authorOrSource: "Silberschatz, Galvin, Gagne",
        kind: "Textbook",
        focus: "Standard Indian placement / GATE syllabus & worked numericals",
        url: "https://www.os-book.com/",
      },
      {
        title: "Linux Kernel Documentation & Man Pages",
        authorOrSource: "kernel.org / man7.org",
        kind: "Official Docs",
        focus: "Real-world `fork()`, `execve()`, `epoll()`, `mmap()`, and CFS internals",
        url: "https://man7.org/linux/man-pages/",
      },
    ],
  },
  dbms: {
    id: "dbms",
    shortTitle: "DBMS",
    title: "DBMS & SQL",
    tagline: "Normalization, ACID transactions, indexing internals, and SQL.",
    description:
      "Go beyond writing basic SELECT queries. Understand B+ Tree disk I/O, why 3NF/BCNF prevents anomalies, how isolation levels trade consistency for throughput, and how to write crisp window-function SQL.",
    placementWeight: "Core round + live SQL coding",
    accentVar: "var(--accent-dbms)",
    accentSoftVar: "var(--accent-dbms-soft)",
    accentBorderVar: "var(--accent-dbms-border)",
    accentHexLight: "#1e6c4b",
    accentHexDark: "#6ad4a7",
    references: [
      {
        title: "CMU 15-445: Intro to Database Systems",
        authorOrSource: "Prof. Andy Pavlo (CMU)",
        kind: "Video / Course",
        focus: "Gold-standard lectures on B+ Trees, Buffer Pools, MVCC, and ARIES recovery",
        url: "https://15445.courses.cs.cmu.edu/",
      },
      {
        title: "Use The Index, Luke!",
        authorOrSource: "Markus Winand",
        kind: "Interactive Guide",
        focus: "Practical SQL indexing, leftmost prefix rules, and query execution plans",
        url: "https://use-the-index-luke.com/",
      },
      {
        title: "PostgreSQL Official Documentation (MVCC & SQL)",
        authorOrSource: "PostgreSQL Global Development Group",
        kind: "Official Docs",
        focus: "Authoritative reference on Transaction Isolation, Window Functions, and EXPLAIN",
        url: "https://www.postgresql.org/docs/current/mvcc.html",
      },
    ],
  },
  cn: {
    id: "cn",
    shortTitle: "CN",
    title: "Computer Networks",
    tagline: "Packets, subnetting, TCP reliability, DNS, HTTP, and TLS.",
    description:
      "Trace every byte from browser URL bar to server socket. Covers OSI vs TCP/IP, CIDR subnet math, ARP/NAT/DHCP, TCP 3-way handshake & congestion control, HTTP/2/3, and TLS handshakes.",
    placementWeight: "Classic 'what happens when you type google.com'",
    accentVar: "var(--accent-cn)",
    accentSoftVar: "var(--accent-cn-soft)",
    accentBorderVar: "var(--accent-cn-border)",
    accentHexLight: "#2457a4",
    accentHexDark: "#7cb4f5",
    references: [
      {
        title: "Computer Networking: A Top-Down Approach",
        authorOrSource: "Kurose & Ross",
        kind: "Textbook",
        focus: "Application-first mental model for HTTP, DNS, TCP congestion, and IP routing",
        url: "https://gaia.cs.umass.edu/kurose_ross/",
      },
      {
        title: "High Performance Browser Networking",
        authorOrSource: "Ilya Grigorik (Free Online)",
        kind: "Interactive Guide",
        focus: "Deep real-world mechanics of TCP, TLS 1.3, HTTP/2, and QUIC/HTTP/3",
        url: "https://hpbn.co/",
      },
      {
        title: "Beej's Guide to Network Programming",
        authorOrSource: "Brian 'Beej' Hall",
        kind: "Official Docs",
        focus: "Hands-on POSIX C/C++ sockets, `bind()`, `listen()`, and `select()`/`poll()`",
        url: "https://beej.us/guide/bgnet/",
      },
    ],
  },
  oops: {
    id: "oops",
    shortTitle: "OOPs",
    title: "Object-Oriented Programming (C++)",
    tagline: "Memory layout, vtables, Rule of 3/5, polymorphism, and SOLID.",
    description:
      "Deep C++-first mastery of OOPs for placements: how vptr/vtable dynamic dispatch works in memory, virtual destructors, shallow vs deep copy bugs, diamond inheritance, smart pointers, and core design patterns.",
    placementWeight: "Tested in conceptual rounds + LLD",
    accentVar: "var(--accent-oops)",
    accentSoftVar: "var(--accent-oops-soft)",
    accentBorderVar: "var(--accent-oops-border)",
    accentHexLight: "#945d12",
    accentHexDark: "#f0c36c",
    references: [
      {
        title: "LearnCpp.com (Modern C++ Chapters)",
        authorOrSource: "Alex Allain",
        kind: "Interactive Guide",
        focus: "Crystal-clear tutorials on OOP, Move Semantics, Smart Pointers, and Virtual Functions",
        url: "https://www.learncpp.com/",
      },
      {
        title: "Effective Modern C++",
        authorOrSource: "Scott Meyers",
        kind: "Textbook",
        focus: "Industry gold standard for Rule of 5, `std::move`, `override`, and smart pointers",
        url: "https://isocpp.org/wiki/faq",
      },
      {
        title: "Refactoring.Guru — Design Patterns (C++)",
        authorOrSource: "Alexander Shvets",
        kind: "Interactive Guide",
        focus: "Visual catalog of SOLID, Singleton, Factory, Strategy, and Observer with C++ examples",
        url: "https://refactoring.guru/design-patterns/cpp",
      },
    ],
  },
};

export const SUBJECT_LIST: SubjectMeta[] = [
  SUBJECTS.os,
  SUBJECTS.dbms,
  SUBJECTS.cn,
  SUBJECTS.oops,
];

export const SIMULATORS: SimulatorMeta[] = [
  {
    id: "cpu-scheduling",
    subjectId: "os",
    topicSlug: "cpu-scheduling",
    title: "CPU Scheduling & Gantt Chart Lab",
    shortTitle: "CPU Scheduler",
    description:
      "Simulate FCFS, SJF, SRTF, Round Robin, and Priority scheduling with custom processes, live Gantt playback, and WT/TAT/RT telemetry.",
    concepts: ["Gantt Chart", "Preemption", "Convoy Effect", "Time Quantum"],
  },
  {
    id: "page-replacement",
    subjectId: "os",
    topicSlug: "memory-management-virtual-memory",
    title: "Virtual Memory & Page Replacement Lab",
    shortTitle: "Page Replacement",
    description:
      "Step through FIFO, LRU, and Optimal page replacement frame-by-frame. Includes a one-click Belady's Anomaly experiment.",
    concepts: ["Page Faults", "LRU vs FIFO", "Belady's Anomaly", "Hit Ratio"],
  },
  {
    id: "acid-isolation",
    subjectId: "dbms",
    topicSlug: "transactions-acid-isolation",
    title: "ACID Isolation & Concurrency Anomaly Lab",
    shortTitle: "ACID & Isolation",
    description:
      "Interleave two concurrent transactions (T1, T2) across all 4 SQL isolation levels to observe Dirty Reads, Non-Repeatable Reads, and Phantom Reads.",
    concepts: ["Dirty Read", "MVCC", "Isolation Levels", "Serializability"],
  },
  {
    id: "sql-join-btree",
    subjectId: "dbms",
    topicSlug: "indexing-btree-hashing",
    title: "Visual SQL Joins & B+ Tree Search Lab",
    shortTitle: "SQL Joins & B+ Tree",
    description:
      "Inspect row-by-row INNER/LEFT/RIGHT/FULL OUTER joins and trace B+ Tree key lookup disk I/Os versus full table scans.",
    concepts: ["SQL Joins", "NULL Padding", "B+ Tree", "Range Scan"],
  },
  {
    id: "tcp-handshake",
    subjectId: "cn",
    topicSlug: "transport-layer-tcp-udp",
    title: "TCP 3-Way Handshake & Congestion Lab",
    shortTitle: "TCP & CWND",
    description:
      "Step through SYN/SYN-ACK/ACK, packet drop retransmission, 4-way teardown, and explore Slow Start vs Congestion Avoidance curves.",
    concepts: ["3-Way Handshake", "SEQ/ACK", "Slow Start", "Fast Retransmit"],
  },
  {
    id: "subnetting-osi",
    subjectId: "cn",
    topicSlug: "ipv4-cidr-subnetting",
    title: "IPv4 CIDR Subnetting & OSI Encapsulation Lab",
    shortTitle: "CIDR & OSI Stack",
    description:
      "Manipulate IPv4 CIDR prefixes at the binary bit level and inspect headers encapsulated at each OSI layer.",
    concepts: ["CIDR Bitmask", "Usable Hosts", "Broadcast ID", "Encapsulation"],
  },
  {
    id: "vtable-memory",
    subjectId: "oops",
    topicSlug: "polymorphism-vtable-dispatch",
    title: "C++ Object Memory Layout & VTable Explorer",
    shortTitle: "C++ VTable Layout",
    description:
      "Inspect exact byte offsets, struct padding, vptr -> vtable dynamic dispatch, and virtual base pointers for diamond inheritance.",
    concepts: ["vptr & vtable", "sizeof()", "Padding", "Virtual Inheritance"],
  },
  {
    id: "copy-semantics",
    subjectId: "oops",
    topicSlug: "constructors-destructors-rule-of-5",
    title: "Shallow vs. Deep Copy & Move Semantics Heap Lab",
    shortTitle: "Copy & Move Heap",
    description:
      "Visualize Stack and Heap pointers during object copy and move operations—see double-free crashes happen and how Rule of 5 fixes them.",
    concepts: ["Shallow Copy", "Double Free", "Deep Copy", "std::move"],
  },
];

export function isSubjectId(value: string): value is SubjectId {
  return value === "os" || value === "dbms" || value === "cn" || value === "oops";
}
