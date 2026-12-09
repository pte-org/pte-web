/** English copy of the AI generation popup; the source of truth for the catalog shape. */
export const dialogMessages = {
  title: "Generate questions with AI",
  poolLabel: "Pool",
  poolPRACTICE: "Practice",
  poolEXAM: "Exam",
  defaultCefrLabel: "Default CEFR level",
  sharedTopicsLabel: "Topics (optional, one per line)",
  sharedTopicsHint: "Used by every task type that has no topics of its own.",

  skillSPEAKING: "Speaking",
  skillWRITING: "Writing",
  skillREADING: "Reading",
  skillLISTENING: "Listening",
  topicsLabel: "Own topics (one per line)",
  taskTypeColumn: "Task type",
  imageKindLabel: "Image type",
  imageKindAUTO: "Auto",
  imageKindCHART: "Chart",
  imageKindPICTURE: "AI picture",
  imageKindPictureOff: "AI pictures are turned off on the server, so Auto draws a chart.",
  noTaskTypes: "No task type can be generated right now.",

  matrixStartFrom: "Start from",
  matrixSameAsLast: "Same as last time",
  matrixFillEachCount: "Questions per task type",
  matrixFillEachLead: "Per type",
  matrixFillEach: "Fill evenly",
  matrixClear: "Clear all",
  matrixUndo: "Undo",
  matrixUndoHint: "Undo the last change to the table (including Clear all)",
  matrixShowSelected: "Only selected types ({count})",
  matrixCefrNote: "Full spreads questions over the template's CEFR levels; the other shortcuts and \"per type\" use the default level ({level}).",
  matrixTotalColumn: "Total",
  matrixSectionSummary: "{types}/{all} task types · {items} questions",
  matrixRowOptions: "Topics and options",
  matrixCellLabel: "{taskType}, {level}",
  sideTotal: "Total questions",
  sideTotalDetail: "{types} task types · ≈ {minutes} min",
  sideDistribution: "CEFR distribution",
  sideBySkill: "By skill",
  mixNote: "Spread by the CEFR mix of template {name} v{version}: {mix}",
  mixSingleLevel: "Use one level",
  mixDefaultIgnored: "So the default level ({level}) is not used for these. Choose \"Use one level\" to put them all on {level}.",

  presetFull: "Full exam",
  presetMultiplierLabel: "Exams",
  presetMultiplierHint: "Full / skill shortcuts write one exam's questions per type × exams. Total = questions per exam × exams (not split between them).",
  presetSPEAKING: "All Speaking",
  presetWRITING: "All Writing",
  presetREADING: "All Reading",
  presetLISTENING: "All Listening",
  presetOverCap:
    "This preset makes {total} questions, above the batch limit of {cap}. Choose fewer exams.",

  summaryRemaining: "Left today",
  summaryScopeUSER: "your limit",
  summaryScopeGLOBAL: "platform limit",

  problemEMPTY: "Tick at least one task type.",
  problemCOUNT: "Each ticked task type needs at least 1 question.",
  problemSPLIT_EMPTY: "A task type with mixed levels needs at least 1 question in some level.",
  problemTOPICS:
    "Topics: at most 10, up to 500 characters, letters, digits and , . ; : ' ? ! & ( ) / - only.",
  problemOVER_CAP: "The total is above the batch limit of {cap}.",
  problemOVER_QUOTA: "The total is above the {remaining} questions left today.",

  batchDisabled:
    "Generating several questions at once is turned off. You can still generate one question for this form.",
  alreadyRunning:
    "You already have a batch or a generation running. Wait for it to finish or cancel it first.",
  openRunningBatch: "Open the running batch",
  openQuestionBank: "Go to the question bank",

  cancel: "Cancel",
  submitSingle: "Generate 1 question",
  submitBatch: "Start batch ({total} questions)",
  submitHint: "Type a number in the table or pick a quick shortcut above to enable this.",
  batchStarted: "Batch started.",
  submitError: "The generation could not be started. Please try again.",

  leaveTitle: "Leave this form?",
  leaveDescription: "The batch runs on its own page. What you typed in this form is not saved.",
  leaveConfirm: "Start batch and leave",
  leaveCancel: "Stay here",
} as const;

export type DialogMessages = Readonly<Record<keyof typeof dialogMessages, string>>;
