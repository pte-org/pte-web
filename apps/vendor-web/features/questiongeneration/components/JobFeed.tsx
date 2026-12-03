"use client";

import { useJobFeed } from "../hooks/useJobFeed";

interface JobFeedProps {
  jobId: string;
}

/** Keeps one job of the page fed into the replay store (its record and task type) while it is not on screen. Draws nothing. */
export const JobFeed = ({ jobId }: JobFeedProps): null => {
  useJobFeed(jobId);
  return null;
};
