import type { Topic } from "@/types/curriculum";

export const OOPS_TOPICS: Topic[] = [
  {
    slug: "classes-objects-memory-layout",
    subjectId: "oops",
    order: 1,
    title: "Classes, Objects, Memory Layout & `new` vs. `malloc`",
    subtitle: "`sizeof(EmptyClass)`, alignment padding, `struct` vs. `class`, `this` pointer, and `new`/`delete` vs. `malloc`/`free`.",
    readTimeMinutes: 9,
    yield: "Essential",
    summary: "C++ object memory representation, empty class size, padding, struct vs class, Stack vs Heap, and `new` vs `malloc`.",
    blocks: [
      { type: "heading", id: "object-memory", text: "What Lives Inside a C++ Object?" },
      {
        type: "prose",
        paragraphs: [
          "A C++ object instance stores **ONLY its non-static data members** (plus a hidden `vptr` if the class has virtual methods). Member functions live once in the **Text segment** and receive a hidden `ClassName* const this` pointer; `static` data members live once in the **Data/BSS segment**.",
        ],
      },
      {
        type: "callout",
        variant: "interview-trap",
        title: "Why Is `sizeof(EmptyClass) == 1` in C++?",
        body: "C++ requires every distinct object to have a **unique memory address** (`&a != &b`). An array `Empty arr[10]` would collapse all elements to one address if size were 0. However, inheriting from an empty base triggers **Empty Base Optimization (EBO)**, letting the empty base occupy **0 bytes** inside the derived class.",
      },
      { type: "heading", id: "new-vs-malloc", text: "`new`/`delete` vs. `malloc`/`free` (Top C++ Question)" },
      {
        type: "table",
        headers: ["Dimension", "`new` / `delete` (C++ Operator)", "`malloc` / `free` (C Library Function)"],
        rows: [
          ["Constructors / Destructors", "**Calls constructor on `new`, destructor on `delete`**", "**Does NOT** — returns raw uninitialized bytes"],
          ["Return Type", "Strongly typed (`Node*`) — no cast needed", "Returns `void*` (requires explicit cast in C++)"],
          ["Failure Behavior", "Throws `std::bad_alloc` exception", "Returns `nullptr` (`NULL`)"],
          ["Overloading & Size", "Can be overloaded; compiler calculates size automatically", "Cannot be overloaded; requires manual `sizeof(T)`"],
        ],
      },
      {
        type: "code",
        language: "cpp",
        title: "padding_order.cpp — Struct Padding & Alignment",
        code: `struct BadLayout {
    char a;    // 1 byte + 7 bytes padding
    double b;  // 8 bytes (must start on 8-byte boundary)
    char c;    // 1 byte + 7 bytes tail padding
}; // sizeof(BadLayout) == 24 bytes!

struct GoodLayout {
    double b;  // 8 bytes
    char a;    // 1 byte
    char c;    // 1 byte + 6 bytes tail padding
}; // sizeof(GoodLayout) == 16 bytes (33% smaller!)`,
        caption: "Order struct members from largest alignment to smallest to minimize padding and improve CPU cache density.",
      },
    ],
    interviewQuestions: [
      {
        id: "oops-1-q1",
        difficulty: "Core",
        question: "What is the only technical difference between `struct` and `class` in C++?",
        answer: "Default visibility: `struct` defaults to `public` for members and inheritance; `class` defaults to `private`. Both have identical performance and capabilities (constructors, virtual functions, templates, stack or heap allocation).",
        interviewerNote: "Do not confuse C++ `struct` with C# value-type structs.",
      },
      {
        id: "oops-1-q2",
        difficulty: "Tricky",
        question: "Why should you NEVER mix `new` with `free()` or `new[]` with scalar `delete`?",
        answer: "Mixing `new` with `free()` skips the object's **destructor** (leaking owned resources like `std::string` buffers or mutexes) and causes Undefined Behavior if `operator new` uses a custom allocator. Mixing `new T[n]` with `delete ptr` (instead of `delete[] ptr`) corrupts the heap metadata storing the array count and skips destructors for elements `1..n-1`.",
        interviewerNote: "In modern C++, avoid raw `new`/`delete` entirely via `std::make_unique` and `std::vector`.",
      },
    ],
    quiz: [
      {
        id: "oops-1-mcq1",
        question: "What is `sizeof(Empty)` for `class Empty {};` in standard C++?",
        options: ["0 bytes", "1 byte", "4 bytes", "8 bytes"],
        correctIndex: 1,
        explanation: "An empty class has size 1 byte so distinct instances always have distinct addresses.",
      },
      {
        id: "oops-1-mcq2",
        question: "What happens if `new int[1000000000000]` fails to allocate memory in standard C++?",
        options: [
          "It returns `nullptr`",
          "It throws `std::bad_alloc`",
          "It falls back to stack allocation",
          "It silently allocates 0 bytes",
        ],
        correctIndex: 1,
        explanation: "Standard `new` throws `std::bad_alloc` on failure (unless you explicitly call `new (std::nothrow)`).",
      },
    ],
    revisionBullets: [
      "Objects store only non-static data members (+ `vptr` if virtual); methods & statics are shared.",
      "`sizeof(EmptyClass) == 1` (unique address rule); EBO allows 0 bytes when inherited.",
      "`new`/`delete` invoke constructors/destructors and throw `std::bad_alloc`; `malloc`/`free` only touch raw bytes.",
      "In C++, `struct` vs `class` differs ONLY in default access (`public` vs `private`).",
    ],
  },
  {
    slug: "constructors-destructors-rule-of-5",
    subjectId: "oops",
    order: 2,
    title: "Constructors, Destructors, Rule of 3/5 & Move Semantics",
    subtitle: "Initializer lists, `explicit`, Shallow vs. Deep Copy, Lvalues vs. Rvalues, RVO/Copy Elision, and Virtual Destructors.",
    readTimeMinutes: 12,
    yield: "Product Favorite",
    simulatorId: "copy-semantics",
    summary: "Interactive Stack/Heap Copy & Move lab, Initializer Lists, Rule of 3/5/0, Lvalues/Rvalues/RVO, and Virtual Destructors.",
    blocks: [
      { type: "heading", id: "init-list", text: "Member Initializer Lists & `explicit` Constructors" },
      {
        type: "prose",
        paragraphs: [
          "Prefer **Member Initializer Lists** (`Foo(int x) : x_(x) {}`) over body assignment—they construct members directly in 1 step and are **mandatory** for `const` members, reference members (`int&`), and base classes without default constructors. Mark single-argument constructors **`explicit`** to prevent accidental implicit conversions (e.g., passing an `int` to a function expecting a `Buffer`).",
        ],
      },
      {
        type: "simulator",
        simulatorId: "copy-semantics",
        title: "Shallow vs. Deep Copy & Move Semantics Heap Lab",
        prompt: "Step through Default Shallow Copy (double-free crash!), Custom Deep Copy, and O(1) Move Semantics (`std::move`).",
      },
      { type: "heading", id: "rvalues-rvo", text: "Lvalues vs. Rvalues, `std::move` & Copy Elision (RVO)" },
      {
        type: "key-points",
        items: [
          { label: "Lvalue vs. Rvalue", detail: "An **lvalue** has an identifiable memory address (`int x = 5; &x` is valid). An **rvalue** is a temporary expiring value (`x + 1`, `Buffer(10)`) that can safely be moved from." },
          { label: "What `std::move(x)` Actually Does", detail: "`std::move(x)` does **NOT move any bytes!** It is purely a compile-time cast (`static_cast<T&&>(x)`) turning an lvalue into an rvalue reference so overload resolution selects the Move Constructor." },
          { label: "Copy Elision / RVO (C++17)", detail: "When returning a local object by value (`return Buffer(10);`), C++17 **guarantees** constructing it directly in the caller's stack slot with **ZERO copy and ZERO move**! (Don't write `return std::move(local);` — that actually *disables* NRVO!)" },
        ],
      },
      {
        type: "code",
        language: "cpp",
        title: "rule_of_five.cpp — Exception-Safe RAII Resource Owner",
        code: `class Buffer {
    size_t size_;
    int* data_;
public:
    explicit Buffer(size_t n) : size_(n), data_(new int[n]{}) {}
    ~Buffer() { delete[] data_; } // 1. Destructor

    // 2. Copy Constructor (Deep Copy)
    Buffer(const Buffer& other) : size_(other.size_), data_(new int[other.size_]) {
        std::copy(other.data_, other.data_ + size_, data_);
    }

    // 3. Copy-and-Swap Assignment (handles self-assignment & exception safety!)
    Buffer& operator=(Buffer other) noexcept {
        std::swap(size_, other.size_);
        std::swap(data_, other.data_);
        return *this;
    }

    // 4. Move Constructor (mark noexcept so std::vector uses move on resize!)
    Buffer(Buffer&& other) noexcept : size_(other.size_), data_(other.data_) {
        other.size_ = 0;
        other.data_ = nullptr;
    }
};`,
        caption: "Rule of 0 (Best Practice): Use `std::vector` or `std::unique_ptr` so you never have to hand-write any of the 5 special member functions!",
      },
      {
        type: "callout",
        variant: "interview-trap",
        title: "Why Must Polymorphic Base Destructors Be `virtual`?",
        body: "If `Base* p = new Derived(); delete p;` runs with a non-virtual `~Base()`, C++ invokes ONLY `~Base()`—**`~Derived()` never runs**, leaking every resource owned by `Derived` (Undefined Behavior)!",
      },
    ],
    interviewQuestions: [
      {
        id: "oops-2-q1",
        difficulty: "Core",
        question: "Why must a Copy Constructor take `const T&` and NOT pass-by-value `T`?",
        answer: "Passing `T` by value would itself require invoking the copy constructor to copy the argument—causing **infinite recursion** (compile-time error).",
        interviewerNote: "Classic C++ interview opener.",
      },
      {
        id: "oops-2-q2",
        difficulty: "Tricky",
        question: "Can a constructor be `virtual`? What about a destructor?",
        answer: "**Constructors CANNOT be `virtual`** because the `vptr` is initialized *inside* the constructor—the compiler must know the exact concrete type at allocation time. **Destructors MUST be `virtual`** in any polymorphic base class so `delete basePtr` destroys the Derived part first.",
        interviewerNote: "State exact order: Base ctor → Derived ctor → Derived dtor → Base dtor.",
      },
      {
        id: "oops-2-q3",
        difficulty: "Deep Dive",
        question: "Why should a Move Constructor be marked `noexcept`?",
        answer: "When `std::vector<T>` reallocates a larger buffer, it must guarantee the Strong Exception Guarantee. If `T`'s move constructor is NOT marked `noexcept`, `std::vector` refuses to move elements and silently falls back to slow **deep copies**!",
        interviewerNote: "Elite C++ interview detail (Scott Meyers Effective Modern C++).",
      },
    ],
    quiz: [
      {
        id: "oops-2-mcq1",
        question: "In what order are constructors and destructors called for `class Derived : public Base`?",
        options: [
          "Derived ctor → Base ctor → Derived dtor → Base dtor",
          "Base ctor → Derived ctor → Derived dtor → Base dtor",
          "Base ctor → Derived ctor → Base dtor → Derived dtor",
          "Undefined order",
        ],
        correctIndex: 1,
        explanation: "Construction builds Base → Derived; destruction tears down in exact reverse: Derived → Base.",
      },
      {
        id: "oops-2-mcq2",
        question: "What does `std::move(obj)` do at runtime?",
        options: [
          "Copies `obj` onto the heap",
          "Zeroes out `obj`'s memory immediately",
          "Nothing at runtime — it is purely a compile-time cast to an rvalue reference (`T&&`)",
          "Calls `free()` on `obj`",
        ],
        correctIndex: 2,
        explanation: "`std::move` is just `static_cast<T&&>`; the actual pointer stealing happens inside the invoked Move Constructor or Move Assignment operator.",
      },
    ],
    revisionBullets: [
      "Copy Constructor takes `const T&`; mark single-arg ctors `explicit`; prefer Member Initializer Lists.",
      "Default copy is Shallow → double-free crash on raw pointers; fix with Rule of 3/5 or **Rule of 0** (`std::vector`/`unique_ptr`).",
      "`std::move` is just a cast to `T&&`; mark move constructors `noexcept` for `std::vector` optimization.",
      "Constructors cannot be `virtual`; Base destructors MUST be `virtual` when deleting through `Base*`.",
    ],
  },
  {
    slug: "encapsulation-abstraction",
    subjectId: "oops",
    order: 3,
    title: "Encapsulation & Abstraction (Abstract Classes & Interfaces)",
    subtitle: "Data hiding vs. behavioral contracts, pure virtual functions (`= 0`), pure virtual destructors, and C++ interface design.",
    readTimeMinutes: 7,
    yield: "Essential",
    summary: "Encapsulation vs Abstraction distinction, pure virtual functions, pure virtual destructors, and C++ interface patterns.",
    blocks: [
      { type: "heading", id: "diff", text: "Encapsulation vs. Abstraction" },
      {
        type: "table",
        headers: ["Dimension", "Encapsulation", "Abstraction"],
        rows: [
          ["Core Question", "**HOW** is internal state protected & bundled?", "**WHAT** essential contract is exposed?"],
          ["C++ Mechanism", "`private`/`protected` data + validated public methods", "Abstract classes (`virtual void f() = 0`), header/impl separation (Pimpl)"],
          ["Example", "Keeping `balance_` private so external code can't set `balance_ = -500`", "Exposing `IPayment::charge(amt)` while hiding Stripe/UPI HTTP details"],
        ],
      },
      {
        type: "code",
        language: "cpp",
        title: "interface_pattern.cpp — Pure Virtual Interface in C++",
        code: `class ICache {
public:
    virtual ~ICache() = default; // Always virtual!
    virtual bool get(const std::string& key, std::string& out) = 0; // Pure virtual
    virtual void put(const std::string& key, const std::string& val) = 0;
};

class LruCache : public ICache {
public:
    bool get(const std::string& key, std::string& out) override { /* ... */ return true; }
    void put(const std::string& key, const std::string& val) override { /* ... */ }
};`,
        caption: "A class with at least one pure virtual function (`= 0`) is Abstract and cannot be instantiated directly.",
      },
    ],
    interviewQuestions: [
      {
        id: "oops-3-q1",
        difficulty: "Tricky",
        question: "Can an Abstract Class in C++ have a constructor or a body for a pure virtual function?",
        answer: "**Yes to both!** An abstract class can have a constructor to initialize its own protected members (invoked by derived constructors). A pure virtual function—especially a pure virtual destructor `virtual ~Base() = 0;`—can have an out-of-line definition; in fact, a pure virtual destructor **must** have a body because derived destructors always call `~Base()`.",
        interviewerNote: "Huge C++ gotcha that separates real C++ depth from textbook memorization.",
      },
      {
        id: "oops-3-q2",
        difficulty: "Core",
        question: "How does C++ represent Java's `interface` keyword since C++ doesn't have an `interface` keyword?",
        answer: "By writing a class/struct with **only pure virtual methods (`= 0`)**, no non-static data members, and a `virtual ~Interface() = default;` destructor. Classes implement multiple interfaces cleanly via multiple public inheritance without triggering the Diamond Data Problem.",
        interviewerNote: "Directly bridges Java vs C++ OOP questions.",
      },
    ],
    quiz: [
      {
        id: "oops-3-mcq1",
        question: "What happens if a Derived class inherits from an Abstract Class but fails to implement one of its pure virtual functions?",
        options: [
          "The compiler generates an empty default body",
          "The Derived class also becomes an Abstract Class and cannot be instantiated",
          "It compiles and crashes at runtime",
          "Only a compiler warning is emitted",
        ],
        correctIndex: 1,
        explanation: "Until every inherited pure virtual function is overridden, the derived class remains abstract.",
      },
    ],
    revisionBullets: [
      "Encapsulation = hiding state & enforcing invariants (`private`); Abstraction = exposing contracts (`= 0`).",
      "C++ interfaces = class with only pure virtual methods + `virtual ~I() = default;`.",
      "Abstract classes can have constructors and data members, and pure virtual destructors MUST have an out-of-line body.",
    ],
  },
  {
    slug: "inheritance-diamond-problem",
    subjectId: "oops",
    order: 4,
    title: "Inheritance, Visibility Matrix, Diamond Problem & Slicing",
    subtitle: "Public/Protected/Private inheritance visibility, Name Hiding, Object Slicing, Diamond `virtual` base classes, and Composition.",
    readTimeMinutes: 9,
    yield: "High Yield",
    summary: "Complete inheritance visibility matrix, Name Hiding trap, Object Slicing, Diamond Problem worked trace, and Composition over Inheritance.",
    blocks: [
      { type: "heading", id: "visibility", text: "C++ Inheritance Access Specifier Matrix" },
      {
        type: "table",
        headers: ["Base Member Access", "`public` Inheritance", "`protected` Inheritance", "`private` Inheritance"],
        rows: [
          ["`public`", "Remains `public`", "Becomes `protected`", "Becomes `private`"],
          ["`protected`", "Remains `protected`", "Becomes `protected`", "Becomes `private`"],
          ["`private`", "Inaccessible directly", "Inaccessible directly", "Inaccessible directly"],
        ],
        caption: "Memory rule: Inheritance mode acts as a *ceiling* — `public` preserves access, `protected` caps at protected, `private` caps everything at private.",
      },
      { type: "heading", id: "diamond", text: "The Diamond Problem & `virtual` Inheritance" },
      {
        type: "prose",
        paragraphs: [
          "When `B` and `C` both inherit from `A` and `D` inherits from both `B` and `C`, `D` gets **two duplicate copies of `A`** (`d.x` fails to compile as ambiguous). Declaring `class B : virtual public A` and `class C : virtual public A` merges them into **one shared `A` subobject** inside `D`.",
        ],
      },
      {
        type: "diagram",
        diagramId: "oops-diamond-problem",
        caption: "Regular multiple inheritance duplicates A inside D; `virtual public A` merges them into a single shared subobject.",
      },
      {
        type: "callout",
        variant: "worked-example",
        title: "Exact Constructor & Destructor Trace in Virtual Diamond Inheritance",
        body: "For `struct A {}; struct B : virtual A {}; struct C : virtual A {}; struct D : B, C {};`: Constructing `D d;` ALWAYS runs **virtual bases first** from the most-derived class `D`! Order: `1. A()` → `2. B()` (skips `A`) → `3. C()` (skips `A`) → `4. D()`. Destruction runs in exact reverse: `~D() → ~C() → ~B() → ~A()`. Without `virtual`, `A()` runs TWICE (`A→B→A→C→D`)!",
      },
      {
        type: "callout",
        variant: "interview-trap",
        title: "Object Slicing & Name Hiding Traps",
        body: "**Object Slicing**: Passing `Derived` by value to `void f(Base b)` slices off all `Derived` fields and overrides — always pass `const Base&` or `std::unique_ptr<Base>`. **Name Hiding**: Defining `void foo(double)` in `Derived` **HIDES** all `Base::foo(int)` overloads (they do NOT overload across scopes!) unless you bring them in with `using Base::foo;`.",
      },
    ],
    interviewQuestions: [
      {
        id: "oops-4-q1",
        difficulty: "Core",
        question: "Why do engineers prefer 'Composition over Inheritance'?",
        answer: "Inheritance creates rigid compile-time coupling (fragile base class problem—changing Base can break Derived subclasses). **Composition** (`has-a` via interfaces/pointers) allows swapping behaviors dynamically at runtime (Strategy pattern) and makes unit testing with mock implementations effortless.",
        interviewerNote: "Connect this directly to the Strategy Pattern and LLD.",
      },
      {
        id: "oops-4-q2",
        difficulty: "Tricky",
        question: "In C++, if `Base` has `void f(int)` and `Derived` defines `void f(double)`, what happens when you call `Derived d; d.f(5);`?",
        answer: "It calls **`Derived::f(double)`** (implicitly converting `5` to `5.0`)! In C++, a function name in `Derived` **hides** all same-named functions in `Base` (Name Hiding), regardless of parameter types. To restore `Base::f(int)` into overload resolution, write `using Base::f;` inside `Derived`.",
        interviewerNote: "Classic C++ OA / compiler-behavior trap!",
      },
    ],
    quiz: [
      {
        id: "oops-4-mcq1",
        question: "How do you prevent Object Slicing when storing polymorphic `Shape` subclasses inside a `std::vector`?",
        options: [
          "Use `std::vector<Shape>`",
          "Use `std::vector<std::unique_ptr<Shape>>`",
          "Declare `Shape` as a `struct`",
          "Mark all methods `static`",
        ],
        correctIndex: 1,
        explanation: "`std::vector<Shape>` copies only the `Shape` slice of each subclass. Storing `std::unique_ptr<Shape>` preserves full dynamic types.",
      },
      {
        id: "oops-4-mcq2",
        question: "Under `protected` inheritance (`class D : protected B`), a `public` member of `B` becomes ______ in `D`.",
        options: ["`public`", "`protected`", "`private`", "Deleted"],
        correctIndex: 1,
        explanation: "`protected` inheritance caps inherited `public` members down to `protected`.",
      },
    ],
    revisionBullets: [
      "Inheritance mode acts as an access ceiling (`public` keeps, `protected` caps at protected, `private` caps at private).",
      "Diamond Problem solved via `virtual public Base`; virtual bases are constructed FIRST by the most-derived class.",
      "Pass polymorphic objects by `const Base&` or `unique_ptr<Base>` to prevent **Object Slicing**.",
      "Same-named method in Derived hides ALL Base overloads (**Name Hiding**) unless `using Base::fn;` is added.",
    ],
  },
  {
    slug: "polymorphism-vtable-dispatch",
    subjectId: "oops",
    order: 5,
    title: "Polymorphism: Compile-Time vs. Runtime, `vptr` & `vtable`",
    subtitle: "Overloading vs. Overriding, `vptr`/`vtable` dynamic dispatch, `sizeof()` with virtuals, `override`/`final`, and the Default-Argument Trap.",
    readTimeMinutes: 10,
    yield: "Product Favorite",
    simulatorId: "vtable-memory",
    summary: "Static vs Dynamic polymorphism, interactive C++ VTable & Memory Layout explorer, `sizeof()` worked calculation, and virtual dispatch traps.",
    blocks: [
      { type: "heading", id: "types", text: "Compile-Time (Static) vs. Runtime (Dynamic) Polymorphism" },
      {
        type: "table",
        headers: ["Type", "C++ Mechanisms", "Binding Time", "Overhead"],
        rows: [
          ["**Compile-Time (Static)**", "Function Overloading, Operator Overloading, **Templates / CRTP**", "Compile Time (Early Binding)", "**Zero** (fully inlinable by compiler)"],
          ["**Runtime (Dynamic)**", "`virtual` functions called via `Base*` or `Base&`", "Runtime (Late Binding)", "1 extra indirection (`vptr → vtable[i]`) + 8B `vptr` per object"],
        ],
      },
      {
        type: "simulator",
        simulatorId: "vtable-memory",
        title: "C++ Object Memory Layout & VTable Explorer",
        prompt: "Inspect exact byte offsets, padding, `vptr → vtable` slots, and virtual diamond `vbptr` layouts.",
      },
      {
        type: "callout",
        variant: "worked-example",
        title: "Compute `sizeof(Derived)` on 64-bit x86-64",
        body: "Given `class Base { int a; virtual void f(); };` and `class Derived : public Base { double d; char c; };`: `[0x00..0x07]` `vptr` (8B — shared with Base; Derived does NOT add a 2nd `vptr`!) → `[0x08..0x0B]` `Base::a` (4B) → `[0x0C..0x0F]` 4B padding for `double` → `[0x10..0x17]` `Derived::d` (8B) → `[0x18]` `Derived::c` (1B) → `[0x19..0x1F]` 7B tail padding. Total: **`sizeof(Derived) == 32 bytes`**.",
      },
      {
        type: "callout",
        variant: "interview-trap",
        title: "Two Classic Virtual Function Traps",
        body: "**1. Virtual call inside Constructor/Destructor**: While `Base::Base()` runs, `vptr` points to `Base::vtable`, so it calls `Base::fn()`, NOT `Derived::fn()`. **2. Default Arguments on Virtual Functions**: Virtual functions are **dynamically bound**, but **default arguments are STATICALLY bound**! Calling `Base* p = new Derived(); p->draw();` runs `Derived::draw()` with **`Base`'s default argument**!",
      },
    ],
    interviewQuestions: [
      {
        id: "oops-5-q1",
        difficulty: "Core",
        question: "If you create 1,000 instances of `Circle`, how many `vtable`s and how many `vptr`s exist in memory?",
        answer: "**1 `vtable`** for the `Circle` class (stored once in read-only `.rodata` memory) and **1,000 `vptr`s** (one hidden 8-byte pointer inside every `Circle` object pointing to `Circle::vtable`).",
        interviewerNote: "Fast, unmistakable proof of vtable understanding.",
      },
      {
        id: "oops-5-q2",
        difficulty: "Tricky",
        question: "Why should you always annotate overridden methods with `override` (and optionally `final`)?",
        answer: "Without `override`, a minor signature mismatch (like forgetting `const` or mistyping a parameter type) silently declares a brand-new unrelated function instead of overriding Base—turning a compile error into a subtle runtime bug. `final` prevents further overriding and lets the compiler **devirtualize** and inline calls.",
        interviewerNote: "Mentioning compiler devirtualization with `final` is a sharp C++ bonus.",
      },
      {
        id: "oops-5-q3",
        difficulty: "Deep Dive",
        question: "Can a `virtual` function be `inline`? Can it be `private`?",
        answer: "**Yes to both!** (1) `virtual` can be `inline`: when called via a concrete object (`Circle c; c.area();`) or `final` class, the compiler knows the exact type at compile time and CAN inline it; only polymorphic pointer/ref calls go through the vtable. (2) A `virtual` function can be `private` in Base and still overridden in Derived (the **NVI — Non-Virtual Interface** idiom, since access checks happen statically on the pointer type!).",
        interviewerNote: "Famous C++ interview curveball.",
      },
    ],
    quiz: [
      {
        id: "oops-5-mcq1",
        question: "A class adds 5 virtual functions (it previously had 0). On a 64-bit system, how many extra bytes are added to each object for virtual dispatch?",
        options: ["40 bytes (8 × 5)", "8 bytes (a single `vptr`)", "0 bytes", "16 bytes"],
        correctIndex: 1,
        explanation: "Adding 1 or 100 virtual functions adds only ONE `vptr` (8 bytes on 64-bit) per object; the function pointers live in the class's shared `vtable`.",
      },
      {
        id: "oops-5-mcq2",
        question: "`struct B { virtual void f(int x = 10) { cout << x; } }; struct D : B { void f(int x = 20) override { cout << x; } }; B* p = new D(); p->f();` What prints?",
        options: ["20", "10", "Compile error", "Undefined behavior"],
        correctIndex: 1,
        explanation: "Dynamic dispatch calls `D::f`, but default arguments are bound **statically** using the pointer's static type (`B*`), so `x = 10` is passed!",
      },
    ],
    revisionBullets: [
      "Static polymorphism = Overloading/Templates (zero overhead); Dynamic = `virtual` (`vptr → vtable`).",
      "1 `vtable` per polymorphic **class**; 1 `vptr` per object **instance**.",
      "Virtual calls inside constructors/destructors do NOT dispatch to Derived; default arguments bind statically!",
      "Always write `override` on overrides and `final` where appropriate.",
    ],
  },
  {
    slug: "essential-cpp-keywords-smart-pointers",
    subjectId: "oops",
    order: 6,
    title: "C++ Smart Pointers, All 4 Casts & Core Keywords",
    subtitle: "`unique_ptr`/`shared_ptr`/`weak_ptr` (cyclic leaks), `static_cast`/`dynamic_cast`/`const_cast`/`reinterpret_cast`, `const`, `static`, `friend`.",
    readTimeMinutes: 10,
    yield: "High Yield",
    summary: "RAII Smart Pointers, all 4 C++ named casts with RTTI, and essential keywords (`const`, `mutable`, `static`, `friend`, `constexpr`).",
    blocks: [
      { type: "heading", id: "smart-ptrs", text: "RAII Smart Pointers (Modern C++ Essential)" },
      {
        type: "table",
        headers: ["Smart Pointer", "Ownership", "Overhead", "When to Use"],
        rows: [
          ["`std::unique_ptr<T>`", "**Exclusive** (move-only, non-copyable)", "**Zero** (same size as `T*`)", "**Default choice** for 95% of heap ownership & factories."],
          ["`std::shared_ptr<T>`", "**Shared** (thread-safe atomic refcount block)", "2 pointers + control block", "True shared lifetime across threads/graphs."],
          ["`std::weak_ptr<T>`", "**Non-owning** observer of `shared_ptr`", "Weak refcount", "**Breaks cyclic `shared_ptr` leaks** (Parent ↔ Child, Observer lists)."],
        ],
      },
      {
        type: "code",
        language: "cpp",
        title: "smart_pointers.cpp — Breaking a Cyclic Leak with weak_ptr",
        code: `#include <memory>

struct Node {
    std::shared_ptr<Node> next;
    std::weak_ptr<Node> prev; // If shared_ptr, strong count never hits 0 -> memory leak!
};

void demo() {
    auto a = std::make_shared<Node>(); // 1 heap allocation for Node + control block
    auto b = std::make_shared<Node>();
    a->next = b;
    b->prev = a; // weak_ptr doesn't bump strong refcount -> freed cleanly at scope exit!
}`,
        caption: "Prefer `std::make_unique` and `std::make_shared` over raw `new` for exception safety and single-allocation cache locality.",
      },
      { type: "heading", id: "cpp-casts", text: "The 4 Named C++ Casts (Stop Using C-Style `(T)x`!)" },
      {
        type: "table",
        headers: ["Cast", "Checked When?", "Purpose"],
        rows: [
          ["`static_cast<T>`", "Compile time", "Well-defined numeric conversions (`double → int`), upcasting, void* conversions."],
          ["`dynamic_cast<T>`", "**Runtime (uses RTTI + vtable)**", "Safe **downcasting** in polymorphic hierarchies. Returns `nullptr` (for pointers) or throws `std::bad_cast` (for references) if invalid!"],
          ["`const_cast<T>`", "Compile time", "Adds/removes `const` or `volatile` (e.g., interfacing with legacy C APIs). Mutating a truly `const` object is UB!"],
          ["`reinterpret_cast<T>`", "Unchecked", "Low-level bit reinterpretation (`int* → uintptr_t`, wire packet deserialization). Dangerous!"],
        ],
      },
      { type: "heading", id: "keywords", text: "High-Yield C++ Keywords" },
      {
        type: "key-points",
        items: [
          { label: "`const` & `mutable`", detail: "`int get() const;` makes `this` a `const T*`. Marking a cache/mutex member **`mutable`** allows modifying it inside a `const` method (logical constness!)." },
          { label: "`static` member", detail: "Shared across all class instances. `static` methods have **no `this` pointer** → cannot be `virtual` or `const`." },
          { label: "`friend`", detail: "Grants a specific function/class access to `private` members (commonly `operator<<`). **Not inherited, not transitive, not symmetric.**" },
        ],
      },
    ],
    interviewQuestions: [
      {
        id: "oops-6-q1",
        difficulty: "Core",
        question: "How can `std::shared_ptr` still cause a memory leak, and how do you fix it?",
        answer: "In a **reference cycle** (A holds `shared_ptr<B>` and B holds `shared_ptr<A>`), their strong refcounts never reach 0 even after external handles leave scope. Replace one back-link with `std::weak_ptr` and call `.lock()` whenever you need temporary safe access.",
        interviewerNote: "Top C++11+ placement question.",
      },
      {
        id: "oops-6-q2",
        difficulty: "Tricky",
        question: "Why does `dynamic_cast<Derived*>(basePtr)` fail to compile if `Base` has NO virtual functions?",
        answer: "`dynamic_cast` relies on **RTTI (Run-Time Type Information)** stored alongside the class's **`vtable`**. If `Base` has zero virtual functions, it is not polymorphic and has no `vptr`/`vtable`, so runtime type checking is impossible.",
        interviewerNote: "Ties `dynamic_cast` directly back to `vtable` internals!",
      },
    ],
    quiz: [
      {
        id: "oops-6-mcq1",
        question: "Why can't a `static` member function be declared `virtual` or `const`?",
        options: [
          "Because `static` functions cannot return values",
          "Because `static` functions belong to the class and have no `this` pointer",
          "Because `static` functions are always `private`",
          "Because C++ forbids `static` functions inside classes",
        ],
        correctIndex: 1,
        explanation: "Both `virtual` (uses `this->vptr`) and `const` (qualifies `*this`) require an object instance (`this`).",
      },
      {
        id: "oops-6-mcq2",
        question: "What does `dynamic_cast<Circle*>(shapePtr)` return if `shapePtr` actually points to a `Rectangle`?",
        options: ["`nullptr`", "Throws `std::bad_alloc`", "Reinterprets the raw bytes as a `Circle`", "Compile error"],
        correctIndex: 0,
        explanation: "`dynamic_cast` returns `nullptr` on a failed pointer downcast (and throws `std::bad_cast` on a failed reference downcast).",
      },
    ],
    revisionBullets: [
      "Default to `unique_ptr`; use `shared_ptr` for shared ownership; break cycles with `weak_ptr` + `.lock()`.",
      "4 casts: `static_cast` (compile-time), `dynamic_cast` (runtime RTTI downcast), `const_cast`, `reinterpret_cast`.",
      "`mutable` lets a `std::mutex` or cache field be updated inside `const` methods.",
      "`static` methods have no `this` pointer → cannot be `virtual` or `const`.",
    ],
  },
  {
    slug: "solid-principles-design-patterns",
    subjectId: "oops",
    order: 7,
    title: "SOLID Principles, Design Patterns & LLD Blueprint",
    subtitle: "All 5 SOLID principles, UML relationships (Aggregation vs. Composition), and full C++ implementations of Singleton, Factory, Strategy, and Observer.",
    readTimeMinutes: 12,
    yield: "Product Favorite",
    summary: "SOLID principles, UML Aggregation vs Composition, full C++20 code for Singleton/Factory/Strategy/Observer, and LLD interview checklist.",
    blocks: [
      { type: "heading", id: "solid", text: "The 5 SOLID Principles" },
      {
        type: "key-points",
        items: [
          { label: "S — Single Responsibility", detail: "One class, **one reason to change** (separate `OrderRepository`, `TaxCalculator`, and `PdfInvoiceRenderer`)." },
          { label: "O — Open / Closed", detail: "Open for **extension**, closed for **modification** (add new pricing rules via `IPricingStrategy`, not editing giant `if/else` chains)." },
          { label: "L — Liskov Substitution", detail: "Subtypes must honor their base contract without surprises (classic violation: `Square` inheriting from mutable `Rectangle`)." },
          { label: "I — Interface Segregation", detail: "Split bloated interfaces (`IMachine`) into focused contracts (`IPrinter`, `IScanner`) so classes don't implement dummy methods." },
          { label: "D — Dependency Inversion", detail: "High-level modules depend on **abstractions** (`IDatabase`), not concrete classes (`MySqlDb`)." },
        ],
      },
      { type: "heading", id: "patterns", text: "4 Must-Know Placement Design Patterns in C++20" },
      {
        type: "table",
        headers: ["Pattern", "Category", "Intent", "Classic LLD Problem"],
        rows: [
          ["**Singleton**", "Creational", "Guarantees 1 global instance with thread-safe lazy init", "Logger, Config Manager"],
          ["**Factory Method**", "Creational", "Encapsulates concrete subclass instantiation", "Notification / Vehicle Factory"],
          ["**Strategy**", "Behavioral", "Swaps interchangeable algorithms dynamically via composition", "Parking Lot Fee / Payment Gateway"],
          ["**Observer**", "Behavioral", "1-to-many event broadcast on state change", "Stock Ticker, Order Status Pub/Sub"],
        ],
      },
      {
        type: "code",
        language: "cpp",
        title: "patterns_cpp20.cpp — Meyers' Singleton, Strategy & Factory",
        code: `#include <memory>
#include <string>

// 1. Thread-Safe Meyers' Singleton (C++11+ guarantees thread-safe static init)
class Logger {
    Logger() = default;
public:
    Logger(const Logger&) = delete;
    Logger& operator=(const Logger&) = delete;
    static Logger& instance() {
        static Logger inst;
        return inst;
    }
};

// 2. Strategy Pattern (Open/Closed + Composition over Inheritance)
struct IPricingStrategy {
    virtual ~IPricingStrategy() = default;
    virtual double calculate(int hours) const = 0;
};
struct HourlyPricing : IPricingStrategy {
    double calculate(int h) const override { return h * 20.0; }
};
struct WeekendFlatPricing : IPricingStrategy {
    double calculate(int) const override { return 50.0; }
};

class ParkingTicket {
    std::unique_ptr<IPricingStrategy> strategy_; // Swappable at runtime!
public:
    explicit ParkingTicket(std::unique_ptr<IPricingStrategy> s) : strategy_(std::move(s)) {}
    double fee(int hours) const { return strategy_->calculate(hours); }
};

// 3. Simple Factory returning polymorphic unique_ptr
std::unique_ptr<IPricingStrategy> makePricing(const std::string& kind) {
    if (kind == "weekend") return std::make_unique<WeekendFlatPricing>();
    return std::make_unique<HourlyPricing>();
}`,
        caption: "Notice how Strategy + Factory + `std::unique_ptr` combine cleanly to satisfy Open/Closed and Dependency Inversion in any LLD round.",
      },
      {
        type: "callout",
        variant: "note",
        title: "4-Step LLD Interview Blueprint (Parking Lot / Splitwise / BookMyShow)",
        body: "1. **Clarify Requirements & Edge Cases** (concurrency? multi-floor? cancellation?). 2. **Identify Core Entities & Relationships** (Composition vs Aggregation, cardinalities). 3. **Design Interfaces & Patterns** (Strategy for fees/matching, Factory for vehicles/rooms, Observer for alerts). 4. **Write Clean Core Classes + Concurrency** (`std::mutex` / locks on seat booking or slot allocation).",
      },
    ],
    interviewQuestions: [
      {
        id: "oops-7-q1",
        difficulty: "Core",
        question: "Why is `Square` inheriting from `Rectangle` the classic violation of Liskov Substitution Principle (LSP)?",
        answer: "Client code expecting a `Rectangle` assumes `r.setWidth(5); r.setHeight(4); assert(r.area() == 20);`. If a `Square` is substituted, `setHeight(4)` silently mutates width to 4 too, yielding area 16 and breaking the base class's behavioral invariant.",
        interviewerNote: "Always keep this crisp 2-sentence LSP counterexample ready.",
      },
      {
        id: "oops-7-q2",
        difficulty: "Tricky",
        question: "Explain the difference between Association, Aggregation, and Composition in OOP / UML.",
        answer: "All three are `has-a` links: **Association** is an independent link (Doctor ↔ Patient). **Aggregation** is weak ownership where parts survive if the whole is destroyed (Department ◇─ Professor). **Composition** is strong lifecycle ownership where destroying the whole destroys its parts (House ◆─ Room; modeled in C++ via direct value members or `std::unique_ptr`).",
        interviewerNote: "Frequently asked right before an LLD design round.",
      },
      {
        id: "oops-7-q3",
        difficulty: "Deep Dive",
        question: "How do you avoid dangling pointers in the Observer Pattern in C++?",
        answer: "If the Subject stores raw `Observer*` pointers and an observer is destroyed without calling `unsubscribe()`, the next `notify()` crashes with a dangling pointer! Fix: Store `std::vector<std::weak_ptr<IObserver>>` in the Subject; during `notify()`, call `wp.lock()` and prune expired entries automatically.",
        interviewerNote: "Combines Design Patterns + Modern C++ Smart Pointers — instant hire signal.",
      },
    ],
    quiz: [
      {
        id: "oops-7-mcq1",
        question: "Which Design Pattern lets a Parking Lot swap fee calculations (Hourly vs. Flat vs. Surge) dynamically at runtime?",
        options: ["Singleton", "Strategy", "Adapter", "Builder"],
        correctIndex: 1,
        explanation: "Strategy encapsulates interchangeable algorithms behind a common interface and injects them via composition.",
      },
      {
        id: "oops-7-mcq2",
        question: "Which SOLID principle states that high-level business logic should depend on abstractions (`IPaymentGateway`) rather than concrete implementations (`StripeClient`)?",
        options: [
          "Single Responsibility Principle",
          "Liskov Substitution Principle",
          "Interface Segregation Principle",
          "Dependency Inversion Principle",
        ],
        correctIndex: 3,
        explanation: "Dependency Inversion (D in SOLID) decouples high-level policy from low-level implementation details via interfaces.",
      },
    ],
    revisionBullets: [
      "SOLID: Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion.",
      "Meyers' Singleton (`static Logger inst;`) is lazy & thread-safe since C++11.",
      "Strategy (swappable algorithms via composition) + Factory + Observer (`std::weak_ptr` avoids dangling observers).",
      "UML: Association (uses) < Aggregation (weak `has-a`) < Composition (strong lifecycle `owns-a`).",
    ],
  },
];
