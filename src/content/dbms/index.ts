import type { Topic } from "@/types/curriculum";

export const DBMS_TOPICS: Topic[] = [
  {
    slug: "dbms-architecture-er-modeling",
    subjectId: "dbms",
    order: 1,
    title: "DBMS Architecture, 3-Schema & ER Modeling",
    subtitle: "Why databases replaced flat files, Logical vs. Physical Data Independence, ER-to-Table mapping, and Weak Entities.",
    readTimeMinutes: 8,
    yield: "Essential",
    summary: "File System vs DBMS, ANSI/SPARC 3-Schema architecture, Data Independence, ER cardinality & participation constraints.",
    blocks: [
      { type: "heading", id: "three-schema", text: "The 3-Schema Architecture & Data Independence" },
      {
        type: "prose",
        paragraphs: [
          "Raw file systems suffer from data redundancy, lack of atomic concurrent access, no crash recovery, and tight coupling between application code and byte layouts. A DBMS introduces a **3-Schema Architecture** so physical storage can evolve independently of application queries.",
        ],
      },
      {
        type: "diagram",
        diagramId: "dbms-three-schema",
        caption: "ANSI/SPARC 3-Schema Architecture separating External Views, Conceptual Schema, and Physical Storage.",
      },
      {
        type: "key-points",
        title: "Two Types of Data Independence",
        items: [
          {
            label: "Physical Data Independence",
            detail: "Changing storage layout (adding a B+ Tree index, compressing pages, partitioning across disks) **without** changing table schemas or SQL queries. Easy to achieve.",
          },
          {
            label: "Logical Data Independence",
            detail: "Changing the conceptual schema (splitting tables, adding/renaming columns) **without** breaking external user views or apps. Harder—typically achieved via SQL `VIEW`s.",
          },
        ],
      },
      { type: "heading", id: "er-mapping", text: "ER Cardinality → Minimum Tables (Placement Shortcut)" },
      {
        type: "table",
        headers: ["Relationship Cardinality", "Optimal Table Mapping", "Min Tables"],
        rows: [
          ["**1 : 1**", "Put FK on the side with **Total Participation** (or merge both into 1 table).", "1 or 2"],
          ["**1 : N** (Dept : Emp)", "Put FK of `1`-side (`dept_id`) inside the `N`-side table (`employees`).", "2"],
          ["**M : N** (Student : Course)", "**Must create a junction table** (`enrollments(student_id, course_id)`).", "3"],
          ["**Weak Entity** (Loan : Payment)", "No independent PK; PK = `(Owner_PK, Partial_Key)` + `ON DELETE CASCADE`.", "2"],
        ],
      },
    ],
    interviewQuestions: [
      {
        id: "dbms-1-q1",
        difficulty: "Core",
        question: "Why is Physical Data Independence easier to achieve than Logical Data Independence?",
        answer: "SQL queries only reference logical table/column names, never physical disk offsets or index structures—so changing B+ Trees or storage engines doesn't break applications. Altering logical columns or splitting entities directly breaks queries unless shielded by views.",
        interviewerNote: "Give a concrete example like adding an index for Physical Independence.",
      },
      {
        id: "dbms-1-q2",
        difficulty: "Core",
        question: "What is the difference between a SQL `VIEW` and a `MATERIALIZED VIEW`?",
        answer: "A standard `VIEW` is a **virtual saved query** that stores no data and re-executes on every `SELECT`. A `MATERIALIZED VIEW` **physically stores** the precomputed query results on disk (and can even be indexed), speeding up heavy analytics at the cost of needing periodic `REFRESH` to stay fresh.",
        interviewerNote: "Frequently asked in backend & data-engineering placement interviews.",
      },
    ],
    quiz: [
      {
        id: "dbms-1-mcq1",
        question: "What is the minimum number of tables required to represent a Many-to-Many (M:N) relationship between `Students` and `Courses` in 1NF?",
        options: ["1", "2", "3", "4"],
        correctIndex: 2,
        explanation: "You need `Students`, `Courses`, and a junction table (e.g., `Enrollments`) holding both foreign keys.",
      },
      {
        id: "dbms-1-mcq2",
        question: "Adding a secondary B+ Tree index to speed up a `WHERE` clause without modifying any application SQL is an example of:",
        options: ["Logical Data Independence", "Physical Data Independence", "Referential Integrity", "Entity Integrity"],
        correctIndex: 1,
        explanation: "Indexes live at the Internal/Physical level; changing them without touching logical queries is Physical Data Independence.",
      },
    ],
    revisionBullets: [
      "3-Schema: External (Views) → Conceptual (Tables/Keys) → Internal (B+ Trees/Disk Pages).",
      "Physical Independence = change indexes/storage; Logical = change tables while keeping Views stable.",
      "1:N puts FK on N-side; M:N always needs a 3rd junction table; Weak Entity uses `(Owner_PK, Partial_Key)`.",
      "Standard `VIEW` = virtual query; `MATERIALIZED VIEW` = physically cached result needing `REFRESH`.",
    ],
  },
  {
    slug: "keys-relational-algebra",
    subjectId: "dbms",
    order: 2,
    title: "Keys, Integrity Constraints & Relational Algebra",
    subtitle: "Superkey vs. Candidate vs. Primary Key, `NULL` three-valued logic, `DELETE` vs. `TRUNCATE` vs. `DROP`, and Relational Algebra.",
    readTimeMinutes: 8,
    yield: "High Yield",
    summary: "Complete hierarchy of database keys, NULL 3-valued logic, DDL/DML/DCL/TCL, and Relational Algebra operations.",
    blocks: [
      { type: "heading", id: "keys", text: "The Key Hierarchy & Integrity Constraints" },
      {
        type: "table",
        headers: ["Key Type", "Definition", "NULLs Allowed?"],
        rows: [
          ["**Superkey**", "Any attribute set that uniquely identifies a row (may include extra redundant columns).", "Depends"],
          ["**Candidate Key**", "A **minimal Superkey** — removing any column breaks uniqueness.", "No (Entity Integrity)"],
          ["**Primary Key (PK)**", "The single chosen Candidate Key (`UNIQUE + NOT NULL`).", "**Never**"],
          ["**Alternate Key**", "Candidate Key NOT chosen as PK (e.g., `email` when `user_id` is PK).", "If UNIQUE allows"],
          ["**Foreign Key (FK)**", "References a PK/Unique Key in another table to enforce **Referential Integrity**.", "**Yes** (unless `NOT NULL`)"],
        ],
      },
      {
        type: "callout",
        variant: "interview-trap",
        title: "Three-Valued Logic & The `NOT IN (..., NULL)` Bug!",
        body: "SQL uses **Three-Valued Logic** (`TRUE`, `FALSE`, `UNKNOWN`). Because `5 != NULL` evaluates to **`UNKNOWN`** (not `TRUE`), a query like `SELECT * FROM emp WHERE dept_id NOT IN (SELECT id FROM depts)` returns **ZERO ROWS** if the subquery contains even a single `NULL`! Always filter `WHERE id IS NOT NULL` or prefer **`NOT EXISTS`**.",
      },
      { type: "heading", id: "rel-algebra", text: "Relational Algebra & SQL Command Categories" },
      {
        type: "key-points",
        items: [
          { label: "Selection (σ) & Projection (π)", detail: "`σ` filters rows (`WHERE`); `π` picks columns and removes duplicates (`SELECT DISTINCT`)." },
          { label: "Division (÷)", detail: "Solves universal quantification ('Find students who completed **ALL** core courses')." },
          { label: "DDL / DML / DCL / TCL", detail: "**DDL**: `CREATE, ALTER, DROP, TRUNCATE` | **DML**: `SELECT, INSERT, UPDATE, DELETE` | **DCL**: `GRANT, REVOKE` | **TCL**: `BEGIN, COMMIT, ROLLBACK, SAVEPOINT`." },
        ],
      },
    ],
    interviewQuestions: [
      {
        id: "dbms-2-q1",
        difficulty: "Core",
        question: "What is the difference between `DELETE`, `TRUNCATE`, and `DROP`?",
        answer: "`DELETE` (DML) removes rows one-by-one, supports `WHERE`, fires row triggers, and logs every deleted row (can roll back). `TRUNCATE` (DDL) deallocates whole data pages instantly, resets auto-increment counters, cannot take `WHERE`, and generates minimal logging. `DROP` (DDL) removes the table's data, indexes, and schema definition completely.",
        interviewerNote: "Bonus: PostgreSQL actually supports transactional DDL, so even `TRUNCATE`/`DROP` can be rolled back inside `BEGIN...ROLLBACK`.",
      },
      {
        id: "dbms-2-q2",
        difficulty: "Tricky",
        question: "Why is `NOT EXISTS` safer and often faster than `NOT IN` in SQL?",
        answer: "First, `NOT IN` silently returns **0 rows** if the inner subquery produces any `NULL` (because `x != NULL` is `UNKNOWN`), whereas `NOT EXISTS` handles `NULL`s safely. Second, `NOT EXISTS` can short-circuit as soon as the first matching row is found (Anti-Join).",
        interviewerNote: "One of the most famous SQL interview traps at Amazon and Flipkart.",
      },
    ],
    quiz: [
      {
        id: "dbms-2-mcq1",
        question: "Every Candidate Key is a Superkey, and every Primary Key is a Candidate Key. True or False?",
        options: ["True", "False — Primary Keys can have redundant attributes", "False — Superkeys are always minimal", "False — Foreign Keys are Candidate Keys"],
        correctIndex: 0,
        explanation: "Primary Key ⊂ Candidate Keys ⊂ Superkeys.",
      },
      {
        id: "dbms-2-mcq2",
        question: "What does `SELECT * FROM users WHERE id NOT IN (1, 2, NULL);` return?",
        options: ["All users except id 1 and 2", "All users including NULL ids", "Zero rows (empty set)", "A syntax error"],
        correctIndex: 2,
        explanation: "`id NOT IN (1, 2, NULL)` expands to `id != 1 AND id != 2 AND id != NULL`. Since `id != NULL` is `UNKNOWN`, the whole `AND` is never `TRUE`.",
      },
    ],
    revisionBullets: [
      "Primary Key ⊂ Candidate Key (minimal) ⊂ Superkey.",
      "`UNIQUE` allows multiple `NULL`s in standard SQL; `PRIMARY KEY` forbids `NULL`.",
      "`NOT IN` breaks if the subquery returns ANY `NULL` — prefer `NOT EXISTS`.",
      "`DELETE` (DML, `WHERE`, row-logged) vs `TRUNCATE` (DDL, page-level) vs `DROP` (deletes schema).",
    ],
  },
  {
    slug: "normalization-1nf-to-bcnf",
    subjectId: "dbms",
    order: 3,
    title: "Functional Dependencies & Normalization (1NF → 4NF)",
    subtitle: "Insertion/Update/Deletion anomalies, Attribute Closure, Lossless Join test, 1NF/2NF/3NF/BCNF/4NF, and strategic denormalization.",
    readTimeMinutes: 11,
    yield: "High Yield",
    summary: "Anomalies, Attribute Closure worked numerical, 1NF–BCNF–4NF rules, Lossless Join & Dependency Preservation, and Denormalization.",
    blocks: [
      { type: "heading", id: "why-normalize", text: "Why Normalize? The Three Anomalies" },
      {
        type: "prose",
        paragraphs: [
          "Storing `Student + Department + Dept_HOD` in one unnormalized table causes redundancy and 3 classic bugs: **Update Anomaly** (changing the HOD requires updating 500 rows—miss one and data corrupts), **Insertion Anomaly** (cannot create a new department until a student enrolls), and **Deletion Anomaly** (deleting the last student erases the department).",
        ],
      },
      {
        type: "diagram",
        diagramId: "dbms-normalization-ladder",
        caption: "Each normal form tightens constraints on Functional Dependencies (X → Y).",
      },
      { type: "heading", id: "formal-rules", text: "Formal Definitions for Placement Rounds" },
      {
        type: "table",
        headers: ["Normal Form", "Formal Rule for every non-trivial FD `X → Y`", "Eliminates"],
        rows: [
          ["**1NF**", "Every cell holds a single **atomic** value (no arrays/nested sets).", "Repeating groups"],
          ["**2NF**", "1NF + no **Partial Dependency** (non-prime attribute depending on proper subset of a Candidate Key).", "Partial key dependencies"],
          ["**3NF**", "2NF + either `X` is a **Superkey** OR `Y` is a **Prime Attribute** (part of any Candidate Key).", "Transitive dependencies"],
          ["**BCNF**", "For every non-trivial `X → Y`, `X` **MUST be a Superkey**.", "All FD-based redundancy"],
          ["**4NF**", "BCNF + no non-trivial **Multivalued Dependencies (`X ↠ Y`)** unless `X` is a Superkey.", "Independent multi-fact Cartesian bloat"],
        ],
      },
      {
        type: "callout",
        variant: "worked-example",
        title: "Finding Candidate Keys via Attribute Closure (`X+`)",
        body: "Given `R(A, B, C, D, E)` and FDs `{ AB → C, C → D, D → B, D → E }`: Step 1: Attributes **never on any RHS** (`A`) MUST belong to every Candidate Key. Step 2: `A+ = {A}` (not full). Test 2-attribute supersets of `A`: `(AB)+ = {A,B,C,D,E}` ✓, `(AC)+ = {A,C,D,B,E}` ✓, `(AD)+ = {A,D,B,E,C}` ✓. Minimal keys = **`AB`, `AC`, `AD`** (3 Candidate Keys!). Prime attributes = `{A, B, C, D}`; Non-prime = `{E}`.",
      },
      {
        type: "callout",
        variant: "formula",
        title: "Lossless Join Decomposition Rule (2-Table Split `R1, R2`)",
        body: "Decomposing `R` into `R1` and `R2` is **Lossless** if and only if `(R1 ∩ R2)` is a **Superkey of `R1` OR a Superkey of `R2`** (i.e. `(R1 ∩ R2) → R1` or `(R1 ∩ R2) → R2`). Otherwise, joining `R1 ⋈ R2` generates bogus **spurious tuples**!",
      },
      {
        type: "callout",
        variant: "interview-trap",
        title: "3NF vs. BCNF Trade-Off & When to Denormalize",
        body: "Every schema can be decomposed into **3NF** with BOTH **Lossless Join** AND **Dependency Preservation**. **BCNF** always gives Lossless Join, but **can lose Dependency Preservation**. In production read-heavy apps (e.g., `posts.like_count`), engineers deliberately **denormalize** to skip costly runtime `JOIN`s at the cost of extra write/sync logic.",
      },
    ],
    interviewQuestions: [
      {
        id: "dbms-3-q1",
        difficulty: "Tricky",
        question: "Give a concrete 3-column table that is in 3NF but NOT in BCNF.",
        answer: "`Course_Advisor(Student, Course, Advisor)` where each Advisor teaches only 1 Course (`Advisor → Course`) and `(Student, Course) → Advisor`. Candidate keys: `(Student, Course)` and `(Student, Advisor)`. In `Advisor → Course`, `Course` is a prime attribute so 3NF holds—but `Advisor` is NOT a superkey, violating BCNF.",
        interviewerNote: "Having one crisp 3-column counterexample memorized guarantees full marks.",
      },
      {
        id: "dbms-3-q2",
        difficulty: "Core",
        question: "Why would a senior engineer intentionally denormalize a table in a high-traffic system?",
        answer: "Normalized tables minimize write anomalies, but answering read-heavy endpoints (like a Twitter feed or e-commerce catalog) can require expensive 5-way `JOIN`s. Denormalizing (e.g., caching `author_name` or `comment_count` on the `posts` row) trades extra storage and dual-write complexity for predictable single-table read latency.",
        interviewerNote: "Connects textbook DBMS to real system design.",
      },
    ],
    quiz: [
      {
        id: "dbms-3-mcq1",
        question: "A table is in 1NF and has a single-column Primary Key `emp_id` (no other candidate keys). Is it automatically in 2NF?",
        options: ["Yes — partial dependency is impossible with a single-attribute key", "No — it could still have transitive dependencies", "No — only if it has foreign keys", "Only if it is in BCNF"],
        correctIndex: 0,
        explanation: "Partial dependency requires a proper subset of a composite candidate key. A single-column key in 1NF is automatically in 2NF (though not necessarily 3NF).",
      },
      {
        id: "dbms-3-mcq2",
        question: "A decomposition of `R` into `R1` and `R2` is guaranteed to be a Lossless Join if:",
        options: [
          "`R1 ∩ R2` is empty",
          "`R1 ∩ R2` is a Superkey of either `R1` or `R2`",
          "Both `R1` and `R2` have the same number of columns",
          "Neither `R1` nor `R2` has foreign keys",
        ],
        correctIndex: 1,
        explanation: "The common attributes must uniquely identify rows in at least one of the decomposed tables to avoid spurious tuples upon joining.",
      },
    ],
    revisionBullets: [
      "1NF = atomic; 2NF = no partial dep; 3NF = `X` superkey OR `Y` prime; BCNF = `X` MUST be superkey; 4NF = no multivalued dep.",
      "Lossless Join test: `(R1 ∩ R2)` must be a Superkey of `R1` or `R2`.",
      "3NF preserves Lossless Join + Dependency Preservation; BCNF can lose Dependency Preservation.",
      "Denormalize deliberately on read-heavy hot paths when JOIN latency outweighs write complexity.",
    ],
  },
  {
    slug: "transactions-acid-isolation",
    subjectId: "dbms",
    order: 4,
    title: "Transactions, ACID Properties & Isolation Levels",
    subtitle: "Transaction state lifecycle, ACID guarantees, SQL Isolation Levels, Lost Update & Write Skew anomalies, and CAP / BASE.",
    readTimeMinutes: 10,
    yield: "Product Favorite",
    simulatorId: "acid-isolation",
    summary: "ACID guarantees, Dirty/Non-Repeatable/Phantom/Write-Skew anomalies, interactive Isolation Lab, and ACID vs BASE (NoSQL).",
    blocks: [
      { type: "heading", id: "acid", text: "ACID Properties & Transaction States" },
      {
        type: "key-points",
        items: [
          { label: "Atomicity", detail: "All statements commit together or none take effect (Undo log / WAL)." },
          { label: "Consistency", detail: "Preserves all schema invariants, constraints, and business rules (`sum(balances)` unchanged)." },
          { label: "Isolation", detail: "Concurrent transactions do not see half-baked states (Locks / MVCC snapshots)." },
          { label: "Durability", detail: "Committed changes survive crashes/power loss (`fsync` on Write-Ahead Log)." },
        ],
      },
      {
        type: "simulator",
        simulatorId: "acid-isolation",
        title: "ACID Isolation & Concurrency Anomaly Lab",
        prompt: "Pick Dirty Read, Non-Repeatable Read, or Phantom Read and test across all 4 SQL Isolation Levels.",
      },
      { type: "heading", id: "isolation-matrix", text: "SQL Isolation Levels Matrix" },
      {
        type: "table",
        headers: ["Isolation Level", "Dirty Read", "Non-Repeatable Read", "Phantom Read", "Default In"],
        rows: [
          ["Read Uncommitted", "Possible", "Possible", "Possible", "Rarely used"],
          ["Read Committed", "Prevented", "Possible", "Possible", "**PostgreSQL, Oracle, SQL Server**"],
          ["Repeatable Read", "Prevented", "Prevented", "Possible (SQL std)*", "**MySQL InnoDB**"],
          ["Serializable", "Prevented", "Prevented", "Prevented", "Financial ledgers"],
        ],
        caption: "*PostgreSQL MVCC Repeatable Read and MySQL InnoDB Next-Key Gap Locks prevent Phantom Reads, though MVCC Repeatable Read can still suffer **Write Skew** (prevented only by Serializable / `SELECT ... FOR UPDATE`).",
      },
      {
        type: "callout",
        variant: "interview-trap",
        title: "Lost Update & `SELECT ... FOR UPDATE`",
        body: "Two concurrent checkouts both read `stock = 1`, decrement in app memory, and write `stock = 0` — overselling an item (**Lost Update**)! Fix with either **Pessimistic Locking** (`SELECT stock FROM items WHERE id = 1 FOR UPDATE`), **Atomic SQL** (`UPDATE items SET stock = stock - 1 WHERE id = 1 AND stock > 0`), or **Optimistic Concurrency Control** (`WHERE id = 1 AND version = @old_version`).",
      },
    ],
    interviewQuestions: [
      {
        id: "dbms-4-q1",
        difficulty: "Core",
        question: "What is the default isolation level in PostgreSQL vs. MySQL InnoDB, and why isn't Serializable the default?",
        answer: "PostgreSQL defaults to **Read Committed**; MySQL InnoDB defaults to **Repeatable Read**. Serializable requires strict locking or Serializable Snapshot Isolation (SSI) conflict tracking, which causes transaction aborts/retries and lowers throughput under write contention.",
        interviewerNote: "Shows real-world database awareness.",
      },
      {
        id: "dbms-4-q2",
        difficulty: "Deep Dive",
        question: "How do you prevent double-booking / overselling the last concert ticket under high concurrency?",
        answer: "Three production patterns: (1) **Atomic conditional update** (`UPDATE seats SET status='BOOKED' WHERE id=42 AND status='FREE'`) and check affected rows == 1; (2) **Pessimistic row lock** (`SELECT ... FOR UPDATE` inside a transaction); (3) **Optimistic Locking** with a `version` column (`UPDATE ... SET version = version + 1 WHERE id = 42 AND version = @v`).",
        interviewerNote: "Favorite Amazon/Uber/Flipkart SDE-1 practical DBMS question.",
      },
    ],
    quiz: [
      {
        id: "dbms-4-mcq1",
        question: "Which isolation level is the MINIMUM required to prevent Dirty Reads?",
        options: ["Read Uncommitted", "Read Committed", "Repeatable Read", "Serializable"],
        correctIndex: 1,
        explanation: "Read Committed ensures transactions only observe committed versions of rows.",
      },
      {
        id: "dbms-4-mcq2",
        question: "What is the cleanest single-query SQL fix for a Lost Update when decrementing inventory?",
        options: [
          "Switch to Read Uncommitted",
          "`UPDATE items SET qty = qty - 1 WHERE id = 5 AND qty > 0`",
          "Read `qty` in C++, subtract 1, then run `UPDATE items SET qty = @new`",
          "Add a `VIEW` on top of `items`",
        ],
        correctIndex: 1,
        explanation: "An atomic conditional `UPDATE` acquires a row-level exclusive lock and evaluates `qty > 0` against the latest committed value.",
      },
    ],
    revisionBullets: [
      "Atomicity (Undo), Consistency (Constraints), Isolation (MVCC/Locks), Durability (WAL `fsync`).",
      "Dirty Read = uncommitted data; Non-Repeatable = same row changes; Phantom = new row matches range.",
      "Postgres default = Read Committed; MySQL InnoDB default = Repeatable Read.",
      "Prevent Lost Updates with atomic `UPDATE ... WHERE qty > 0`, `SELECT ... FOR UPDATE`, or Optimistic `version` checks.",
    ],
  },
  {
    slug: "concurrency-control-recovery",
    subjectId: "dbms",
    order: 5,
    title: "Concurrency Control (2PL, MVCC) & Crash Recovery (WAL)",
    subtitle: "Conflict vs. View Serializability, Recoverable/Cascadeless schedules, Strict 2PL, Wait-Die vs. Wound-Wait, MVCC, and ARIES WAL.",
    readTimeMinutes: 10,
    yield: "High Yield",
    summary: "Conflict vs View Serializability, Schedule recoverability hierarchy, Strict 2PL, Timestamp/Deadlock protocols, MVCC, and ARIES WAL.",
    blocks: [
      { type: "heading", id: "serializability", text: "Conflict vs. View Serializability & Schedule Hierarchy" },
      {
        type: "prose",
        paragraphs: [
          "Two operations in different transactions **conflict** if they touch the same item and ≥ 1 is a Write (`R-W`, `W-R`, `W-W`). Build a **Precedence Graph** (`Ti → Tj` if `Ti` conflicts before `Tj`): **Acyclic graph ⇔ Conflict Serializable** (tested in `O(V + E)`).",
          "**View Serializability** is strictly broader (allows **blind writes** where a transaction writes without reading first), but testing View Serializability is **NP-Complete**, so real databases enforce Conflict Serializability.",
        ],
      },
      {
        type: "key-points",
        title: "Recoverability Hierarchy (Strict ⊂ Cascadeless ⊂ Recoverable)",
        items: [
          { label: "Recoverable", detail: "If `T2` reads a value written by `T1`, `T1` must commit **before** `T2` commits (otherwise aborting `T1` leaves an already-committed `T2` with dirty data)." },
          { label: "Cascadeless (ACA)", detail: "`T2` can ONLY read values written by **already-committed** transactions → prevents cascading rollbacks." },
          { label: "Strict", detail: "`T2` can neither read NOR overwrite a value written by `T1` until `T1` commits/aborts. **Strict 2PL** guarantees Strict schedules!" },
        ],
      },
      { type: "heading", id: "2pl-vs-mvcc", text: "Strict 2PL, Deadlock Protocols & MVCC" },
      {
        type: "table",
        headers: ["Protocol", "How It Works", "Key Properties"],
        rows: [
          ["**Strict 2PL**", "Acquire S/X locks in growing phase; hold all **Exclusive (X) locks until COMMIT/ABORT**.", "Conflict Serializable + Strict (no cascading aborts), **but deadlocks CAN still occur**."],
          ["**Wait-Die (Non-Preemptive)**", "Older `Ti` requesting lock held by younger `Tj` **WAITS**; younger requesting older **DIES** (aborts & restarts with same timestamp).", "Deadlock-free & starvation-free."],
          ["**Wound-Wait (Preemptive)**", "Older `Ti` **WOUNDS** (aborts) younger `Tj`; younger **WAITS** for older.", "Deadlock-free, fewer aborts than Wait-Die."],
          ["**MVCC**", "Writes create a **new version** `(tx_min, tx_max)` instead of overwriting in place. Readers read their snapshot.", "**Readers never block writers; writers never block readers.** Used by Postgres, InnoDB, Oracle."],
        ],
      },
      { type: "heading", id: "wal", text: "Crash Recovery: Write-Ahead Logging (ARIES)" },
      {
        type: "prose",
        paragraphs: [
          "To keep commits fast while guaranteeing Durability, databases flush sequential log records to a **Write-Ahead Log (WAL)** before returning `COMMIT` (No-Force / Steal buffer policy). On crash recovery, **ARIES** runs 3 phases: **1. Analysis** (find dirty pages & active transactions at crash), **2. Redo** (replay history from last Checkpoint for committed txs), **3. Undo** (roll back uncommitted txs backward using log links).",
        ],
      },
    ],
    interviewQuestions: [
      {
        id: "dbms-5-q1",
        difficulty: "Tricky",
        question: "Does Strict 2PL prevent deadlocks?",
        answer: "**No!** Strict 2PL guarantees conflict serializability and strictness (no cascading rollbacks), but `T1` locking A then waiting for B while `T2` locks B then waits for A still deadlocks. Databases resolve this with a Wait-For Graph deadlock detector or lock timeouts.",
        interviewerNote: "Classic trap MCQ & interview question.",
      },
      {
        id: "dbms-5-q2",
        difficulty: "Core",
        question: "How does MVCC allow a long-running analytics `SELECT` to run concurrently with thousands of `UPDATE`s without blocking?",
        answer: "In MVCC, `UPDATE` does not overwrite the existing row in place—it writes a new row version tagged with its transaction ID while keeping the old version visible to earlier snapshots. The analytics query reads its consistent snapshot version lock-free while writers append newer versions (old versions are later cleaned up by `VACUUM` in Postgres / purge thread in InnoDB).",
        interviewerNote: "Mentioning `VACUUM` / old-version garbage collection is a huge bonus.",
      },
    ],
    quiz: [
      {
        id: "dbms-5-mcq1",
        question: "A precedence graph for a concurrent schedule contains a cycle `T1 → T2 → T1`. What does this imply?",
        options: [
          "The schedule is definitely Conflict Serializable",
          "The schedule is NOT Conflict Serializable",
          "Both transactions are definitely in Deadlock",
          "The schedule is Strict 2PL",
        ],
        correctIndex: 1,
        explanation: "A schedule is Conflict Serializable if and only if its precedence graph has no cycles (is a DAG).",
      },
      {
        id: "dbms-5-mcq2",
        question: "In the **Wait-Die** deadlock prevention scheme, what happens if a YOUNGER transaction requests a lock currently held by an OLDER transaction?",
        options: [
          "The younger transaction waits",
          "The older transaction is aborted",
          "The younger transaction aborts ('dies') and restarts with its original timestamp",
          "Both transactions commit immediately",
        ],
        correctIndex: 2,
        explanation: "In Wait-Die, older waits for younger, while younger dies (and keeps its original timestamp so it eventually becomes the oldest and never starves).",
      },
    ],
    revisionBullets: [
      "Acyclic Precedence Graph ⇔ Conflict Serializable; Strict ⊂ Cascadeless ⊂ Recoverable.",
      "Strict 2PL holds X-locks until commit (prevents cascading aborts, does NOT prevent deadlocks).",
      "Wait-Die (older waits, younger dies) & Wound-Wait (older aborts younger, younger waits) prevent deadlocks.",
      "MVCC = multi-version rows (readers never block writers); ARIES WAL = Analysis → Redo → Undo.",
    ],
  },
  {
    slug: "indexing-btree-hashing",
    subjectId: "dbms",
    order: 6,
    title: "Indexing Internals: B+ Trees, Hashing & SQL vs. NoSQL",
    subtitle: "B-Tree vs. B+ Tree, Clustered vs. Secondary & Covering Indexes, Leftmost Prefix, B+ Tree vs. LSM-Tree, and CAP Theorem.",
    readTimeMinutes: 11,
    yield: "Product Favorite",
    simulatorId: "sql-join-btree",
    summary: "B+ Tree internals, Clustered vs Non-Clustered & Covering indexes, SQL Join & B+ Tree lab, LSM-Trees, and SQL vs NoSQL.",
    blocks: [
      { type: "heading", id: "why-bplus", text: "Why B+ Trees Dominate Relational Databases" },
      {
        type: "prose",
        paragraphs: [
          "Disks read 4 KB–16 KB pages at a time, and random seeks are ~10,000× slower than RAM. A binary tree of 10M rows is ~24 levels deep (24 disk I/Os). A **B+ Tree** stores hundreds of keys per page (high fanout), collapsing height to just **3–4 levels**.",
          "Unlike a standard **B-Tree** (which stores data pointers in internal nodes too), a **B+ Tree** stores **data pointers ONLY in leaf nodes**—maximizing internal branching factor—and links all leaf nodes into a **doubly-linked list** for ultra-fast range scans (`BETWEEN`, `ORDER BY`).",
        ],
      },
      {
        type: "simulator",
        simulatorId: "sql-join-btree",
        title: "Visual SQL Joins & B+ Tree Search Lab",
        prompt: "Test INNER/LEFT/RIGHT/FULL joins and trace how a B+ Tree locates keys in 2 disk I/Os.",
      },
      { type: "heading", id: "clustered", text: "Clustered vs. Non-Clustered vs. Covering Index" },
      {
        type: "table",
        headers: ["Index Type", "Structure", "Key Detail"],
        rows: [
          ["**Clustered Index**", "Table rows are physically stored in B+ Tree leaf order (InnoDB PK).", "**Max 1 per table.** Fastest primary-key range scans."],
          ["**Secondary (Non-Clustered)**", "Separate B+ Tree whose leaves store `(index_key, PK / row_ptr)`.", "Many per table. Requires an extra lookup into table/PK."],
          ["**Covering Index**", "Secondary index containing **all columns** needed by the query.", "Enables **Index-Only Scan** — zero table heap lookups!"],
        ],
      },
      {
        type: "callout",
        variant: "interview-trap",
        title: "Composite Index Leftmost Prefix Rule",
        body: "An index on `(dept_id, salary, age)` accelerates queries on `(dept_id)`, `(dept_id, salary)`, and `(dept_id, salary, age)` — **NOT** `WHERE salary > 50000` alone! Rule of thumb when designing composite indexes: put **equality (`=`) columns first**, **range (`>`, `<`, `BETWEEN`) columns last**.",
      },
      { type: "heading", id: "sql-vs-nosql", text: "SQL vs. NoSQL & B+ Tree vs. LSM-Tree (Product Favorite)" },
      {
        type: "table",
        headers: ["Dimension", "Relational / SQL (Postgres, MySQL)", "NoSQL (MongoDB, Cassandra, Redis, DynamoDB)"],
        rows: [
          ["Data Model", "Rigid tables, foreign keys, strong joins", "Document, Wide-Column, Key-Value, or Graph"],
          ["Scaling", "Vertical + Read Replicas (sharding is harder)", "Built for horizontal sharding across commodity nodes"],
          ["Storage Engine", "Usually **B+ Trees** (read-optimized, in-place page updates)", "Write-heavy stores (Cassandra, RocksDB) use **LSM-Trees** (append-only MemTable + SSTables → blazing sequential writes!)"],
          ["Consistency", "Strong **ACID**", "Often **BASE** / Eventual Consistency (tunable via Quorums `W + R > N`)"],
        ],
      },
    ],
    interviewQuestions: [
      {
        id: "dbms-6-q1",
        difficulty: "Core",
        question: "Why not use a Hash Index for everything if hash lookup is `O(1)`?",
        answer: "Hash indexes only accelerate exact equality (`=`). Because hashing scatters adjacent keys randomly, they cannot support range queries (`>`, `<`, `BETWEEN`), prefix patterns (`LIKE 'abc%'`), or `ORDER BY` sorting.",
        interviewerNote: "Always mention range queries + `ORDER BY`.",
      },
      {
        id: "dbms-6-q2",
        difficulty: "Tricky",
        question: "If indexes speed up queries, why not index every single column?",
        answer: "Every extra index slows down `INSERT`/`UPDATE`/`DELETE` (write amplification across multiple B+ Trees), consumes RAM buffer pool & disk space, and can even confuse the query planner.",
        interviewerNote: "Read-vs-Write trade-off + buffer pool pressure.",
      },
      {
        id: "dbms-6-q3",
        difficulty: "Deep Dive",
        question: "Explain the CAP Theorem in one crisp answer for an interview.",
        answer: "In any distributed data store, **Network Partitions (`P`) are inevitable**. When a partition occurs, the system must choose between **Consistency (`C`)** (rejecting writes/reads rather than returning stale data, e.g., etcd/HBase) or **Availability (`A`)** (serving every request even if some nodes hold slightly stale data, e.g., Cassandra/DynamoDB).",
        interviewerNote: "Never say 'pick 2 of 3' without noting that `P` is mandatory in real networks.",
      },
    ],
    quiz: [
      {
        id: "dbms-6-mcq1",
        question: "What is the key structural advantage of a B+ Tree over a standard B-Tree for SQL range queries?",
        options: [
          "B+ Trees do not need balancing",
          "All leaf nodes in a B+ Tree are sequentially linked, and internal nodes pack more routing keys",
          "B+ Trees store full rows inside the root node",
          "B+ Trees use `O(1)` hashing",
        ],
        correctIndex: 1,
        explanation: "Sequential leaf links enable linear range scans, and keeping data out of internal nodes raises fanout and reduces tree height.",
      },
      {
        id: "dbms-6-mcq2",
        question: "Given a composite index `IDX(city, age, salary)`, which query CANNOT efficiently use this index?",
        options: [
          "`WHERE city = 'Pune'`",
          "`WHERE city = 'Pune' AND age > 22`",
          "`WHERE age = 25 AND salary > 80000`",
          "`WHERE city = 'Pune' AND age = 25 AND salary > 80000`",
        ],
        correctIndex: 2,
        explanation: "Skipping the leftmost prefix column (`city`) breaks B+ Tree prefix ordering.",
      },
    ],
    revisionBullets: [
      "B+ Tree: data only at leaves + linked leaves = 3–4 disk I/Os + fast range scans.",
      "Clustered Index = physical row order (max 1); Covering Index = zero heap lookups.",
      "Composite index `(A, B)`: equality columns first, range columns last (Leftmost Prefix Rule).",
      "B+ Trees optimize reads; LSM-Trees (Cassandra/RocksDB) optimize heavy sequential writes.",
    ],
  },
  {
    slug: "placement-sql-mastery",
    subjectId: "dbms",
    order: 7,
    title: "Placement SQL Mastery: Joins, Subqueries & Window Functions",
    subtitle: "SQL execution order, `WHERE` vs. `HAVING`, `UNION` vs. `UNION ALL`, Self Joins, `EXPLAIN ANALYZE`, and Top Live SQL Patterns.",
    readTimeMinutes: 11,
    yield: "High Yield",
    summary: "SQL execution order, live SQL placement patterns (Nth salary, Self Join, Running Total, Duplicates), and SARGable query tuning.",
    blocks: [
      { type: "heading", id: "exec-order", text: "SQL Logical Execution Order" },
      {
        type: "callout",
        variant: "formula",
        title: "The Order SQL Actually Evaluates Clauses",
        body: "`1. FROM / JOIN` → `2. WHERE` → `3. GROUP BY` → `4. HAVING` → `5. SELECT (and Window Functions)` → `6. DISTINCT` → `7. ORDER BY` → `8. LIMIT`.",
      },
      {
        type: "prose",
        paragraphs: [
          "This explains why `SELECT` aliases fail inside `WHERE` (`WHERE` runs before `SELECT`), why `WHERE` filters raw rows while `HAVING` filters grouped aggregates, and why Window Functions cannot be placed directly in `WHERE` (wrap them in a CTE first!).",
        ],
      },
      { type: "heading", id: "window-functions", text: "Pattern 1: Nth Highest Salary per Department (`DENSE_RANK`)" },
      {
        type: "code",
        language: "sql",
        title: "top_salaries_per_dept.sql — Placement Classic #1",
        code: `-- Find the 2nd highest distinct salary in EACH department
WITH ranked AS (
    SELECT
        dept_id,
        emp_name,
        salary,
        DENSE_RANK() OVER (
            PARTITION BY dept_id
            ORDER BY salary DESC
        ) AS rnk
    FROM employees
)
SELECT dept_id, emp_name, salary
FROM ranked
WHERE rnk = 2;`,
        caption: "Compare `ROW_NUMBER()` (1,2,3,4), `RANK()` (1,2,2,4 — skips 3), and `DENSE_RANK()` (1,2,2,3 — no gaps).",
      },
      { type: "heading", id: "more-sql-patterns", text: "Patterns 2–4: Self Join, Duplicates & Running Total" },
      {
        type: "code",
        language: "sql",
        title: "placement_sql_patterns.sql — Must-Know Live Coding Queries",
        code: `-- Pattern 2: Self Join (Employees earning MORE than their manager)
SELECT e.name AS employee
FROM employees e
JOIN employees m ON e.manager_id = m.id
WHERE e.salary > m.salary;

-- Pattern 3: Find duplicate emails
SELECT email, COUNT(*) AS cnt
FROM users
GROUP BY email
HAVING COUNT(*) > 1;

-- Pattern 4: Running Total / 7-Day Moving Sum (Window Frame)
SELECT
    order_date,
    revenue,
    SUM(revenue) OVER (
        ORDER BY order_date
        ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
    ) AS rolling_7d_revenue
FROM daily_sales;`,
        caption: "Know `LAG()` / `LEAD()` too — they solve 'day-over-day growth' and 'consecutive login streaks' in 5 lines!",
      },
      {
        type: "callout",
        variant: "worked-example",
        title: "SARGable Queries & Reading `EXPLAIN ANALYZE`",
        body: "If `EXPLAIN ANALYZE SELECT * FROM orders WHERE YEAR(created_at) = 2026;` shows **`Seq Scan`** even with an index on `created_at`, wrapping an indexed column in a function (`YEAR(...)`) breaks B+ Tree traversal (**non-SARGable**). Rewrite as `WHERE created_at >= '2026-01-01' AND created_at < '2027-01-01'` to trigger an **`Index Scan`**!",
      },
      {
        type: "table",
        headers: ["Comparison", "Option A", "Option B"],
        rows: [
          ["`UNION` vs `UNION ALL`", "`UNION` deduplicates (extra sort/hash cost)", "`UNION ALL` keeps all rows (**much faster** when duplicates aren't an issue)"],
          ["`WHERE` vs `HAVING`", "`WHERE` filters raw rows before `GROUP BY` (uses indexes)", "`HAVING` filters groups after aggregation"],
          ["`GROUP BY` vs Window", "`GROUP BY` collapses rows into 1 row per group", "Window `OVER()` keeps every original row intact"],
        ],
      },
    ],
    interviewQuestions: [
      {
        id: "dbms-7-q1",
        difficulty: "Core",
        question: "What is the difference between `COUNT(*)`, `COUNT(1)`, and `COUNT(column_name)`?",
        answer: "`COUNT(*)` and `COUNT(1)` count **all rows**, including `NULL`s (modern optimizers execute both identically). `COUNT(column_name)` counts only rows where `column_name IS NOT NULL`.",
        interviewerNote: "Always mention NULL exclusion in `COUNT(col)`.",
      },
      {
        id: "dbms-7-q2",
        difficulty: "Tricky",
        question: "How does a `GROUP BY` differ from a Window Function (`OVER (PARTITION BY ...)`)?",
        answer: "`GROUP BY` **collapses** rows into one summary row per group. A Window Function calculates aggregates/ranks over a partition while **preserving every individual row** in the result set.",
        interviewerNote: "Crisp, high-signal distinction.",
      },
      {
        id: "dbms-7-q3",
        difficulty: "Deep Dive",
        question: "What is the difference between a Correlated Subquery and an Uncorrelated Subquery, and how does it impact performance?",
        answer: "An **Uncorrelated Subquery** runs **once** independently. A **Correlated Subquery** references an outer-query column, conceptually executing **once per outer row** (`O(N²)` unless the optimizer converts it to a Hash Join). Refactoring it into a CTE + Window Function (`AVG() OVER (PARTITION BY dept_id)`) makes it a single linear pass.",
        interviewerNote: "Refactoring a correlated subquery into a Window Function is a killer live-SQL flex.",
      },
    ],
    quiz: [
      {
        id: "dbms-7-mcq1",
        question: "Which clause runs FIRST during SQL logical query evaluation?",
        options: ["SELECT", "WHERE", "FROM / JOIN", "GROUP BY"],
        correctIndex: 2,
        explanation: "SQL resolves `FROM / JOIN` first, then `WHERE`, `GROUP BY`, `HAVING`, `SELECT`, `ORDER BY`, `LIMIT`.",
      },
      {
        id: "dbms-7-mcq2",
        question: "Why is `UNION ALL` generally faster than `UNION`?",
        options: [
          "`UNION ALL` skips the `WHERE` clause",
          "`UNION ALL` does not perform a sort/hash deduplication pass across the combined result sets",
          "`UNION` only works on indexed columns",
          "`UNION ALL` runs in parallel across all databases",
        ],
        correctIndex: 1,
        explanation: "`UNION` must eliminate duplicate rows across both queries, requiring an extra sort or hash aggregation step.",
      },
    ],
    revisionBullets: [
      "Order: `FROM → WHERE → GROUP BY → HAVING → SELECT/Window → DISTINCT → ORDER BY → LIMIT`.",
      "Use `DENSE_RANK() OVER (PARTITION BY ... ORDER BY ... DESC)` for Nth highest salary; `LAG()`/`LEAD()` for streaks.",
      "Prefer `UNION ALL` over `UNION` when deduplication isn't required; write SARGable range predicates instead of `YEAR(col)`.",
      "`COUNT(*)` includes NULLs; `COUNT(col)` skips NULLs.",
    ],
  },
];
