"use client";

import { useState, type ReactElement } from "react";
import { Button, InfoIcon, Modal } from "@pte/ui";
import { useQuestionGenerationQuota } from "../api";
import { GENERATION_GUIDE_COPY } from "../generationGuide";

interface GenerationGuideProps {
  locale: "vi" | "en";
}

const List = ({ items }: { items: readonly string[] }): ReactElement => (
  <ul className="list-disc space-y-1 pl-5">
    {items.map((item) => (
      <li key={item}>{item}</li>
    ))}
  </ul>
);

/** The "Guide" button of the live view: the steps, when the AI writes again (with the configured limits) and stopping. */
export const GenerationGuide = ({ locale }: GenerationGuideProps): ReactElement => {
  const [open, setOpen] = useState(false);
  const guide = GENERATION_GUIDE_COPY[locale];
  const quota = useQuestionGenerationQuota().data;
  const rounds =
    quota?.maxRounds && quota.maxCallsPerItem
      ? guide.ROUNDS_BODY.replace("{rounds}", String(quota.maxRounds)).replace("{calls}", String(quota.maxCallsPerItem))
      : guide.ROUNDS_UNKNOWN;
  return (
    <>
      <Button variant="primary" size="sm" leftIcon={<InfoIcon className="h-4 w-4" />} onClick={() => setOpen(true)}>
        {guide.BUTTON}
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title={guide.TITLE} size="lg"
        footer={<Button variant="secondary" onClick={() => setOpen(false)}>{guide.CLOSE}</Button>}>
        <div className="space-y-4 text-sm text-[var(--ink-primary)]">
          <section className="space-y-1">
            <h3 className="font-semibold">{guide.STEPS_TITLE}</h3>
            <ol className="list-decimal space-y-1 pl-5">
              {guide.STEPS.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>
          <section className="space-y-1">
            <h3 className="font-semibold">{guide.ROUNDS_TITLE}</h3>
            <p>{rounds}</p>
            <p>{guide.ROUNDS_LAST}</p>
          </section>
          <section className="space-y-1">
            <h3 className="font-semibold">{guide.MARKS_TITLE}</h3>
            <List items={guide.MARKS} />
          </section>
          <section className="space-y-1">
            <h3 className="font-semibold">{guide.STOPS_TITLE}</h3>
            <List items={guide.STOPS} />
          </section>
        </div>
      </Modal>
    </>
  );
};
