export const GENERATION_JOBS_QUERY_KEY = "generationJobs";
export const GENERATION_QUOTA_QUERY_KEY = "generationQuota";
export const GENERATION_TASK_TYPES_QUERY_KEY = "generationTaskTypes";



/** How a Describe Image question gets its picture; AUTO lets the topic decide. */
export const GENERATION_IMAGE_KINDS = ["AUTO", "CHART", "PICTURE"] as const;
export type GenerationImageKind = (typeof GENERATION_IMAGE_KINDS)[number];
export const DESCRIBE_IMAGE_TASK = "DESCRIBE_IMAGE";






