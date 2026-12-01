"use client";

import type { ReactElement } from "react";
import type { UseMutationResult } from "@tanstack/react-query";
import type { AiFeatureBindingResponse } from "@pte/api-client";
import { Badge, Button, LoadingState, Modal, useLocale } from "@pte/ui";
import type { ConnectionCheck } from "../aiConfigApi";
import { fill, type AiConfigCopy } from "../aiConfigConstants";
import { probeReason } from "../aiConfigReasons";

interface AiConnectionCheckProps {
  /** The check started by the page's button; this dialog only shows its progress and results. */
  check: UseMutationResult<ConnectionCheck[], Error, readonly AiFeatureBindingResponse[]>;
  copy: AiConfigCopy;
  onClose: () => void;
}

const ResultBadge = ({ check, copy, locale }: { check: ConnectionCheck; copy: AiConfigCopy; locale: "en" | "vi" }): ReactElement => {
  if (!check.result) return <Badge variant="neutral">{copy.CHECK_SKIPPED}</Badge>;
  return check.result.ok
    ? <Badge variant="success">{fill(copy.TEST_OK, { ms: check.result.latencyMs })}</Badge>
    : <Badge variant="danger">{fill(copy.TEST_FAILED, { reason: probeReason(locale, check.result.failureCode) })}</Badge>;
};

/** The result of checking every configured feature, one line each. */
export const AiConnectionCheck = ({ check, copy, onClose }: AiConnectionCheckProps): ReactElement => {
  const { locale } = useLocale();

  return (
    <Modal open onClose={onClose} title={copy.CHECK_ALL} size="md"
      footer={<div className="flex w-full justify-end"><Button variant="secondary" onClick={onClose}>{copy.CLOSE}</Button></div>}>
      <div className="space-y-3">
        <p className="text-sm text-[var(--ink-secondary)]">{copy.CHECK_ALL_HINT}</p>
        {check.isPending ? <LoadingState label={copy.CHECK_RUNNING} /> : (
          <ul className="divide-y divide-[var(--shell-border)]">
            {(check.data ?? []).map((item) => (
              <li key={item.feature} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <span className="text-sm">
                  <span className="font-medium text-[var(--ink-primary)]">{copy[`FEATURE_${item.feature}`]}</span>
                  <span className="text-[var(--ink-muted)]"> · {item.providerName ?? ""}</span>
                </span>
                <ResultBadge check={item} copy={copy} locale={locale} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  );
};
