import type { Topic } from "@/types/curriculum";

export const CN_TOPICS: Topic[] = [
  {
    slug: "osi-vs-tcpip-encapsulation",
    subjectId: "cn",
    order: 1,
    title: "OSI vs. TCP/IP Models & Packet Encapsulation",
    subtitle: "Layering rationale, exact PDU names, Switch vs. Router vs. L4/L7 Load Balancer, Circuit vs. Packet Switching, and hop-by-hop headers.",
    readTimeMinutes: 8,
    yield: "Essential",
    summary: "OSI 7-layer vs TCP/IP 4-layer mapping, encapsulation/decapsulation, Circuit vs Packet switching, and L1–L7 network devices.",
    blocks: [
      { type: "heading", id: "layering", text: "Why Layering Exists & Circuit vs. Packet Switching" },
      {
        type: "prose",
        paragraphs: [
          "Layering decouples protocols so Wi-Fi can be swapped for fiber or IPv4 for IPv6 without rewriting HTTP. The **OSI 7-Layer Model** is the conceptual reference; the **TCP/IP 4-Layer Model** is the actual Internet architecture.",
          "Legacy telephone networks used **Circuit Switching** (reserving a dedicated end-to-end physical path for the whole call—guaranteed bandwidth, but wastes capacity during silence). The Internet uses **Packet Switching** (chopping data into small packets routed independently via store-and-forward queues—far higher link utilization via statistical multiplexing, at the cost of variable queueing delay).",
        ],
      },
      {
        type: "diagram",
        diagramId: "cn-osi-vs-tcpip",
        caption: "Side-by-side mapping of the OSI 7-Layer reference model and the TCP/IP 4-Layer Internet suite.",
      },
      { type: "heading", id: "devices", text: "Network Devices, Addresses & PDUs" },
      {
        type: "table",
        headers: ["OSI Layer", "PDU Name", "Address", "Hardware / Proxy", "Key Protocols"],
        rows: [
          ["L7–L5 Application", "Data / Message", "URL / Hostname", "**L7 Load Balancer** (NGINX, Envoy)", "HTTP/1.1/2/3, DNS, TLS, SMTP, WebSocket"],
          ["L4 Transport", "Segment (TCP) / Datagram (UDP)", "Port (0–65535)", "**L4 Load Balancer** / Firewall", "TCP, UDP, QUIC"],
          ["L3 Network", "Packet", "IP Address (Logical)", "**Router**", "IPv4, IPv6, ICMP, OSPF, BGP"],
          ["L2 Data Link", "Frame", "MAC Address (48-bit)", "**Switch** / Bridge", "Ethernet (802.3), Wi-Fi (802.11), ARP"],
          ["L1 Physical", "Bits", "Voltage / Light / RF", "Hub / Repeater / NIC", "Fiber, Cat6, Radio"],
        ],
      },
      {
        type: "callout",
        variant: "interview-trap",
        title: "What Changes at Every Router Hop?",
        body: "As a packet traverses 15 routers from your laptop to a server: **Source & Destination IP** remain end-to-end unchanged (excluding NAT), **IP TTL decrements by 1** (so the L3 checksum is recomputed), and **Source & Destination MAC addresses are rewritten at EVERY router hop**!",
      },
    ],
    interviewQuestions: [
      {
        id: "cn-1-q1",
        difficulty: "Core",
        question: "Why do we need BOTH IP addresses and MAC addresses?",
        answer: "IP addresses are **hierarchical and routable** across the global Internet (routers aggregate prefixes like `/16`). MAC addresses are **flat 48-bit hardware IDs** used for **hop-by-hop** frame delivery inside a single local LAN segment.",
        interviewerNote: "Contrast 'end-to-end logical' (IP) vs 'hop-by-hop physical' (MAC).",
      },
      {
        id: "cn-1-q2",
        difficulty: "Core",
        question: "What is the difference between a Hub, a Switch, and a Router in terms of Collision Domains and Broadcast Domains?",
        answer: "A **Hub (L1)** repeats signals to every port → **1 Collision Domain, 1 Broadcast Domain**. A **Switch (L2)** forwards unicast frames only to the target MAC port → **each port is its own Collision Domain**, still **1 Broadcast Domain** (unless VLANs are used). A **Router (L3)** separates **BOTH Collision and Broadcast Domains** (does not forward L2 broadcasts).",
        interviewerNote: "Classic Cisco / Qualcomm / Juniper placement question.",
      },
    ],
    quiz: [
      {
        id: "cn-1-mcq1",
        question: "A Layer-2 Ethernet Switch forwards frames based on which address?",
        options: ["Destination IP Address", "Destination Port Number", "Destination MAC Address", "DNS Hostname"],
        correctIndex: 2,
        explanation: "Switches operate at Layer 2 and maintain a MAC-to-port CAM table.",
      },
      {
        id: "cn-1-mcq2",
        question: "When an IP packet passes through a router (without NAT), which fields are ALWAYS modified?",
        options: [
          "Source IP and Destination IP",
          "TCP Source Port and Destination Port",
          "Ethernet Source/Dest MAC, IP TTL, and IP Header Checksum",
          "Only the HTTP payload",
        ],
        correctIndex: 2,
        explanation: "Routers decapsulate the incoming L2 frame, decrement IP TTL (recomputing the IP header checksum), and wrap the packet in a new L2 frame with the next-hop MAC.",
      },
    ],
    revisionBullets: [
      "PDUs top-down: Data → Segment → Packet → Frame → Bits.",
      "Hub (L1) = 1 collision/broadcast domain; Switch (L2) = splits collision domains; Router (L3) = splits broadcast domains.",
      "Across router hops: **IPs stay end-to-end**, **MACs change every hop**, **TTL decrements by 1**.",
    ],
  },
  {
    slug: "data-link-framing-crc-sliding-window",
    subjectId: "cn",
    order: 2,
    title: "Data Link Layer: Framing, CRC, CSMA/CD & Sliding Window",
    subtitle: "Bit/Byte stuffing, CRC vs. Hamming code, Stop-and-Wait / Go-Back-N / Selective Repeat efficiency, and CSMA/CD vs. CSMA/CA.",
    readTimeMinutes: 9,
    yield: "Essential",
    summary: "CRC polynomial division, Flow/Error control protocols (GBN vs SR), link efficiency numerical, and CSMA/CD vs CSMA/CA.",
    blocks: [
      { type: "heading", id: "error-control", text: "Error Detection, Correction & Sliding Window ARQ" },
      {
        type: "prose",
        paragraphs: [
          "The Data Link layer groups bits into **Frames** (using byte/bit stuffing to escape delimiter flags) and appends a 32-bit **CRC (Cyclic Redundancy Check)** computed via modulo-2 XOR polynomial division—detecting virtually all burst errors. (**Hamming Code** can *correct* 1-bit errors using `2^r ≥ m + r + 1` parity bits.)",
        ],
      },
      {
        type: "table",
        headers: ["Protocol", "Sender Window `W_s`", "Receiver Window `W_r`", "On Lost Frame `k`"],
        rows: [
          ["**Stop-and-Wait**", "`1`", "`1`", "Waits for 1 ACK per frame — terrible utilization on high-latency links."],
          ["**Go-Back-N (GBN)**", "`2^n - 1`", "`1`", "Receiver discards all out-of-order frames after `k`; sender retransmits `k` and **all subsequent frames**."],
          ["**Selective Repeat (SR)**", "`2^(n-1)`", "`2^(n-1)`", "Receiver buffers out-of-order frames; sender retransmits **ONLY** frame `k`."],
        ],
      },
      {
        type: "callout",
        variant: "worked-example",
        title: "Link Utilization Efficiency (`η`) & Bandwidth-Delay Product",
        body: "For a 1 Gbps link with 1 KB frames (`T_t = 8 µs`) and 10 ms one-way propagation delay (`T_p = 10,000 µs`): `a = T_p / T_t = 1250`. Under **Stop-and-Wait** (`W = 1`), efficiency `η = 1 / (1 + 2a) = 1 / 2501 ≈ 0.04%` (99.96% idle!). To achieve 100% link utilization, Sliding Window requires `W ≥ 1 + 2a = 2501` frames in flight.",
      },
      { type: "heading", id: "mac-access", text: "CSMA/CD (Ethernet) vs. CSMA/CA (Wi-Fi)" },
      {
        type: "key-points",
        items: [
          {
            label: "CSMA/CD (Collision Detection)",
            detail: "Used on legacy shared Ethernet. Requires `T_t ≥ 2 · T_p` (minimum Ethernet frame = **64 bytes**) so the sender detects a collision before finishing transmission; backs off via **Binary Exponential Backoff** (`[0 .. 2^k - 1]`).",
          },
          {
            label: "CSMA/CA (Collision Avoidance)",
            detail: "Used on Wi-Fi (802.11). Radios can't listen while transmitting and suffer the **Hidden Terminal Problem**, so Wi-Fi avoids collisions via random backoff, **RTS/CTS** reservation, and explicit L2 ACKs.",
          },
        ],
      },
    ],
    interviewQuestions: [
      {
        id: "cn-2-q1",
        difficulty: "Tricky",
        question: "Why can't Wi-Fi (802.11) use CSMA/CD like wired Ethernet?",
        answer: "Two reasons: (1) A wireless NIC's own transmit power swamps incoming signals, making simultaneous collision detection infeasible; (2) **Hidden Terminal Problem**—stations A and C can both hit Access Point B without hearing each other, so collisions at B are invisible to the senders. Wi-Fi uses CSMA/CA + optional RTS/CTS instead.",
        interviewerNote: "Always mention Hidden Terminal Problem + RTS/CTS.",
      },
      {
        id: "cn-2-q2",
        difficulty: "Core",
        question: "Why must an Ethernet frame be at least 64 bytes long under CSMA/CD?",
        answer: "For collision detection to work, the sender must still be transmitting when a collision signal from the farthest end of the cable bounces back (`T_t ≥ 2 · T_p`). At 10 Mbps over max Ethernet cable length, `2 · T_p` equals 512 bits = **64 bytes**.",
        interviewerNote: "Classic GATE / networking systems question.",
      },
    ],
    quiz: [
      {
        id: "cn-2-mcq1",
        question: "With 3-bit sequence numbers (`0..7`), what is the maximum sender window size in Selective Repeat ARQ?",
        options: ["8", "7", "4", "1"],
        correctIndex: 2,
        explanation: "Selective Repeat requires `W_s + W_r ≤ 2^n`, so max `W_s = W_r = 2^(n-1) = 4`.",
      },
      {
        id: "cn-2-mcq2",
        question: "Which mechanism lets Go-Back-N recover without requiring buffer space for out-of-order frames at the receiver?",
        options: [
          "Cumulative ACKs + discarding out-of-order frames",
          "Negative ACKs only",
          "CRC correction",
          "Increasing `W_r` to `2^n`",
        ],
        correctIndex: 0,
        explanation: "GBN has `W_r = 1`, so the receiver simply drops out-of-order frames and sends cumulative ACKs for the last in-order frame received.",
      },
    ],
    revisionBullets: [
      "Stop-and-Wait (`W=1`), Go-Back-N (`W_s = 2^n - 1, W_r = 1`), Selective Repeat (`W_s = W_r = 2^(n-1)`).",
      "Efficiency `η = W / (1 + 2a)` where `a = T_p / T_t`; CSMA/CD needs `T_t ≥ 2·T_p` (64-byte min Ethernet frame).",
      "Wired Ethernet = CSMA/CD; Wireless Wi-Fi = CSMA/CA (RTS/CTS mitigates Hidden Terminal).",
    ],
  },
  {
    slug: "ipv4-cidr-subnetting",
    subjectId: "cn",
    order: 3,
    title: "IPv4/IPv6, CIDR, Subnetting & IP Fragmentation",
    subtitle: "Classless Inter-Domain Routing, fast subnet math, IPv4 header fields (`TTL`, `MTU`, Fragmentation), Private IPs, and IPv6.",
    readTimeMinutes: 10,
    yield: "High Yield",
    simulatorId: "subnetting-osi",
    summary: "Interactive CIDR bitmask calculator, OSI encapsulation inspector, IPv4 header & fragmentation, private IPs, and IPv4 vs IPv6.",
    blocks: [
      { type: "heading", id: "cidr", text: "CIDR & Fast Placement Subnetting Math" },
      {
        type: "prose",
        paragraphs: [
          "Classful addressing (Class A `/8`, B `/16`, C `/24`) wasted millions of IPv4 addresses. **CIDR (Classless Inter-Domain Routing)** uses arbitrary prefix lengths like `192.168.10.45/26`, allowing **VLSM (Variable-Length Subnet Masking)** and **Route Aggregation (Supernetting)** via Longest Prefix Matching in routers.",
        ],
      },
      {
        type: "callout",
        variant: "formula",
        title: "Placement Subnetting Shortcuts",
        body: "For `/p`: Host bits `h = 32 - p` | Block size = `2^h` | **Usable Hosts** = `2^h - 2` (exclude Network ID [all 0s] and Broadcast [all 1s]). Memorize: `/24 = 254`, `/25 = 126`, `/26 = 62`, `/27 = 30`, `/28 = 14`, `/30 = 2` (point-to-point router links).",
      },
      {
        type: "callout",
        variant: "worked-example",
        title: "Worked Numerical: Break Down `192.168.10.45/26`",
        body: "1. Host bits `h = 32 - 26 = 6` → Block size = `2^6 = 64` (subnets in last octet: `0, 64, 128, 192`). 2. `45` lies in `[0..63]` → **Network ID** = `192.168.10.0`, **Broadcast** = `192.168.10.63`. 3. **Usable Range** = `192.168.10.1 – 192.168.10.62` (62 hosts). 4. **Subnet Mask** = `255.255.255.192` (`256 - 64`).",
      },
      {
        type: "simulator",
        simulatorId: "subnetting-osi",
        title: "IPv4 CIDR Subnetting & OSI Encapsulation Lab",
        prompt: "Slide the CIDR prefix to see the 32-bit network/host split update live, or inspect wire-level OSI headers.",
      },
      { type: "heading", id: "ipv4-vs-ipv6", text: "IPv4 Header, Fragmentation & IPv6 Differences" },
      {
        type: "table",
        headers: ["Feature", "IPv4", "IPv6"],
        rows: [
          ["Address Size", "32-bit (~4.3 billion)", "**128-bit** (`3.4 × 10^38`)"],
          ["Header Size", "Variable (20–60 bytes, has Checksum)", "**Fixed 40 bytes** (no L3 checksum — faster routing!)"],
          ["Fragmentation", "Both sender and intermediate routers fragment (`MTU = 1500 B`, `DF`/`MF`/Offset)", "**Sender only** (Path MTU Discovery; routers never fragment)"],
          ["Address Discovery", "ARP (L2 Broadcast)", "NDP (Neighbor Discovery over Multicast/ICMPv6)"],
          ["Private Ranges", "`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16` (+ `127.0.0.0/8` loopback)", "Eliminates need for NAT (`fe80::/10` link-local)"],
        ],
      },
    ],
    interviewQuestions: [
      {
        id: "cn-3-q1",
        difficulty: "Core",
        question: "How many usable host IPs are in a `/27` subnet, and what is its subnet mask?",
        answer: "`h = 32 - 27 = 5` → `2^5 - 2 = 30` usable hosts. Block size = 32 → Subnet mask = `255.255.255.224` (`256 - 32`).",
        interviewerNote: "Speed & accuracy on `/24` through `/30` is tested in almost every CN round.",
      },
      {
        id: "cn-3-q2",
        difficulty: "Tricky",
        question: "Why did IPv6 drop the Layer-3 Header Checksum that IPv4 had?",
        answer: "In IPv4, because `TTL` decrements at every single router hop, every router had to recompute the L3 checksum—wasting router CPU even though L2 (Ethernet CRC) and L4 (TCP/UDP checksums) already verify data integrity. IPv6 dropped the redundant L3 checksum and router fragmentation to speed up forwarding.",
        interviewerNote: "Great architectural insight.",
      },
    ],
    quiz: [
      {
        id: "cn-3-mcq1",
        question: "What is the Subnet Mask for a `/26` CIDR block?",
        options: ["255.255.255.128", "255.255.255.192", "255.255.255.224", "255.255.255.240"],
        correctIndex: 1,
        explanation: "26 ones = `255.255.255` + 2 ones in last octet (`128 + 64 = 192`).",
      },
      {
        id: "cn-3-mcq2",
        question: "A company needs 4 subnets, each supporting at least 50 hosts, from `192.168.1.0/24`. What CIDR prefix should each subnet use?",
        options: ["/25", "/26", "/27", "/28"],
        correctIndex: 1,
        explanation: "To support 50 hosts, `2^h - 2 ≥ 50` → `h = 6` (`62` usable hosts) → prefix = `32 - 6 = /26`. And `192.168.1.0/24` splits cleanly into exactly `2^(26-24) = 4` `/26` subnets.",
      },
    ],
    revisionBullets: [
      "Usable hosts in `/p` = `2^(32-p) - 2`; Subnet Mask last octet = `256 - 2^(32-p)` (for `/24../30`).",
      "Private IPv4: `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`; Loopback: `127.0.0.1`.",
      "Routers pick forwarding rules by **Longest Prefix Match (LPM)**.",
      "IPv6: 128-bit, fixed 40B header, no L3 checksum, no router fragmentation.",
    ],
  },
  {
    slug: "routing-arp-nat-dhcp",
    subjectId: "cn",
    order: 4,
    title: "Routing, ARP, NAT, DHCP & ICMP",
    subtitle: "DHCP DORA, ARP broadcast vs. unicast, NAT/PAT translation, `ping`/`traceroute`, and RIP vs. OSPF vs. BGP.",
    readTimeMinutes: 9,
    yield: "High Yield",
    summary: "DHCP DORA, ARP resolution, NAT/PAT, ICMP traceroute, and Distance Vector vs Link State vs Path Vector routing.",
    blocks: [
      { type: "heading", id: "core-protocols", text: "Four Glue Protocols Every Backend Engineer Must Know" },
      {
        type: "key-points",
        items: [
          {
            label: "DHCP (DORA)",
            detail: "Leases IP, Subnet Mask, Default Gateway, and DNS via 4 UDP (67/68) steps: **Discover (broadcast) → Offer → Request → Acknowledge**.",
          },
          {
            label: "ARP (IP → MAC)",
            detail: "Resolves local LAN IP to MAC address via an L2 **Broadcast** (`FF:FF:FF:FF:FF:FF`) request + **Unicast** reply cached in the OS ARP table. Note: For remote IPs outside your subnet, your OS ARPs the **Default Gateway's IP**, NOT the remote server's IP!",
          },
          {
            label: "NAT / PAT (NAPT)",
            detail: "Rewrites `(Private IP, SrcPort) ↔ (Public IP, MappedPort)` in the router's NAT table so hundreds of LAN devices share 1 public IPv4 address.",
          },
          {
            label: "ICMP (`ping` & `traceroute`)",
            detail: "`ping` sends ICMP Echo Request/Reply; `traceroute` sends probes with `TTL = 1, 2, 3...` so each intermediate router decrements TTL to 0 and replies with **ICMP Time Exceeded**, revealing every hop.",
          },
        ],
      },
      { type: "heading", id: "routing", text: "Routing Protocols: RIP vs. OSPF vs. BGP" },
      {
        type: "table",
        headers: ["Property", "Distance Vector (RIP)", "Link State (OSPF)", "Path Vector (BGP)"],
        rows: [
          ["Algorithm", "**Bellman-Ford** (share table with neighbors)", "**Dijkstra's** (flood LSAs to whole area)", "Policy-based AS-Path selection (over TCP 179)"],
          ["Metric", "Hop count (max 15)", "Link bandwidth cost", "Business policy, AS-Path length, LocalPref"],
          ["Classic Issue", "**Count-to-Infinity** (mitigated by Split Horizon & Poison Reverse)", "Higher RAM/CPU for LSDB & SPF tree", "BGP route hijacking / leaks"],
          ["Scope", "Small legacy LANs (Intra-AS)", "Enterprise / ISP core (Intra-AS)", "**Global Internet backbone (Inter-AS)**"],
        ],
      },
    ],
    interviewQuestions: [
      {
        id: "cn-4-q1",
        difficulty: "Core",
        question: "How does `traceroute` discover every router between your laptop and `google.com`?",
        answer: "It sends probes starting with IP **TTL = 1**, then **TTL = 2**, **TTL = 3**, etc. Each router decrements TTL by 1; when TTL hits 0, that router drops the packet and sends an **ICMP Time Exceeded** message containing its own IP address back to the sender.",
        interviewerNote: "Classic systems question tying IP TTL + ICMP together.",
      },
      {
        id: "cn-4-q2",
        difficulty: "Tricky",
        question: "You are at `192.168.1.10/24` and send a packet to `8.8.8.8`. Whose MAC address is placed in the outgoing Ethernet frame's Destination MAC field?",
        answer: "Your **Default Gateway router's MAC address** (NOT `8.8.8.8`'s MAC!). Because `8.8.8.8` is outside `192.168.1.0/24`, your OS checks its routing table, selects the default gateway (`192.168.1.1`), and uses ARP to get the gateway's MAC.",
        interviewerNote: "Huge practical networking check — instantly exposes whether someone truly understands L2 vs L3.",
      },
    ],
    quiz: [
      {
        id: "cn-4-mcq1",
        question: "An ARP Request is sent as a ______, and the ARP Reply is sent as a ______.",
        options: ["Unicast, Broadcast", "Broadcast, Unicast", "Broadcast, Broadcast", "Multicast, Unicast"],
        correctIndex: 1,
        explanation: "The requester doesn't know the target MAC so it broadcasts; the responder already sees the requester's MAC in the request frame and replies via Unicast.",
      },
      {
        id: "cn-4-mcq2",
        question: "Which routing protocol connects different Autonomous Systems (ISPs, Cloud Providers) across the global Internet?",
        options: ["RIP", "OSPF", "BGP", "ARP"],
        correctIndex: 2,
        explanation: "BGP (Border Gateway Protocol) is the Inter-AS path-vector protocol running the Internet backbone.",
      },
    ],
    revisionBullets: [
      "DHCP = **DORA** (Discover, Offer, Request, Ack) over UDP.",
      "ARP resolves IP → MAC on local LAN (Broadcast request, Unicast reply); remote destinations ARP the Default Gateway.",
      "NAT/PAT translates `(Private IP, Port) ↔ (Public IP, Port)`.",
      "RIP (Bellman-Ford, Intra-AS), OSPF (Dijkstra Link-State, Intra-AS), BGP (Path-Vector over TCP, Inter-AS).",
    ],
  },
  {
    slug: "transport-layer-tcp-udp",
    subjectId: "cn",
    order: 5,
    title: "Transport Layer: TCP, UDP, Congestion Control & Sockets (`epoll`)",
    subtitle: "TCP vs. UDP, 3-Way Handshake, `TIME_WAIT` vs. `CLOSE_WAIT`, SYN Flood, Flow vs. Congestion Control, and POSIX `select`/`poll`/`epoll`.",
    readTimeMinutes: 12,
    yield: "Product Favorite",
    simulatorId: "tcp-handshake",
    summary: "TCP vs UDP, interactive 3-way handshake + CWND simulator, SYN Cookies, TIME_WAIT vs CLOSE_WAIT, and socket I/O multiplexing.",
    blocks: [
      { type: "heading", id: "tcp-vs-udp", text: "TCP vs. UDP: Reliability vs. Latency" },
      {
        type: "table",
        headers: ["Feature", "TCP", "UDP"],
        rows: [
          ["Connection", "Connection-oriented (3-Way Handshake)", "Connectionless"],
          ["Delivery", "Reliable, in-order byte stream (SEQ/ACK + Retransmission)", "Best-effort discrete datagrams (may drop/reorder)"],
          ["Header Size", "20–60 bytes", "**8 bytes**"],
          ["Flow & Congestion", "Yes (`min(rwnd, cwnd)`)", "None (app handles it, e.g., QUIC)"],
          ["Use Cases", "HTTP/1.1, HTTP/2, SSH, Postgres, SMTP", "DNS, WebRTC video, Gaming, **HTTP/3 (QUIC)**"],
        ],
      },
      {
        type: "simulator",
        simulatorId: "tcp-handshake",
        title: "TCP 3-Way Handshake & Congestion Control Lab",
        prompt: "Step through SYN → SYN-ACK → ACK, packet loss, and TIME_WAIT, then inspect the AIMD Slow Start & Fast Recovery CWND curve.",
      },
      { type: "heading", id: "tcp-production", text: "Production TCP Traps: `TIME_WAIT`, `CLOSE_WAIT` & SYN Flood" },
      {
        type: "key-points",
        items: [
          {
            label: "Flow Control (`rwnd`) vs. Congestion Control (`cwnd`)",
            detail: "`rwnd` protects the **receiver's socket buffer** from overflowing; `cwnd` protects **network routers** from congestion collapse. Effective window = `min(rwnd, cwnd)`.",
          },
          {
            label: "`TIME_WAIT` vs. `CLOSE_WAIT`",
            detail: "`TIME_WAIT` (normal, `2×MSL` on active closer) ensures final ACK delivery and lets stray old packets die. Thousands of sockets stuck in **`CLOSE_WAIT`** is a **server application bug** — the remote peer sent `FIN`, but your app forgot to call `close(fd)` (file descriptor leak!).",
          },
          {
            label: "SYN Flood & SYN Cookies",
            detail: "Attacker floods `SYN` packets with spoofed IPs and never sends `ACK`, exhausting the server's half-open `SYN_RCVD` backlog queue. **SYN Cookies** defend by encoding connection state cryptographically into the server's `ISN` so no memory is allocated until the valid `ACK` arrives!",
          },
        ],
      },
      { type: "heading", id: "sockets-epoll", text: "Socket Lifecycle & I/O Multiplexing (`select` vs. `poll` vs. `epoll`)" },
      {
        type: "prose",
        paragraphs: [
          "A TCP server follows: `socket()` → `bind(ip, port)` → `listen(backlog)` → `accept()` (returns a new connected FD per client). To handle **100,000+ concurrent connections (C10K problem)** without spawning 100,000 OS threads, servers use event-driven I/O multiplexing (like NGINX, Redis, Node.js):",
        ],
      },
      {
        type: "table",
        headers: ["Syscall", "Complexity per Event", "FD Limit", "How It Works"],
        rows: [
          ["`select()`", "`O(N)` linear scan", "1024 (`FD_SETSIZE`)", "Copies full bitmap to kernel and scans all FDs every call."],
          ["`poll()`", "`O(N)` linear scan", "No 1024 cap", "Copies FD array to kernel and scans all FDs every call."],
          ["**`epoll()` (Linux)**", "**`O(1)` ready-list return**", "Millions (RAM bound)", "Maintains RB-Tree in kernel; hardware interrupts push ready FDs directly to a ready list."],
        ],
      },
    ],
    interviewQuestions: [
      {
        id: "cn-5-q1",
        difficulty: "Core",
        question: "Why is TCP connection setup a 3-Way Handshake instead of a 2-Way Handshake?",
        answer: "Both client and server must synchronize their **Initial Sequence Numbers (ISN)** and verify bidirectional reachability. With only 2 packets (SYN, SYN-ACK), the server would never know if the client received its ISN—and a delayed duplicate SYN from a dead connection could silently allocate a ghost session on the server.",
        interviewerNote: "Mentioning bidirectional ISN sync + preventing ghost sessions from delayed SYN nails it.",
      },
      {
        id: "cn-5-q2",
        difficulty: "Tricky",
        question: "How does TCP Congestion Control react differently to a Timeout vs. 3 Duplicate ACKs?",
        answer: "A **Timeout** signals severe packet loss: TCP sets `ssthresh = cwnd / 2` and resets `cwnd = 1 MSS` (re-entering Slow Start). **3 Duplicate ACKs** signal mild congestion (later packets are still arriving!): TCP Reno triggers **Fast Retransmit + Fast Recovery**, halving `cwnd = ssthresh = cwnd / 2` and staying in Congestion Avoidance.",
        interviewerNote: "Top transport-layer interview question.",
      },
      {
        id: "cn-5-q3",
        difficulty: "Deep Dive",
        question: "In production you run `ss -tan` and see 15,000 sockets stuck in `CLOSE_WAIT`. What is causing it?",
        answer: "`CLOSE_WAIT` means the remote client already sent `FIN` and the kernel sent `ACK`, and the kernel is now waiting for **our server application** to call `close()` on those sockets. Seeing thousands of `CLOSE_WAIT` sockets almost always means a **resource/connection leak** (missing `close()` on an error path or unclosed HTTP response bodies).",
        interviewerNote: "Distinguishing `CLOSE_WAIT` (app bug) vs `TIME_WAIT` (normal active close) is pure backend gold.",
      },
    ],
    quiz: [
      {
        id: "cn-5-mcq1",
        question: "Which TCP mechanism prevents a fast sender from overflowing a slow receiver's socket buffer?",
        options: ["Congestion Control (`cwnd`)", "Flow Control (`rwnd`)", "3-Way Handshake", "SYN Cookies"],
        correctIndex: 1,
        explanation: "Flow Control uses the receiver-advertised window (`rwnd`) to pace the sender to the receiver's free buffer space.",
      },
      {
        id: "cn-5-mcq2",
        question: "Why do high-concurrency servers like NGINX and Redis use Linux `epoll()` instead of `select()`?",
        options: [
          "`epoll()` uses UDP instead of TCP",
          "`epoll()` returns only active ready sockets in `O(1)` without scanning all idle FDs or hitting the 1024 limit",
          "`select()` cannot handle TCP sockets",
          "`epoll()` spawns one kernel thread per connection",
        ],
        correctIndex: 1,
        explanation: "`epoll()` registers FDs once in a kernel RB-tree and returns only ready FDs in `O(active)` rather than scanning all `O(N)` connections.",
      },
    ],
    revisionBullets: [
      "3-Way Handshake (`SYN → SYN-ACK → ACK`); 4-Way Teardown (`TIME_WAIT = 2×MSL` on active closer; `CLOSE_WAIT` spike = app forgot `close()`).",
      "Flow Control (`rwnd`) protects receiver; Congestion Control (`cwnd`) protects network; window = `min(rwnd, cwnd)`.",
      "3 Dup ACKs → Fast Recovery (`cwnd /= 2`); Timeout → severe (`cwnd = 1`, Slow Start).",
      "Linux `epoll()` solves C10K in `O(1)` per ready event (vs `O(N)` in `select()`/`poll()`).",
    ],
  },
  {
    slug: "application-layer-dns-http",
    subjectId: "cn",
    order: 6,
    title: "Application Layer: DNS, HTTP/1.1 → HTTP/3, Proxies & Real-Time",
    subtitle: "DNS record types, HTTP status codes, HTTP/2 vs. HTTP/3, Cookies vs. JWT, Forward/Reverse Proxies, and WebSockets vs. SSE.",
    readTimeMinutes: 11,
    yield: "Product Favorite",
    summary: "DNS hierarchy & records, HTTP status codes, HTTP/1.1–3 evolution, Cookies vs Sessions vs JWT, Proxies/LBs, and WebSockets vs SSE.",
    blocks: [
      { type: "heading", id: "dns", text: "DNS Resolution & Record Types" },
      {
        type: "prose",
        paragraphs: [
          "Lookup order: **Browser Cache → OS Cache / `/etc/hosts` → Recursive Resolver (ISP / `1.1.1.1`)** → iterative walk: **Root (`.`) → TLD (`.com`) → Authoritative NS**. Uses **UDP 53** for fast small queries and **TCP 53** for large responses (> 512B without EDNS) or zone transfers.",
        ],
      },
      {
        type: "table",
        headers: ["Record", "Maps To", "Example"],
        rows: [
          ["`A` / `AAAA`", "Hostname → IPv4 (`A`) or IPv6 (`AAAA`)", "`api.site.com → 142.250.190.14`"],
          ["`CNAME`", "Alias hostname → Canonical hostname", "`www.site.com → site.com`"],
          ["`MX`", "Domain → Mail exchange server", "`site.com → mail.google.com`"],
          ["`NS` / `TXT`", "Authoritative nameservers / Verification & SPF/DKIM text", "Domain ownership & email auth"],
        ],
      },
      { type: "heading", id: "http-status", text: "HTTP Status Codes & Evolution (1.1 → 2 → 3)" },
      {
        type: "table",
        headers: ["Status Code", "Exact Meaning (Don't Confuse These!)"],
        rows: [
          ["`200` / `201` / `204`", "`200 OK` · `201 Created` (after POST) · `204 No Content` (after DELETE)"],
          ["`301` vs `302` vs `304`", "`301` Permanent Redirect (cached by browser) · `302` Temporary Redirect · `304 Not Modified` (use cached ETag!)"],
          ["`401` vs `403`", "**`401 Unauthorized`** = *Unauthenticated* (who are you? missing/expired token) · **`403 Forbidden`** = *Authenticated*, but lacks permission!"],
          ["`400` / `404` / `409` / `429`", "Bad Request · Not Found · Conflict · **Too Many Requests (Rate Limited)**"],
          ["`500` / `502` / `503` / `504`", "Internal Error · **502 Bad Gateway** (upstream crashed/bad response) · **503 Service Unavailable** (overloaded) · **504 Gateway Timeout** (upstream hung)"],
        ],
      },
      {
        type: "table",
        headers: ["Version", "Transport", "Upgrade", "HoL Blocking?"],
        rows: [
          ["HTTP/1.1", "TCP", "Persistent `Keep-Alive` connections", "HTTP + TCP HoL blocking"],
          ["HTTP/2", "TCP", "Binary framing, **Multiplexed Streams**, HPACK compression", "**TCP-level HoL blocking** (1 lost packet stalls all streams)"],
          ["HTTP/3", "**UDP (QUIC)**", "Independent QUIC streams + built-in TLS 1.3 + connection migration (Wi-Fi→5G)", "**None!**"],
        ],
      },
      { type: "heading", id: "proxies-realtime", text: "Proxies, Cookies/JWT & Real-Time Patterns" },
      {
        type: "key-points",
        items: [
          { label: "Forward vs. Reverse Proxy", detail: "**Forward Proxy** sits in front of *clients* (hides client identity/IP, e.g., corporate VPN). **Reverse Proxy** sits in front of *servers* (NGINX/Cloudflare — TLS termination, caching, load balancing, hides backend IPs)." },
          { label: "WebSockets vs. SSE vs. Long Polling", detail: "**Long Polling**: repeated HTTP requests held open until data arrives. **SSE (Server-Sent Events)**: 1-way Server → Client push over plain HTTP (great for LLM token streaming & live feeds). **WebSockets**: full-duplex bidirectional TCP upgrade (`101 Switching Protocols`) for chat/games." },
          { label: "CORS (Cross-Origin Resource Sharing)", detail: "Browser-enforced Same-Origin Policy protection. Non-simple cross-origin requests trigger an `OPTIONS` **preflight** checking server's `Access-Control-Allow-Origin` header." },
        ],
      },
    ],
    interviewQuestions: [
      {
        id: "cn-6-q1",
        difficulty: "Core",
        question: "Walk me through what happens from the moment you type `https://google.com` and press Enter.",
        answer: "1. **DNS**: Browser/OS cache → Recursive resolver → Root → `.com` TLD → Authoritative NS returns IP. 2. **ARP + Routing**: Laptop ARPs default gateway MAC and routes packets to Google's edge IP. 3. **TCP**: 3-way handshake (`SYN, SYN-ACK, ACK`) on port 443. 4. **TLS 1.3**: 1-RTT handshake verifies Google's cert & derives symmetric AES session keys. 5. **HTTP**: Encrypted `GET /` sent; server replies `200 OK`. 6. **Browser**: Parses HTML→DOM, CSS→CSSOM, runs JS, paints pixels.",
        interviewerNote: "The #1 most asked CS fundamentals question across all companies.",
      },
      {
        id: "cn-6-q2",
        difficulty: "Core",
        question: "What is the exact difference between HTTP `401 Unauthorized` and `403 Forbidden`?",
        answer: "`401` means **unauthenticated**—the server doesn't know who you are (missing, invalid, or expired login/JWT). `403` means **authenticated, not authorized**—the server knows who you are, but your role does not have permission for that resource.",
        interviewerNote: "Asked in almost every backend/API interview.",
      },
      {
        id: "cn-6-q3",
        difficulty: "Tricky",
        question: "When would you pick Server-Sent Events (SSE) over WebSockets?",
        answer: "When communication is **server-to-client unidirectional** (like streaming ChatGPT tokens, stock tickers, or live notifications). SSE works over standard HTTP/2, auto-reconnects natively, passes easily through corporate firewalls/load balancers, and avoids WebSocket upgrade state complexity. Use WebSockets only when you need low-latency **bidirectional** client↔server frames (chat, multiplayer games, collaborative editors).",
        interviewerNote: "Super relevant in modern product/AI engineering interviews.",
      },
    ],
    quiz: [
      {
        id: "cn-6-mcq1",
        question: "Why did HTTP/3 move from TCP to UDP (via QUIC)?",
        options: [
          "UDP is more reliable than TCP",
          "To eliminate TCP-level Head-of-Line blocking across multiplexed streams and enable faster handshakes",
          "TCP does not support encryption",
          "UDP does not use port numbers",
        ],
        correctIndex: 1,
        explanation: "QUIC implements independent per-stream reliability on UDP so one dropped packet only stalls its own stream.",
      },
      {
        id: "cn-6-mcq2",
        question: "Which HTTP methods are **Idempotent** (calling them N times leaves the server in the same state as calling once)?",
        options: [
          "`POST` only",
          "`GET`, `PUT`, `DELETE`, `HEAD`",
          "`GET` and `POST`",
          "`POST` and `PATCH`",
        ],
        correctIndex: 1,
        explanation: "`GET`, `PUT`, `DELETE`, and `HEAD` are idempotent; `POST` creates a new resource each time and is NOT idempotent.",
      },
    ],
    revisionBullets: [
      "DNS records: `A` (IPv4), `AAAA` (IPv6), `CNAME` (alias), `MX` (mail), `TXT` (verification). UDP 53 (TCP fallback).",
      "`401` = unauthenticated; `403` = forbidden; `502` = bad gateway; `503` = unavailable; `504` = gateway timeout.",
      "HTTP/2 = multiplexed over TCP (TCP HoL blocking); HTTP/3 = QUIC over UDP (zero HoL blocking).",
      "Forward proxy hides clients; Reverse proxy (NGINX/CDN) hides servers. SSE = 1-way push; WebSocket = bidirectional.",
    ],
  },
  {
    slug: "network-security-tls-crypto",
    subjectId: "cn",
    order: 7,
    title: "Network Security: TLS 1.3, Cryptography & Web Security",
    subtitle: "Hybrid Symmetric + Asymmetric crypto, TLS 1.3 handshake, Digital Certificates & CAs, Forward Secrecy, and XSS/CSRF/SQLi defenses.",
    readTimeMinutes: 9,
    yield: "High Yield",
    summary: "Symmetric vs Asymmetric crypto, TLS 1.3 1-RTT handshake, X.509 Certificates, Forward Secrecy, mTLS, and Web Security basics.",
    blocks: [
      { type: "heading", id: "hybrid-crypto", text: "Why HTTPS Uses BOTH Asymmetric & Symmetric Crypto" },
      {
        type: "prose",
        paragraphs: [
          "**Symmetric encryption** (`AES-256-GCM`, `ChaCha20`) uses one shared key and encrypts gigabytes at hardware speed, but cannot safely exchange that key over an untrusted network. **Asymmetric crypto / Key Exchange** (`RSA`, `ECDHE`) uses public/private keys to authenticate and agree on a shared secret, but is 100×–1000× slower. **TLS** combines both: asymmetric crypto during the handshake, symmetric AES for all HTTP data.",
        ],
      },
      {
        type: "diagram",
        diagramId: "cn-tls-handshake",
        caption: "TLS 1.3 completes server authentication and ephemeral ECDHE key exchange in a single round-trip (1-RTT).",
      },
      {
        type: "callout",
        variant: "interview-trap",
        title: "How Do Certificates Stop Man-in-the-Middle (MITM) Attacks?",
        body: "An X.509 **Digital Certificate** binds `google.com` to Google's public key, digitally signed by a trusted **Certificate Authority (CA)**'s private key. Your OS/browser ships with trusted Root CA public keys and verifies the signature chain locally—an attacker cannot forge a CA signature for `google.com`.",
      },
      { type: "heading", id: "web-sec", text: "Top 3 Web Security Attacks & Defenses (Placement Must-Know)" },
      {
        type: "table",
        headers: ["Attack", "How It Works", "Primary Defense"],
        rows: [
          ["**SQL Injection (SQLi)**", "Attacker injects `' OR 1=1 --` into string-concatenated SQL.", "**Parameterized Queries / Prepared Statements** (never concatenate user input!)."],
          ["**XSS (Cross-Site Scripting)**", "Attacker injects malicious `<script>` into rendered HTML to steal cookies/tokens.", "Escape/sanitize output, **CSP header**, and **`HttpOnly` cookies** (JS can't read them)."],
          ["**CSRF (Cross-Site Request Forgery)**", "Malicious site tricks your browser into auto-sending your session cookie to `bank.com/transfer`.", "**`SameSite=Lax/Strict` cookies** + anti-CSRF synchronizer tokens."],
        ],
      },
    ],
    interviewQuestions: [
      {
        id: "cn-7-q1",
        difficulty: "Deep Dive",
        question: "What is Perfect Forward Secrecy (PFS) in TLS 1.3?",
        answer: "By mandating ephemeral Diffie-Hellman (**ECDHE**), every TLS connection generates a fresh temporary key pair discarded right after the handshake. Even if an attacker records encrypted traffic today and steals the server's long-term private key years later, they still **cannot decrypt** past sessions.",
        interviewerNote: "High-signal security answer.",
      },
      {
        id: "cn-7-q2",
        difficulty: "Core",
        question: "What is the difference between Encoding, Hashing, and Encryption?",
        answer: "**Encoding** (Base64, UTF-8) changes representation for transport using a public scheme—reversible by anyone, zero secrecy. **Hashing** (SHA-256, bcrypt/Argon2) is a **one-way** fixed-length digest for integrity & salted password storage—irreversible. **Encryption** (AES, RSA) is a **two-way** confidential transform requiring a secret key.",
        interviewerNote: "Mention **salting + slow hashing (`Argon2`/`bcrypt`)** for passwords rather than plain SHA-256!",
      },
    ],
    quiz: [
      {
        id: "cn-7-mcq1",
        question: "Once the TLS handshake finishes, which encryption encrypts the actual HTTP payload?",
        options: ["RSA Asymmetric Encryption", "SHA-256 Hashing", "Symmetric Encryption (AES-GCM / ChaCha20)", "Base64 Encoding"],
        correctIndex: 2,
        explanation: "Symmetric encryption is orders of magnitude faster for bulk payload transfer.",
      },
      {
        id: "cn-7-mcq2",
        question: "Which cookie attribute prevents client-side JavaScript (`document.cookie`) from reading an auth session cookie during an XSS attack?",
        options: ["`Secure`", "`HttpOnly`", "`SameSite`", "`Max-Age`"],
        correctIndex: 1,
        explanation: "`HttpOnly` hides the cookie from JavaScript APIs while still sending it on HTTP requests; `Secure` restricts it to HTTPS; `SameSite` mitigates CSRF.",
      },
    ],
    revisionBullets: [
      "TLS 1.3 = 1-RTT asymmetric auth + ECDHE key exchange → fast symmetric AES-GCM data encryption.",
      "Trusted Root CAs sign X.509 certificates to prevent MITM attacks; ECDHE provides Forward Secrecy.",
      "Store passwords with **salted slow hash (`Argon2`/`bcrypt`)**, never encrypted or plain SHA-256.",
      "SQLi → Prepared Statements; XSS → Output Escaping + `HttpOnly`; CSRF → `SameSite` + CSRF tokens.",
    ],
  },
];
