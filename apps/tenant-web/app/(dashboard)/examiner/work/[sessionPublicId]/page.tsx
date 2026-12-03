"use client";

import type { ReactElement } from "react";
import { use } from "react";
import { ExaminerSessionView } from "@/features/examiner/ExaminerSessionView";

interface PageProps {
  params: Promise<{ sessionPublicId: string }>;
}

export default function ExaminerSessionPage({ params }: PageProps): ReactElement {
  const { sessionPublicId } = use(params);
  return <ExaminerSessionView sessionPublicId={sessionPublicId} />;
}
