"use client";

import React from "react";
import { WorkforceCommandCenter } from "@/components/work-os/WorkforceCommandCenter";

export function ManagerPortalApp({
  role,
  embedded = true,
}: {
  role: string;
  embedded?: boolean;
}) {
  void role;
  return <WorkforceCommandCenter embedded={embedded} />;
}
