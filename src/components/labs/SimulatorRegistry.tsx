"use client";

import React from "react";
import type { SimulatorId } from "@/types/curriculum";
import { CpuSchedulingLab } from "./CpuSchedulingLab";
import { PageReplacementLab } from "./PageReplacementLab";
import { AcidIsolationLab } from "./AcidIsolationLab";
import { SqlJoinBTreeLab } from "./SqlJoinBTreeLab";
import { TcpHandshakeLab } from "./TcpHandshakeLab";
import { SubnettingLab } from "./SubnettingLab";
import { VtableMemoryLab } from "./VtableMemoryLab";
import { CopySemanticsLab } from "./CopySemanticsLab";

export function SimulatorEmbed({ simulatorId }: { simulatorId: SimulatorId }) {
  switch (simulatorId) {
    case "cpu-scheduling":
      return <CpuSchedulingLab />;
    case "page-replacement":
      return <PageReplacementLab />;
    case "acid-isolation":
      return <AcidIsolationLab />;
    case "sql-join-btree":
      return <SqlJoinBTreeLab />;
    case "tcp-handshake":
      return <TcpHandshakeLab />;
    case "subnetting-osi":
      return <SubnettingLab />;
    case "vtable-memory":
      return <VtableMemoryLab />;
    case "copy-semantics":
      return <CopySemanticsLab />;
  }
}
