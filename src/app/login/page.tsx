"use client";

import { useActionState } from "react";
import { logIn } from "@/app/actions";
import { ErrorText, Field, inputClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export default function LoginPage() {
  const [state, action] = useActionState(logIn, undefined);

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">
      <div className="mb-8 text-center">
        <div className="mb-2 text-5xl">📞</div>
        <h1 className="text-3xl font-bold">Follow-ups</h1>
        <p className="text-slate-500">Know who to call next.</p>
      </div>
      <form action={action} className="space-y-4" key={state?.error}>
        <Field label="Email">
          <input name="email" type="email" required autoComplete="email" defaultValue={state?.values?.email} className={inputClass} />
        </Field>
        <Field label="Password">
          <input name="password" type="password" required autoComplete="current-password" className={inputClass} />
        </Field>
        <ErrorText text={state?.error} />
        <SubmitButton>Log in</SubmitButton>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">Forgot your password? Ask your manager.</p>
    </main>
  );
}
