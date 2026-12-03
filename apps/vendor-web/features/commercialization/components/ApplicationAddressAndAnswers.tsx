"use client";

import type { ReactElement } from "react";
import type { ApplicationAnswer, TenantApplicationResponse } from "@pte/api-client";
import { ClipboardIcon, useLocale } from "@pte/ui";
import { useApplicationQuestionsCopy } from "../applicationQuestionsCopy";

const LABEL_CLASS = "text-xs font-medium text-slate-500";

/** "24 Hoàng Hữ Nam, Phường Hà Giang 1, Tỉnh Tuyên Quang", or null when the application has no address. */
export const formatApplicationAddress = (
  application: Pick<TenantApplicationResponse, "address" | "wardName" | "provinceName">,
): string | null => {
  const parts = [application.address, application.wardName, application.provinceName]
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part));
  return parts.length > 0 ? parts.join(", ") : null;
};

/** The applicant's address, one field spanning the organization grid; applications from before addresses say so. */
export const ApplicationAddress = ({ application }: { application: TenantApplicationResponse }): ReactElement => {
  const text = useApplicationQuestionsCopy();
  const address = formatApplicationAddress(application);
  return (
    <div className="sm:col-span-2">
      <p className={LABEL_CLASS}>{text.ADDRESS}</p>
      <p className={`mt-1 text-sm ${address ? "font-medium text-slate-900" : "text-slate-400"}`}>
        {address ?? text.NOT_PROVIDED}
      </p>
    </div>
  );
};

/** Kinds of answer that run long and so take the whole row. */
const FULL_ROW_TYPES: readonly ApplicationAnswer["questionType"][] = ["LONG_TEXT", "URL"];

/** Only an http or https link is made clickable; anything else is shown as plain text. */
const isWebLink = (value: string): boolean => /^https?:\/\//i.test(value);

const AnswerValue = ({ item, notAnswered }: { item: ApplicationAnswer; notAnswered: string }): ReactElement => {
  const text = useApplicationQuestionsCopy();
  const { locale } = useLocale();
  if (!item.answer) return <span className="text-sm text-slate-400">{notAnswered}</span>;
  if (item.questionType === "SINGLE_CHOICE") {
    // The label as it read when the application was sent; the stored value is only a fallback.
    const chosen = (locale === "vi" ? item.answerLabelVi : item.answerLabelEn) ?? item.answerLabelVi ?? item.answer;
    return <p className="text-sm font-medium text-slate-900 [overflow-wrap:anywhere]">{chosen}</p>;
  }
  if (item.questionType === "URL" && isWebLink(item.answer)) {
    return (
      <a
        href={item.answer}
        target="_blank"
        rel="noopener noreferrer"
        title={text.OPEN_LINK}
        className="text-sm font-medium text-blue-600 [overflow-wrap:anywhere] hover:underline"
      >
        {item.answer}
      </a>
    );
  }
  return <p className="whitespace-pre-line text-sm font-medium text-slate-900 [overflow-wrap:anywhere]">{item.answer}</p>;
};

/** The screening answers, each under the question as it was asked; applications without any show nothing. */
export const ApplicationAnswers = ({ answers }: { answers: readonly ApplicationAnswer[] }): ReactElement | null => {
  const text = useApplicationQuestionsCopy();
  const { locale } = useLocale();
  if (answers.length === 0) return null;
  return (
    <>
      <div className="my-6 border-t border-slate-100" />
      <div>
        <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-900">
          <ClipboardIcon className="h-5 w-5 text-slate-500" />
          <span>{text.SCREENING_SECTION}</span>
        </h2>
        {/* Short answers sit two to a row like the organization fields above; long text and links take the full row. */}
        <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
          {answers.map((item) => (
            <div key={item.questionId} className={FULL_ROW_TYPES.includes(item.questionType) ? "sm:col-span-2" : undefined}>
              <dt className={LABEL_CLASS}>{locale === "vi" ? item.promptVi : item.promptEn}</dt>
              <dd className="mt-1">
                <AnswerValue item={item} notAnswered={text.NOT_ANSWERED} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </>
  );
};
