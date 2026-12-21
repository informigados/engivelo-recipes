'use client';

import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';

type Result =
  | { state: 'idle' | 'pending' }
  | { state: 'success' | 'field-error' | 'service-error'; message: string };

export function TaskForm({ endpoint }: { endpoint: string }) {
  const [title, setTitle] = useState('');
  const [result, setResult] = useState<Result>({ state: 'idle' });
  const input = useRef<HTMLInputElement>(null);
  const busy = useRef(false);
  const pending = result.state === 'pending';
  const invalid = result.state === 'field-error';
  const error = result.state === 'field-error' || result.state === 'service-error' ? result.message : '';

  useEffect(() => {
    if (invalid) input.current?.focus();
  }, [invalid]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    busy.current = true;
    setResult({ state: 'pending' });
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title }),
        signal: AbortSignal.timeout(10_000),
      });
      if (response.status === 422) {
        setResult({ state: 'field-error', message: 'Enter a title of 1–120 characters on a single line.' });
        return;
      }
      if (!response.ok) {
        setResult({
          state: 'service-error',
          message: response.status === 401 ? 'Your session expired. Sign in again from Projects.' : 'The task could not be saved. Try again.',
        });
        return;
      }
      const task = await response.json() as { title: string };
      setResult({ state: 'success', message: `Task created: ${task.title}` });
      setTitle('');
    } catch {
      setResult({ state: 'service-error', message: 'The task could not be saved. Try again.' });
    } finally {
      busy.current = false;
    }
  }

  return (
    <form className="action-form" method="post" onSubmit={submit} aria-label="Create a task">
      <div>
        <label htmlFor="task-title">Task title</label>
        <input
          id="task-title"
          ref={input}
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            if (invalid) setResult({ state: 'idle' });
          }}
          readOnly={pending}
          aria-required="true"
          aria-invalid={invalid}
          aria-describedby={invalid ? 'task-hint task-error' : 'task-hint'}
        />
        <p className="hint" id="task-hint">Up to 120 characters.</p>
        <p className="feedback" id="task-error" role="alert">{error}</p>
      </div>
      <button type="submit" aria-disabled={pending}>{pending ? 'Saving…' : 'Create task'}</button>
      <p className="feedback" role="status" data-state={result.state}>
        {pending ? 'Saving task…' : result.state === 'success' ? result.message : ''}
      </p>
    </form>
  );
}
