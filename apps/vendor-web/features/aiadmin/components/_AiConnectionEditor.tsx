"use client";

import { useState, type ReactElement, type ReactNode } from "react";
import { getUserFacingApiErrorMessage, type AiFeature, type AiProviderResponse } from "@pte/api-client";
import { Button, useToast } from "@pte/ui";
import { useSaveConnection, type ConnectionTarget } from "../aiConfigApi";
import { MODEL_NAME_PATTERN, followsExam, type AiConfigCopy } from "../aiConfigConstants";
import { AiConnectionFields, type AiConnectionChoice } from "./_AiConnectionFields";

interface AiConnectionEditorProps {
  /** The feature whose model is picked (the backup uses its text slot). */
  feature: AiFeature;
  target: ConnectionTarget;
  initial: AiConnectionChoice;
  providers: readonly AiProviderResponse[];
  copy: AiConfigCopy;
  onDone: () => void;
  /** Extra fields saved with the choice, such as the backup's picture model; given the chosen provider. */
  renderExtra?: (providerId: string) => ReactNode;
  /** False while an extra field is invalid. */
  extraValid?: boolean;
}

/** Points a text feature (or the backup) at a provider and a model. */
export const AiConnectionEditor = ({
  feature, target, initial, providers, copy, onDone, renderExtra, extraValid = true,
}: AiConnectionEditorProps): ReactElement => {
  const [choice, setChoice] = useState<AiConnectionChoice>(initial);
  const save = useSaveConnection();
  const { showToast } = useToast();
  // An emptied practice slot is valid: it hands practice back to the exam configuration.
  const cleared = choice.providerId === "" && followsExam(feature);
  const valid = (cleared || (choice.providerId !== "" && MODEL_NAME_PATTERN.test(choice.model.trim()))) && extraValid;

  const submit = (): void => save.mutate({
    target,
    providerId: cleared ? null : choice.providerId,
    model: cleared ? null : choice.model.trim(),
  }, {
    onSuccess: () => { showToast(copy.SAVED, { tone: "success" }); onDone(); },
    onError: (error) => showToast(getUserFacingApiErrorMessage(error, copy.SAVE_ERROR), { tone: "error" }),
  });

  return (
    <div className="space-y-3 pt-2">
      <AiConnectionFields feature={feature} choice={choice} providers={providers} copy={copy} onChange={setChoice} />
      {renderExtra ? renderExtra(choice.providerId) : null}
      <div className="flex justify-end gap-2">
        <Button size="sm" variant="secondary" onClick={onDone} disabled={save.isPending}>{copy.CANCEL}</Button>
        <Button size="sm" onClick={submit} isLoading={save.isPending} disabled={!valid}>{copy.SAVE}</Button>
      </div>
    </div>
  );
};
