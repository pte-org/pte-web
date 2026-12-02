import type { ReactElement } from "react";
import Link from "next/link";
import { CheckCircleIcon } from "@pte/ui";
import { AUTH_ROUTES, type RegistrationText } from "../constants";

/** Shown once the application has been sent: what happens next, and a way back to sign in. */
export const RegistrationSubmitted = ({ text }: { text: RegistrationText }): ReactElement => (
  <section className="mx-auto flex max-w-3xl justify-center px-5 py-14 sm:py-20 lg:px-8">
    <div className="w-full rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-card sm:p-12">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-50 text-emerald-700">
        <CheckCircleIcon className="h-7 w-7" />
      </span>
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
        {text.applicationReceived}
      </p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">{text.reviewTitle}</h1>
      <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-slate-600">{text.reviewDescription}</p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          href={AUTH_ROUTES.login}
          className="inline-flex h-10 items-center justify-center rounded-md bg-action px-4 text-sm font-medium text-white hover:bg-action-hover"
        >
          {text.signIn}
        </Link>
      </div>
    </div>
  </section>
);
