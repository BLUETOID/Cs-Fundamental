import type { Topic } from "@/types/curriculum";

export const OS_TOPICS: Topic[] = [
  {
    slug: "os-architecture-system-calls",
    subjectId: "os",
    order: 1,
    title: "OS Architecture, Kernel Mode & System Calls",
    subtitle: "Dual-mode Ring 3/Ring 0 isolation, hardware interrupts vs. traps, `fork()`/`exec()`/`wait()` mechanics, and kernel designs.",
    readTimeMinutes: 10,
    yield: "Essential",
    summary: "Dual-mode CPU execution, system call trap mechanics, Interrupts vs Traps vs Exceptions, fork/exec lifecycle, and kernel architectures.",
    blocks: [
      { type: "heading", id: "dual-mode", text: "Dual-Mode Operation: Ring 3 vs. Ring 0" },
      {
        type: "prose",
        paragraphs: [
          "An Operating System is fundamentally a **resource virtualizer** and a **hardware isolation boundary**. If user programs could directly execute privileged instructions (halting the CPU, editing page tables, disabling interrupts, or writing raw disk sectors), one buggy pointer could crash the entire OS or read another user's private memory.",
          "Modern CPUs enforce hardware privilege levels via a **mode bit**. User processes run in **User Mode (Ring 3)** with access only to their own virtual address space. The OS kernel runs in **Kernel Mode (Ring 0)** with unrestricted access to physical RAM, CPU control registers (`CR3`), and I/O devices.",
        ],
      },
      {
        type: "diagram",
        diagramId: "os-syscall-boundary",
        caption: "Crossing the User/Kernel protection boundary via a software trap (SYSCALL).",
      },
      { type: "heading", id: "syscall-flow", text: "System Call Execution Flow & Interrupt Types" },
      {
        type: "prose",
        paragraphs: [
          "When C++ code calls `read(fd, buf, n)`, `glibc` loads the syscall number into register `RAX`, arguments into `RDI/RSI/RDX`, and executes the `SYSCALL` instruction. The CPU switches to Ring 0, saves the user instruction pointer and stack pointer, switches to the **kernel stack**, validates user pointers so the user cannot trick the kernel into reading kernel memory, executes `sys_read()`, and runs `SYSRET` to return.",
        ],
      },
      {
        type: "table",
        headers: ["Event", "Sync / Async", "Trigger", "Examples"],
        rows: [
          ["**Hardware Interrupt**", "Asynchronous", "External hardware device", "Timer tick, keyboard press, NIC packet arrival, disk DMA done"],
          ["**Trap (Syscall)**", "Synchronous", "Intentional instruction by user program", "`read()`, `write()`, `fork()`, `mmap()`, debugger breakpoint"],
          ["**Exception / Fault**", "Synchronous", "Unintentional error during instruction", "Page Fault (recoverable), Divide-by-Zero, Segmentation Fault (`SIGSEGV`)"],
        ],
      },
      {
        type: "callout",
        variant: "interview-trap",
        title: "Library Call vs. System Call",
        body: "`printf()`, `std::cout`, and `malloc()` are **user-space library calls**, not direct syscalls. `printf()` buffers characters in user space and only invokes `write()` when flushed. `malloc()` allocates from a user-space heap arena and only calls `brk()` or `mmap()` when it needs fresh pages from the kernel.",
      },
      { type: "heading", id: "fork-exec", text: "`fork()`, `exec()`, and `wait()` — How Shells Run Commands" },
      {
        type: "code",
        language: "cpp",
        title: "shell_spawn.cpp — Classic UNIX Process Creation Pattern",
        code: `#include <unistd.h>
#include <sys/wait.h>

pid_t pid = fork(); // Creates child via Copy-on-Write (CoW)
if (pid == 0) {
    // Child process: replace address space with new binary
    char* args[] = {(char*)"ls", (char*)"-la", nullptr};
    execvp("ls", args); // Does NOT return on success
    _exit(127);         // Use _exit() in child so parent stdio buffers aren't double-flushed!
} else if (pid > 0) {
    int status = 0;
    waitpid(pid, &status, 0); // Reap child PCB so it does NOT become a Zombie
}`,
        caption: "Why does UNIX separate `fork()` and `exec()`? Because between `fork()` and `exec()`, the shell can redirect stdin/stdout (`dup2`) for pipes (`ls | grep`) without changing the target program!",
      },
      { type: "heading", id: "kernel-types", text: "Monolithic vs. Microkernel vs. Hybrid" },
      {
        type: "table",
        headers: ["Dimension", "Monolithic (Linux)", "Microkernel (QNX, Minix)", "Hybrid (Windows, macOS)"],
        rows: [
          ["In Ring 0", "Scheduler, VFS, TCP/IP stack, drivers", "Only IPC, basic scheduling, VM", "Core kernel + selected drivers"],
          ["Performance", "Fast — direct in-kernel calls", "Slower — frequent user/kernel IPC", "Balanced"],
          ["Fault Isolation", "Driver bug can kernel-panic OS", "Driver crashes safely in user space", "Moderate"],
        ],
      },
    ],
    interviewQuestions: [
      {
        id: "os-1-q1",
        difficulty: "Core",
        question: "Why is a system call significantly slower than a regular C++ function call?",
        answer: "A normal function call stays in User Mode and simply pushes a return address onto the user stack (~1–2 ns). A system call traps into Ring 0, saves/restores user registers, switches to the kernel stack, validates arguments/permissions, and pollutes CPU branch predictors/caches/TLB (especially under KPTI Spectre/Meltdown mitigations), costing hundreds of nanoseconds.",
        interviewerNote: "Mentioning mode switch + kernel stack + cache/TLB pollution shows true systems depth.",
      },
      {
        id: "os-1-q2",
        difficulty: "Tricky",
        question: "What does `fork()` return, and why doesn't `fork()` immediately copy gigabytes of RAM?",
        answer: "`fork()` returns `0` in the child, the child's positive PID in the parent, and `-1` on error. Linux uses **Copy-on-Write (CoW)**: parent and child share the exact same physical frames marked read-only in their page tables. Only when one process writes to a page does a page fault copy that single 4 KB page.",
        interviewerNote: "Follow-up: Why does `fork()` exist separately from `exec()`? To let shells set up pipes and file redirections (`dup2`) cleanly.",
      },
      {
        id: "os-1-q3",
        difficulty: "Core",
        question: "What happens during the Linux Boot Process from power-on to `init`/`systemd`?",
        answer: "1. **BIOS/UEFI** runs POST hardware checks and locates the bootable disk. 2. **Bootloader (GRUB)** loads the compressed Linux kernel image (`vmlinuz`) and initial RAM disk (`initramfs`) into memory. 3. **Kernel** initializes hardware drivers, mounts the root filesystem, and spawns **PID 1 (`systemd`/`init`)**, which starts all user-space services and login shells.",
        interviewerNote: "Common opening warm-up question at Cisco, Qualcomm, and Amazon.",
      },
    ],
    quiz: [
      {
        id: "os-1-mcq1",
        question: "Which of the following is ALWAYS a privileged (Kernel Mode) operation?",
        options: [
          "Reading a local variable on the user stack",
          "Modifying the Page Table Base Register (`CR3`)",
          "Calling `std::vector::push_back()`",
          "Computing a floating-point square root",
        ],
        correctIndex: 1,
        explanation: "Modifying `CR3` controls virtual-to-physical memory translation for the entire CPU and must be restricted to Ring 0.",
      },
      {
        id: "os-1-mcq2",
        question: "How many total processes exist (including the original parent) after executing `fork(); fork(); fork();` sequentially?",
        options: ["3", "4", "6", "8"],
        correctIndex: 3,
        explanation: "Each `fork()` doubles the number of active processes: `2^3 = 8` total processes (7 newly created children + 1 original parent).",
      },
    ],
    revisionBullets: [
      "Ring 3 (User Mode) vs Ring 0 (Kernel Mode) enforced by CPU hardware mode bit.",
      "Interrupt = async hardware; Trap = sync intentional syscall; Fault = sync error (e.g. Page Fault).",
      "`fork()` uses **Copy-on-Write (CoW)**; `n` sequential `fork()` calls yield `2^n` total processes.",
      "Monolithic (Linux) trades fault isolation for speed; Microkernel isolates drivers at the cost of IPC overhead.",
    ],
  },
  {
    slug: "processes-threads-context-switching",
    subjectId: "os",
    order: 2,
    title: "Processes, Threads, PCB & Context Switching",
    subtitle: "Process memory segments, 5/7-state lifecycle, User vs. Kernel threads (1:1 vs. M:N), IPC mechanisms, and context switch cost.",
    readTimeMinutes: 10,
    yield: "High Yield",
    summary: "Process memory layout, 5-state & 7-state suspended models, Process vs Thread, User vs Kernel threads, IPC, and Context Switching.",
    blocks: [
      { type: "heading", id: "process-memory", text: "Virtual Memory Layout of a Process" },
      {
        type: "prose",
        paragraphs: [
          "A **program** is a passive binary on disk; a **process** is a live execution instance with its own virtual address space: **Text** (read-only machine instructions), **Data** (initialized globals/statics), **BSS** (zero-initialized globals/statics), **Heap** (grows upward via `brk`/`mmap`), and **Stack** (grows downward per function call).",
          "The kernel tracks every process in a **Process Control Block (PCB)** (`task_struct` in Linux): PID, state, Program Counter, saved registers, page table pointer (`mm_struct`), open file descriptor table, scheduling priority, and accounting stats.",
        ],
      },
      {
        type: "diagram",
        diagramId: "os-process-states",
        caption: "The 5-state process lifecycle. A 7-state model adds Ready-Suspended and Blocked-Suspended (swapped to disk when RAM is full).",
      },
      { type: "heading", id: "process-vs-thread", text: "Process vs. Thread: Shared vs. Private State" },
      {
        type: "table",
        headers: ["Resource", "Separate Processes", "Threads in Same Process"],
        rows: [
          ["Code, Data, Heap, Open FDs", "Isolated (separate page tables)", "**Shared** across all threads"],
          ["Stack, Registers, Program Counter", "Private", "**Private** (each thread has its own stack + TCB)"],
          ["Context Switch Cost", "High (switches `CR3` → flushes TLB, cold caches)", "Low (same page table, no TLB flush)"],
          ["Crash Isolation", "Crash in P1 does not kill P2", "Segfault / `exit()` in 1 thread kills entire process"],
        ],
      },
      { type: "heading", id: "thread-models", text: "User-Level Threads vs. Kernel-Level Threads" },
      {
        type: "table",
        headers: ["Model", "Mapping", "Pros & Cons"],
        rows: [
          ["**Many-to-One (M:1)**", "Many user threads → 1 kernel thread", "Ultra-fast user-space switching, **BUT** 1 blocking syscall blocks ALL threads & cannot use multiple CPU cores."],
          ["**One-to-One (1:1)**", "1 user thread → 1 kernel thread", "True multi-core parallelism; blocking 1 thread doesn't block others. Used by **Linux `pthreads`, C++ `std::thread`, Java OS threads**."],
          ["**Many-to-Many (M:N)**", "`M` user coroutines/goroutines → `N` kernel threads", "Best of both worlds: lightweight millions of tasks + multi-core execution. Used by **Go goroutines, Rust Tokio, Java Virtual Threads**."],
        ],
      },
      {
        type: "callout",
        variant: "intuition",
        title: "Long-Term vs. Short-Term vs. Medium-Term Schedulers",
        body: "**Long-Term (Job) Scheduler** controls the degree of multiprogramming (New → Ready). **Short-Term (CPU) Scheduler** runs every few milliseconds to pick which Ready thread gets a CPU core (Ready → Running). **Medium-Term Scheduler** swaps processes out to disk and back to relieve RAM pressure or thrashing (Suspended states).",
      },
      { type: "heading", id: "ipc", text: "Inter-Process Communication (IPC)" },
      {
        type: "key-points",
        title: "Comparing Linux IPC Mechanisms",
        items: [
          { label: "Shared Memory (`shm_open`/`mmap`)", detail: "Fastest IPC (zero kernel copy after mapping), but processes must synchronize access manually with semaphores/mutexes." },
          { label: "Anonymous / Named Pipes (FIFO)", detail: "Unidirectional byte stream in kernel buffer (`ls | grep`). Blocking read/write synchronized by kernel." },
          { label: "UNIX Domain Sockets & TCP", detail: "Full-duplex bidirectional communication; UNIX sockets avoid network stack overhead for local services (e.g., Docker daemon)." },
          { label: "Message Queues & Signals", detail: "Structured discrete messages (`mq_open`) or asynchronous event notifications (`SIGTERM`, `SIGKILL`, `SIGSEGV`)." },
        ],
      },
    ],
    interviewQuestions: [
      {
        id: "os-2-q1",
        difficulty: "Core",
        question: "What is the difference between a Zombie process and an Orphan process?",
        answer: "A **Zombie** process has terminated (`exit()`), freeing its memory, but its parent hasn't called `wait()` yet—so its PID and exit code stay in the kernel process table (`Z` state). You cannot `kill -9` a zombie (it's already dead); you must notify/kill its parent. An **Orphan** process is still running after its parent died; it is immediately adopted by `systemd`/`init` (PID 1).",
        interviewerNote: "Bonus: Mentioning why `kill -9` doesn't kill a zombie shows real Linux fluency.",
      },
      {
        id: "os-2-q2",
        difficulty: "Tricky",
        question: "Why does each thread need its own stack if threads share the same address space?",
        answer: "Each thread runs an independent execution path with its own active function calls, local variables, and return addresses. Sharing a single stack would cause concurrent push/pop operations to instantly corrupt another thread's return addresses and frame pointers.",
        interviewerNote: "Crisp, first-principles answer.",
      },
      {
        id: "os-2-q3",
        difficulty: "Deep Dive",
        question: "What is the exact difference between Concurrency and Parallelism?",
        answer: "**Concurrency** is *dealing* with multiple tasks at once by interleaving their progress (possible even on a **single CPU core** via time-slicing). **Parallelism** is *executing* multiple tasks at the exact same physical instant (strictly requires **multiple CPU cores**).",
        interviewerNote: "Rob Pike's classic definition — interviewers ask this constantly.",
      },
    ],
    quiz: [
      {
        id: "os-2-mcq1",
        question: "Which of the following is NOT shared among threads of the same process?",
        options: ["Heap memory", "Global variables", "Stack and Program Counter", "Open file descriptors"],
        correctIndex: 2,
        explanation: "Every thread owns a private Stack, Program Counter (PC), and CPU registers.",
      },
      {
        id: "os-2-mcq2",
        question: "Why is a context switch between two threads of the same process faster than between two separate processes?",
        options: [
          "Threads do not use CPU registers",
          "Threads share the same virtual address space / page table, avoiding a `CR3` switch and TLB flush",
          "Threads run in Kernel Mode",
          "Thread switches do not save the Program Counter",
        ],
        correctIndex: 1,
        explanation: "Keeping the same page table active avoids flushing TLB entries and cold virtual-memory translations.",
      },
    ],
    revisionBullets: [
      "Process owns isolated memory (`Text`, `Data`, `BSS`, `Heap`, `Stack`) + PCB; Threads share Code/Data/Heap/FDs.",
      "Threads own private **Stack, Registers, and Program Counter**.",
      "1:1 threads = Linux `pthreads`/`std::thread`; M:N = Go goroutines/Java Virtual Threads.",
      "Zombie = terminated child awaiting parent `wait()`; Orphan = live child adopted by PID 1.",
    ],
  },
  {
    slug: "cpu-scheduling",
    subjectId: "os",
    order: 3,
    title: "CPU Scheduling Algorithms",
    subtitle: "FCFS, SJF, SRTF, Round Robin, Priority, Multilevel Feedback Queues (MLFQ), and Linux CFS/EEVDF.",
    readTimeMinutes: 10,
    yield: "High Yield",
    simulatorId: "cpu-scheduling",
    summary: "Interactive Gantt chart lab plus analytical comparison of preemptive, non-preemptive, and MLFQ/CFS CPU schedulers.",
    blocks: [
      { type: "heading", id: "metrics", text: "Core Scheduling Metrics & Equations" },
      {
        type: "callout",
        variant: "formula",
        title: "Placement Numerical Equations",
        body: "**Turnaround Time (TAT)** = `CT - AT` | **Waiting Time (WT)** = `TAT - BT` | **Response Time (RT)** = `First CPU Time - AT` | **CPU Utilization** = `(Total Time - Idle) / Total Time`. Note: For non-preemptive scheduling, `Response Time == Waiting Time`.",
      },
      {
        type: "simulator",
        simulatorId: "cpu-scheduling",
        title: "CPU Scheduling & Gantt Chart Lab",
        prompt: "Switch between FCFS, SJF, SRTF, Round Robin, and Priority. Edit burst times or slide the RR quantum to observe convoy effect & context-switch overhead.",
      },
      { type: "heading", id: "comparison", text: "Algorithm Trade-Off Matrix" },
      {
        type: "table",
        headers: ["Algorithm", "Preemptive?", "Starvation?", "Key Trade-Off"],
        rows: [
          ["FCFS", "No", "No", "Suffers from **Convoy Effect** (short I/O-bound jobs stuck behind 1 long CPU hog)."],
          ["SJF", "No", "Yes", "Optimal avg WT among non-preemptive policies; burst time must be estimated via **exponential averaging**: `τ_{n+1} = α·t_n + (1-α)·τ_n`."],
          ["SRTF", "Yes", "Yes", "Globally optimal avg WT; long jobs can starve if short jobs keep arriving."],
          ["Round Robin (RR)", "Yes", "No", "Great **Response Time**. Too small quantum → context-switch overhead; too large → degenerates to FCFS."],
          ["Priority", "Both", "Yes", "Low-priority tasks starve. Fix via **Aging** (gradually raising priority with wait time)."],
          ["**MLFQ**", "Yes", "No (with boost)", "Multiple priority queues with increasing time quantums. Interactive I/O jobs stay in top queue; CPU hogs sink down; periodic **priority boost** prevents starvation."],
        ],
      },
      {
        type: "callout",
        variant: "interview-trap",
        title: "How Does Linux Actually Schedule?",
        body: "Linux uses **CFS (Completely Fair Scheduler)** (replaced by **EEVDF** in Linux 6.6+). Instead of fixed quantums, CFS tracks each task's weighted **virtual runtime (`vruntime`)** in a Red-Black Tree and always schedules the leftmost node (`O(1)` cached pointer, `O(log N)` re-insert) so every runnable task receives a fair share of CPU.",
      },
    ],
    interviewQuestions: [
      {
        id: "os-3-q1",
        difficulty: "Core",
        question: "What is the Convoy Effect in FCFS scheduling?",
        answer: "When one CPU-intensive process with a long burst time grabs the CPU first, all short I/O-bound processes queue up behind it. While the CPU hog runs, I/O devices sit idle; then all short jobs rush to I/O together and the CPU sits idle—destroying both throughput and waiting time.",
        interviewerNote: "Explain the ripple effect on BOTH CPU and I/O devices.",
      },
      {
        id: "os-3-q2",
        difficulty: "Tricky",
        question: "In Round Robin, what happens as time quantum `q → ∞` vs. `q → 0`?",
        answer: "As `q → ∞`, every process finishes within a single time slice, so Round Robin degenerates into **FCFS**. As `q → 0`, context-switch overhead dominates CPU time and useful throughput drops toward zero. Rule of thumb: ~80% of CPU bursts should be shorter than `q`.",
        interviewerNote: "Classic OA & interview question.",
      },
      {
        id: "os-3-q3",
        difficulty: "Deep Dive",
        question: "How does Multilevel Feedback Queue (MLFQ) achieve good response time for interactive jobs without knowing burst lengths upfront?",
        answer: "Every new job enters the highest-priority queue with a short time slice. If a job yields early for I/O (interactive behavior), it stays at high priority. If it consumes its entire time slice (CPU-bound behavior), it is demoted to a lower-priority queue with a longer quantum. A periodic priority boost moves all jobs back to the top queue to eliminate starvation.",
        interviewerNote: "MLFQ is OSTEP's centerpiece scheduling topic and a huge hit at product companies.",
      },
    ],
    quiz: [
      {
        id: "os-3-mcq1",
        question: "Which scheduling algorithm guarantees the minimum possible average waiting time across all processes?",
        options: ["FCFS", "Round Robin", "SRTF (Shortest Remaining Time First)", "Non-preemptive Priority"],
        correctIndex: 2,
        explanation: "SRTF is provably optimal for minimizing average waiting time, though it requires knowing remaining burst lengths and risks starvation.",
      },
      {
        id: "os-3-mcq2",
        question: "How does an OS prevent starvation in Priority Scheduling?",
        options: ["Reducing time quantum", "Aging (gradually increasing priority of waiting processes)", "Switching to non-preemptive mode", "Disabling interrupts"],
        correctIndex: 1,
        explanation: "Aging guarantees that any waiting process eventually rises to the highest priority.",
      },
    ],
    revisionBullets: [
      "`TAT = CT - AT`, `WT = TAT - BT`, `RT = FirstRun - AT`.",
      "FCFS → Convoy Effect; SJF/SRTF → Optimal WT (starvation risk); Priority → fix starvation with **Aging**.",
      "MLFQ adapts dynamically without knowing burst times (short bursts stay high, CPU hogs demote, periodic boost prevents starvation).",
      "Linux CFS / EEVDF uses a Red-Black Tree ordered by `vruntime`.",
    ],
  },
  {
    slug: "concurrency-synchronization-mutex-semaphores",
    subjectId: "os",
    order: 4,
    title: "Concurrency, Race Conditions, Mutex & Semaphores",
    subtitle: "Critical section invariants, Peterson's/CAS atomics, Mutex vs. Semaphore, and Classical Sync Problems (Producer-Consumer, Readers-Writers, Dining Philosophers).",
    readTimeMinutes: 12,
    yield: "Product Favorite",
    summary: "Race conditions, hardware CAS/TestAndSet, Mutex vs Semaphore, Classical Synchronization problems, and Modern C++ concurrency.",
    blocks: [
      { type: "heading", id: "race-condition", text: "Critical Section Problem & Hardware Atomics" },
      {
        type: "prose",
        paragraphs: [
          "A **race condition** happens when two or more threads access shared mutable state concurrently and at least one writes, making the result depend on non-deterministic interleaving. Even `counter++` is 3 non-atomic machine steps (`LOAD`, `ADD`, `STORE`).",
          "Modern CPUs provide hardware atomic instructions like **Compare-And-Swap (`CAS` / `std::atomic::compare_exchange_weak`)** and **Test-And-Set**, which execute a read-modify-write atomically across CPU cores using cache coherence protocols (MESI).",
        ],
      },
      {
        type: "key-points",
        title: "3 Necessary Conditions for Any Critical Section Solution",
        items: [
          { label: "1. Mutual Exclusion", detail: "At most one thread inside the critical section at any instant." },
          { label: "2. Progress", detail: "If the critical section is free, only waiting threads decide who enters next—cannot be delayed indefinitely." },
          { label: "3. Bounded Waiting", detail: "A strict upper bound exists on how many times other threads can enter after a thread requests entry (no starvation)." },
        ],
      },
      { type: "heading", id: "mutex-vs-semaphore", text: "Mutex vs. Binary Semaphore vs. Spinlock" },
      {
        type: "table",
        headers: ["Primitive", "Ownership?", "Waiting Behavior", "Best Use Case"],
        rows: [
          ["**Mutex**", "**Yes** (only locker can unlock; supports Priority Inheritance)", "Sleeps in kernel wait queue", "Guarding shared data structures (`std::mutex`)"],
          ["**Semaphore**", "**No** (Thread A `wait()`, Thread B `signal()`)", "Sleeps when count ≤ 0", "Signaling (Producer→Consumer) or limiting pool size to `N`"],
          ["**Spinlock**", "Usually yes", "**Busy-waits** burning 100% CPU", "Ultra-short critical sections (< 2 context switches) on multi-core CPUs"],
          ["**Read-Write Lock**", "Shared (readers) / Exclusive (writer)", "Multiple readers OR 1 writer", "Read-heavy caches (`std::shared_mutex` in C++17)"],
        ],
      },
      { type: "heading", id: "classical-problems", text: "The 3 Classical Synchronization Problems (Interview Must-Know)" },
      {
        type: "key-points",
        items: [
          {
            label: "1. Producer-Consumer (Bounded Buffer)",
            detail: "Uses 3 primitives: `mutex = 1` (buffer lock), `empty = N` (free slots), `full = 0` (filled slots). Producer does `wait(empty); wait(mutex); push(); signal(mutex); signal(full);`. **Trap**: Swapping `wait(empty)` and `wait(mutex)` causes **DEADLOCK** when buffer is full!",
          },
          {
            label: "2. Readers-Writers",
            detail: "Allows concurrent readers (`read_count++`; first reader locks `rw_mutex`, last reader unlocks `rw_mutex`) while writers need exclusive `rw_mutex`. **Starvation Trap**: Classic reader-preference starves writers if readers keep arriving; fix using a fair turnstile queue mutex.",
          },
          {
            label: "3. Dining Philosophers",
            detail: "5 philosophers, 5 forks. If all pick up their left fork simultaneously → **Deadlock** (Circular Wait). **3 Standard Fixes**: (a) Allow at most `N-1` (4) philosophers at the table; (b) **Resource Hierarchy** — pick up lower-numbered fork first (breaks Circular Wait); (c) Asymmetric — odd pick left-then-right, even pick right-then-left.",
          },
        ],
      },
      {
        type: "code",
        language: "cpp",
        title: "thread_safe_queue.cpp — Production C++ Bounded Queue",
        code: `#include <mutex>
#include <condition_variable>
#include <queue>

template <typename T>
class BoundedQueue {
    std::queue<T> q_;
    size_t capacity_;
    std::mutex mtx_;
    std::condition_variable not_empty_, not_full_;
public:
    explicit BoundedQueue(size_t cap) : capacity_(cap) {}

    void push(T val) {
        std::unique_lock<std::mutex> lock(mtx_);
        not_full_.wait(lock, [this] { return q_.size() < capacity_; });
        q_.push(std::move(val));
        lock.unlock(); // Unlock before notify to avoid waking a thread that immediately blocks!
        not_empty_.notify_one();
    }

    T pop() {
        std::unique_lock<std::mutex> lock(mtx_);
        // Predicate lambda guards against spurious wakeups!
        not_empty_.wait(lock, [this] { return !q_.empty(); });
        T val = std::move(q_.front());
        q_.pop();
        lock.unlock();
        not_full_.notify_one();
        return val;
    }
};`,
        caption: "Notice `lock.unlock()` before `notify_one()` — avoids the 'hurry up and wait' convoy where the woken thread immediately blocks on the mutex.",
      },
    ],
    interviewQuestions: [
      {
        id: "os-4-q1",
        difficulty: "Core",
        question: "What is the real difference between a Mutex and a Binary Semaphore?",
        answer: "**Ownership and intent.** A Mutex enforces ownership: only the thread that locked it can unlock it, which also enables Priority Inheritance. A Binary Semaphore has no ownership—it is a signaling primitive where Thread A (or an ISR) calls `signal()` to unblock Thread B waiting in `wait()`.",
        interviewerNote: "Never just say 'mutex is 0/1 and semaphore is integer'. Ownership is the core answer.",
      },
      {
        id: "os-4-q2",
        difficulty: "Tricky",
        question: "In Producer-Consumer with semaphores, what happens if the producer calls `wait(mutex)` BEFORE `wait(empty)`?",
        answer: "**Deadlock!** If the buffer is full (`empty == 0`), the producer acquires `mutex` and then blocks forever on `wait(empty)`. Now the consumer cannot enter the critical section to consume an item and call `signal(empty)` because the producer is holding `mutex`!",
        interviewerNote: "Top OA & whiteboard trap question.",
      },
      {
        id: "os-4-q3",
        difficulty: "Deep Dive",
        question: "What is Priority Inversion and how do real kernels fix it?",
        answer: "When a High-priority task waits on a mutex held by a Low-priority task, while a Medium-priority task preempts the Low-priority task—effectively starving the High-priority task indefinitely (famously hit NASA's Mars Pathfinder). Fix: **Priority Inheritance Protocol** temporarily boosts the Low-priority lock holder to High priority until it releases the mutex.",
        interviewerNote: "Huge systems signal.",
      },
    ],
    quiz: [
      {
        id: "os-4-mcq1",
        question: "Why must `std::condition_variable::wait()` always be paired with a predicate lambda or `while` loop?",
        options: [
          "To prevent deadlocks between two mutexes",
          "To guard against spurious wakeups and stolen wakeups by other threads",
          "Because `std::mutex` cannot be locked twice",
          "To convert a mutex into a spinlock",
        ],
        correctIndex: 1,
        explanation: "OS threads can wake spuriously without a signal, or another consumer may empty the queue before the awakened thread re-acquires the lock.",
      },
      {
        id: "os-4-mcq2",
        question: "In Dining Philosophers, requiring every philosopher to pick up the lower-numbered fork first prevents deadlock by breaking which Coffman condition?",
        options: ["Mutual Exclusion", "Hold and Wait", "No Preemption", "Circular Wait"],
        correctIndex: 3,
        explanation: "Total ordering of resource acquisition makes a wait cycle mathematically impossible.",
      },
    ],
    revisionBullets: [
      "Critical Section requires **Mutual Exclusion, Progress, and Bounded Waiting**.",
      "Mutex = ownership-based locking; Semaphore = ownership-free signaling / counting; Spinlock = busy-wait.",
      "Producer-Consumer trap: ALWAYS `wait(empty)` / `wait(full)` **before** `wait(mutex)`.",
      "Dining Philosophers fix: resource ordering (lower fork ID first) breaks Circular Wait.",
    ],
  },
  {
    slug: "deadlocks-bankers-algorithm",
    subjectId: "os",
    order: 5,
    title: "Deadlocks: Coffman Conditions & Banker's Algorithm",
    subtitle: "The 4 necessary conditions, Resource Allocation Graphs, Banker's Safety Algorithm, and Deadlock vs. Livelock vs. Starvation.",
    readTimeMinutes: 8,
    yield: "High Yield",
    summary: "Coffman conditions, RAG cycle rules, Banker's safety worked numerical, and practical deadlock prevention in C++.",
    blocks: [
      { type: "heading", id: "coffman", text: "The 4 Necessary Conditions (Coffman Conditions)" },
      {
        type: "prose",
        paragraphs: [
          "A **deadlock** occurs when a set of processes is permanently blocked because each process holds at least one resource and waits for a resource held by another process in the set. Deadlock occurs **if and only if all four** hold simultaneously:",
        ],
      },
      {
        type: "key-points",
        items: [
          { label: "1. Mutual Exclusion", detail: "At least one resource is non-shareable (exclusive hold)." },
          { label: "2. Hold and Wait", detail: "A process holds at least one resource while waiting for additional resources." },
          { label: "3. No Preemption", detail: "Held resources cannot be forcibly reclaimed; they are released only voluntarily." },
          { label: "4. Circular Wait", detail: "A closed chain `P1 → P2 → ... → Pn → P1` exists." },
        ],
      },
      {
        type: "diagram",
        diagramId: "os-deadlock-rag",
        caption: "Resource Allocation Graph (RAG): A cycle guarantees deadlock ONLY when every resource type has a single instance.",
      },
      {
        type: "callout",
        variant: "interview-trap",
        title: "Cycle in RAG ≠ Always Deadlock!",
        body: "For **single-instance** resources, a cycle is **necessary and sufficient** for deadlock. For **multi-instance** resources, a cycle is necessary but **NOT sufficient**—an external process holding another instance of that resource may finish and break the wait.",
      },
      { type: "heading", id: "handling", text: "Four Strategies to Handle Deadlocks" },
      {
        type: "table",
        headers: ["Strategy", "Core Mechanism", "Real-World Use"],
        rows: [
          ["**Prevention**", "Break ≥ 1 Coffman condition (practically: **Lock Ordering** breaks Circular Wait)", "Production C++ (`std::scoped_lock(m1, m2)`)"],
          ["**Avoidance**", "**Banker's Algorithm**: Grant request only if resulting state is **Safe** (`O(m·n²)`)", "Rare in OSes (max claims rarely known upfront)"],
          ["**Detection & Recovery**", "Run cycle detection on Wait-For Graph; abort/rollback victim", "Standard in **DBMS** (Postgres/InnoDB)"],
          ["**Ostrich (Ignorance)**", "Ignore rare deadlocks; let user/watchdog restart", "Linux & Windows kernels for user-space locks"],
        ],
      },
      {
        type: "callout",
        variant: "worked-example",
        title: "Banker's Algorithm Safe Sequence Walkthrough",
        body: "3 processes share 10 tape drives (`Total=10`). Current `Allocation`: P0=5, P1=2, P2=2 (`Available = 10 - 9 = 1`). Declared `Max`: P0=10, P1=4, P2=9 → `Need = Max - Alloc`: P0=5, P1=2, P2=7. Since `Available = 1` < every `Need`, NO process can finish → **Unsafe State!** If `Total=11` (`Available=2`), P1 finishes (`Work = 2 + 2 = 4`), still < 5 → still Unsafe! Only at `Total=12` (`Available=3`) can P1 finish (`Work=5`) → P0 finishes (`Work=10`) → P2 finishes → **Safe Sequence `<P1, P0, P2>`**.",
      },
      {
        type: "code",
        language: "cpp",
        title: "deadlock_free_transfer.cpp — Breaking Circular Wait in C++17",
        code: `#include <mutex>

struct Account {
    std::mutex mtx;
    int balance;
};

void transfer(Account& from, Account& to, int amount) {
    // std::scoped_lock locks multiple mutexes using a deadlock-avoidance algorithm
    std::scoped_lock lock(from.mtx, to.mtx);
    if (from.balance >= amount) {
        from.balance -= amount;
        to.balance += amount;
    }
}`,
        caption: "Never lock `from.mtx` then `to.mtx` manually—concurrent `transfer(A, B)` and `transfer(B, A)` will deadlock immediately.",
      },
    ],
    interviewQuestions: [
      {
        id: "os-5-q1",
        difficulty: "Core",
        question: "What is the difference between a Safe State, Unsafe State, and Deadlock?",
        answer: "A **Safe State** guarantees at least one completion order where every process can receive its max declared need and finish. An **Unsafe State** does NOT mean deadlock has occurred—it means the OS cannot *guarantee* deadlock won't happen if processes ask for their max need. Every Deadlock is Unsafe, but not every Unsafe state is Deadlocked.",
        interviewerNote: "Remember the subset relation: Deadlock ⊂ Unsafe.",
      },
      {
        id: "os-5-q2",
        difficulty: "Tricky",
        question: "Contrast Deadlock, Livelock, and Starvation.",
        answer: "**Deadlock**: threads are blocked forever doing 0 CPU work. **Livelock**: threads stay active and continuously change state in response to each other (e.g., both backing off and retrying in sync) without making forward progress. **Starvation**: a runnable thread is perpetually overlooked because higher-priority tasks keep cutting ahead.",
        interviewerNote: "Classic trio question.",
      },
      {
        id: "os-5-q3",
        difficulty: "Core",
        question: "Minimum resources formula: `n` processes each need at most `k` units of a resource. What is the minimum number of units `R` that guarantees NO deadlock?",
        answer: "`R = n * (k - 1) + 1`. Worst case: every process holds `k - 1` units and needs 1 more. Having just 1 extra unit lets one process finish and release all `k` units, unblocking everyone else. Example: 3 processes needing max 4 units each → `3*(4-1) + 1 = 10` units.",
        interviewerNote: "Extremely frequent OA MCQ formula across Amazon, Microsoft, and GATE!",
      },
    ],
    quiz: [
      {
        id: "os-5-mcq1",
        question: "Enforcing that every thread acquires locks in strictly increasing ID order breaks which Coffman condition?",
        options: ["Mutual Exclusion", "Hold and Wait", "No Preemption", "Circular Wait"],
        correctIndex: 3,
        explanation: "A strict total ordering makes a cycle impossible because lock IDs along any wait chain must strictly increase.",
      },
      {
        id: "os-5-mcq2",
        question: "4 processes each require at most 3 tape drives to complete. What is the minimum number of tape drives needed to guarantee the system is deadlock-free?",
        options: ["8", "9", "10", "12"],
        correctIndex: 1,
        explanation: "`n*(k-1) + 1 = 4*(3-1) + 1 = 9` drives.",
      },
    ],
    revisionBullets: [
      "Deadlock requires all 4 Coffman conditions: Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait.",
      "RAG cycle = guaranteed deadlock ONLY for single-instance resources.",
      "Minimum deadlock-free resources for `n` processes needing max `k` each = `n(k - 1) + 1`.",
      "Banker's Algorithm checks `Need <= Work` (`Need = Max - Allocation`) in `O(m·n²)`.",
    ],
  },
  {
    slug: "memory-management-virtual-memory",
    subjectId: "os",
    order: 6,
    title: "Memory Management: Paging, TLB & Virtual Memory",
    subtitle: "Contiguous allocation (First/Best/Worst Fit), Paging vs. Segmentation, Multi-level Page Tables, TLB math, Page Replacement, and Thrashing.",
    readTimeMinutes: 12,
    yield: "High Yield",
    simulatorId: "page-replacement",
    summary: "Contiguous fit strategies, Paging vs Segmentation, multi-level page tables, TLB Effective Access Time, Page Replacement simulator, and Thrashing.",
    blocks: [
      { type: "heading", id: "contiguous", text: "Contiguous Allocation & Fragmentation" },
      {
        type: "table",
        headers: ["Strategy", "Rule", "Trade-Off"],
        rows: [
          ["**First Fit**", "Allocate first free hole big enough", "Fastest search; creates small fragments near the start of memory."],
          ["**Best Fit**", "Allocate smallest free hole big enough", "Scans full list; leaves tiny unusable sliver holes (high external fragmentation)."],
          ["**Worst Fit**", "Allocate largest free hole", "Leaves medium-sized reusable leftover holes, but breaks up big blocks quickly."],
          ["**Buddy / Slab Allocator**", "Linux kernel allocators (power-of-2 blocks / object caches)", "Fast `O(log N)` coalescing (Buddy) and zero internal fragmentation for kernel structs like `inode`/`PCB` (Slab)."],
        ],
      },
      { type: "heading", id: "paging", text: "Paging vs. Segmentation & TLB Math" },
      {
        type: "prose",
        paragraphs: [
          "**Internal Fragmentation** is wasted space *inside* an allocated block (e.g., allocating a 4 KB page for a 100-byte request). **External Fragmentation** is enough *total* free memory, but scattered in non-contiguous holes.",
          "**Paging** slices RAM into fixed **Frames** (4 KB) and virtual memory into equal **Pages**, completely eliminating **External Fragmentation**. **Segmentation** divides memory into variable-sized logical units (Code, Stack, Heap) matching programmer intent, which still suffers from external fragmentation.",
        ],
      },
      {
        type: "callout",
        variant: "formula",
        title: "TLB Effective Memory Access Time (EMAT)",
        body: "The **TLB (Translation Lookaside Buffer)** caches recent `VPN → PFN` mappings inside the MMU. With hit ratio `h`, TLB time `t`, and RAM time `m`: **`EMAT = h * (t + m) + (1 - h) * (t + 2m)`** (for a 1-level page table; for a `k`-level page table, a miss costs `t + (k + 1)m`).",
      },
      {
        type: "callout",
        variant: "worked-example",
        title: "Virtual Address Bit-Split & Page Table Size Calculation",
        body: "Given a **32-bit Virtual Address**, **4 KB Page Size**, and **4-byte PTE**: (1) Page Size = `4 KB = 2^12 B` → **12 bits** for Offset `d`. (2) Remaining `32 - 12 = 20 bits` for VPN `p` → `2^20` (~1M) pages per process. (3) Flat Page Table Size = `2^20 × 4 B = 4 MB` **per process**! That's why x86-64 uses **4-level Page Tables** (only allocating lower tables for active virtual regions) or **Inverted Page Tables** (1 table system-wide indexed by physical frame).",
      },
      { type: "heading", id: "page-replacement", text: "Demand Paging & Page Replacement Lab" },
      {
        type: "simulator",
        simulatorId: "page-replacement",
        title: "Virtual Memory & Page Replacement Lab",
        prompt: "Compare FIFO, LRU, and Optimal page faults. Click 'Test Belady's Anomaly' to watch FIFO paradoxically suffer MORE faults with MORE frames.",
      },
      { type: "heading", id: "thrashing", text: "Thrashing, Working Set & Clock Algorithm" },
      {
        type: "prose",
        paragraphs: [
          "True hardware LRU is expensive to maintain on every memory read, so real OSes approximate it with the **Clock (Second-Chance) Algorithm**: pages are arranged in a circular ring with a hardware **Reference (`R`) bit**. If `R == 1`, clear `R = 0` and give it a second chance; if `R == 0`, evict it.",
          "**Thrashing** occurs when the sum of active processes' **Working Sets** exceeds physical RAM—processes constantly page-fault and wait on disk I/O while CPU utilization collapses. Fix by reducing the degree of multiprogramming (swapping out a process) or enforcing Working Set frame allocation.",
        ],
      },
    ],
    interviewQuestions: [
      {
        id: "os-6-q1",
        difficulty: "Core",
        question: "What is Belady's Anomaly and why does LRU never suffer from it?",
        answer: "Belady's Anomaly is when increasing the number of physical frames **increases** page faults (occurs in FIFO). LRU and Optimal satisfy the **Stack / Inclusion Property**: the set of pages in RAM with `k` frames is always a subset of pages with `k+1` frames, so adding frames can never cause extra faults.",
        interviewerNote: "Naming the 'stack / inclusion property' is the gold-standard answer.",
      },
      {
        id: "os-6-q2",
        difficulty: "Deep Dive",
        question: "What happens step-by-step when your C++ program dereferences a pointer whose page is NOT in RAM (a Major Page Fault)?",
        answer: "1. MMU checks TLB (miss) → walks Page Table → sees **Present/Valid bit = 0** → raises hardware **Page Fault exception** into Ring 0. 2. Kernel checks if the virtual address is legal in the process's VMA tree (if illegal → sends `SIGSEGV`!). 3. If legal, kernel picks a free physical frame (or evicts a victim via Clock/LRU, writing it to swap if its **Dirty bit = 1**). 4. Kernel schedules disk I/O to load the page, puts the thread to sleep, updates the PTE (`Present = 1`), and restarts the exact faulting CPU instruction.",
        interviewerNote: "Walkthrough of a Page Fault is one of the highest-signal systems questions at Google/Microsoft.",
      },
      {
        id: "os-6-q3",
        difficulty: "Tricky",
        question: "What is the difference between a Minor (Soft) Page Fault and a Major (Hard) Page Fault?",
        answer: "A **Minor Page Fault** requires **zero disk I/O** (e.g., allocating a zero-filled demand page for `malloc()`, Copy-on-Write page duplication, or mapping a shared library already in RAM). A **Major Page Fault** must read the page from slow disk/swap.",
        interviewerNote: "Shows real Linux profiling experience (`perf` / `getrusage`).",
      },
    ],
    quiz: [
      {
        id: "os-6-mcq1",
        question: "Which type of fragmentation is completely eliminated by Paging?",
        options: ["Internal fragmentation", "External fragmentation", "Both internal and external", "Neither"],
        correctIndex: 1,
        explanation: "Any free physical frame can hold any virtual page, eliminating external fragmentation. The last page of a process can still have internal fragmentation (avg half a page).",
      },
      {
        id: "os-6-mcq2",
        question: "If TLB lookup takes 10 ns, RAM access takes 100 ns, and TLB hit rate is 90%, what is the Effective Access Time (1-level page table)?",
        options: ["110 ns", "120 ns", "150 ns", "210 ns"],
        correctIndex: 1,
        explanation: "`EMAT = 0.9 * (10 + 100) + 0.1 * (10 + 200) = 99 + 21 = 120 ns`.",
      },
    ],
    revisionBullets: [
      "Paging eliminates **External Fragmentation**; TLB caches `VPN → PFN` translations.",
      "Multi-level page tables avoid massive flat tables on 64-bit CPUs; Clock algorithm approximates LRU via `R` bit.",
      "FIFO suffers **Belady's Anomaly**; LRU/Optimal have the Stack Property and never suffer it.",
      "Thrashing = active Working Sets > RAM → constant swapping → CPU utilization collapses.",
    ],
  },
  {
    slug: "file-systems-disk-scheduling",
    subjectId: "os",
    order: 7,
    title: "File Systems, Inodes, Journaling & Disk Scheduling",
    subtitle: "Inodes, Hard vs. Soft Links, Allocation methods (Contiguous/Linked/Indexed), `ext4` Journaling, RAID levels, and SCAN/C-SCAN.",
    readTimeMinutes: 9,
    yield: "Essential",
    summary: "Inodes, Hard vs Symbolic links, file allocation methods, Journaling, RAID 0/1/5/10, and disk arm scheduling.",
    blocks: [
      { type: "heading", id: "inodes", text: "Inodes, Directories & Links" },
      {
        type: "prose",
        paragraphs: [
          "In UNIX/Linux (`ext4`), a file's name is NOT inside the file. A **Directory** is a table mapping `filename → inode number`. The **Inode** stores metadata (permissions, UID/GID, timestamps, size, hard-link count) plus block pointers (**12 direct**, 1 single-indirect, 1 double-indirect, 1 triple-indirect), allowing tiny files fast direct access while still supporting multi-terabyte files.",
        ],
      },
      {
        type: "table",
        headers: ["Property", "Hard Link (`ln a b`)", "Symbolic / Soft Link (`ln -s a b`)"],
        rows: [
          ["Inode Number", "**Same inode** as target file", "**New inode** storing target path string"],
          ["Deleting original", "Data survives until `link_count == 0` and `open_fds == 0`", "Link becomes **broken / dangling**"],
          ["Cross partitions / Dirs", "No (same filesystem, files only)", "Yes (works across filesystems & directories)"],
        ],
      },
      { type: "heading", id: "allocation-raid", text: "File Allocation & RAID Levels Cheat-Sheet" },
      {
        type: "table",
        headers: ["RAID Level", "Technique", "Min Disks", "Fault Tolerance & Use"],
        rows: [
          ["**RAID 0**", "Striping (no redundancy)", "2", "**0 disks** — max read/write speed, 1 failure loses all data."],
          ["**RAID 1**", "Mirroring (100% copy)", "2", "**1 disk** — 50% storage overhead, fast reads, simple recovery."],
          ["**RAID 5**", "Striping + Distributed Parity", "3", "**1 disk** — good storage efficiency `(N-1)/N`, slower random writes."],
          ["**RAID 10 (1+0)**", "Mirrored pairs striped together", "4", "**1 disk per mirror** — gold standard for production OLTP databases."],
        ],
      },
      { type: "heading", id: "disk-scheduling", text: "Disk Scheduling Algorithms" },
      {
        type: "key-points",
        title: "Minimizing Mechanical Seek Time (HDDs)",
        items: [
          { label: "FCFS", detail: "Fair, zero starvation, but wild arm swings cause poor seek latency." },
          { label: "SSTF (Shortest Seek Time First)", detail: "Picks closest track. Great average seek, but extreme outer tracks can **starve**." },
          { label: "SCAN (Elevator) & LOOK", detail: "Sweeps back and forth servicing requests in path. LOOK reverses at the last request instead of hitting track 0/max." },
          { label: "C-SCAN / C-LOOK", detail: "Services in one direction only, jumps back to start → **uniform wait time** across all tracks." },
        ],
      },
    ],
    interviewQuestions: [
      {
        id: "os-7-q1",
        difficulty: "Core",
        question: "If you delete a huge open log file on Linux (`rm app.log`), why might `df -h` still show the disk as 100% full?",
        answer: "Removing a directory entry decrements the inode's link count, but the kernel only frees data blocks when **both** `link_count == 0` **and** no running process holds an open file descriptor to that inode. Restarting the process (or truncating via `: > app.log`) reclaims the space.",
        interviewerNote: "Real production SRE/backend debugging classic.",
      },
      {
        id: "os-7-q2",
        difficulty: "Tricky",
        question: "What is Journaling in `ext4` / NTFS, and why does it prevent filesystem corruption after sudden power loss?",
        answer: "Before updating metadata (inodes, block bitmaps, directory entries) in-place, a **Journaling File System** appends the intended metadata changes sequentially into a **Journal (write-ahead log)**. After a crash, the OS simply replays committed journal transactions in seconds instead of running a slow full-disk `fsck`.",
        interviewerNote: "Directly mirrors Write-Ahead Logging (WAL) in DBMS — connecting OS + DBMS impresses interviewers.",
      },
    ],
    quiz: [
      {
        id: "os-7-mcq1",
        question: "Which disk scheduling algorithm provides the most uniform waiting time across all tracks?",
        options: ["FCFS", "SSTF", "C-SCAN", "Random"],
        correctIndex: 2,
        explanation: "C-SCAN sweeps in one direction and wraps around, eliminating the middle-track bias of SCAN.",
      },
      {
        id: "os-7-mcq2",
        question: "Which RAID level combines mirroring and striping for high OLTP database performance and fault tolerance?",
        options: ["RAID 0", "RAID 1", "RAID 5", "RAID 10"],
        correctIndex: 3,
        explanation: "RAID 10 (1+0) stripes data across mirrored pairs, giving fast random I/O and fault tolerance without parity-calculation write penalties.",
      },
    ],
    revisionBullets: [
      "Directory maps `name → inode`; Inode holds metadata + 12 direct + single/double/triple indirect pointers.",
      "Hard Link shares the same inode; Soft Link has a new inode holding a path string.",
      "Journaling logs metadata changes sequentially before in-place writes for fast crash recovery.",
      "RAID 0 (speed, no redundancy), RAID 1 (mirror), RAID 5 (distributed parity), RAID 10 (mirror+stripe for DBs).",
    ],
  },
];
