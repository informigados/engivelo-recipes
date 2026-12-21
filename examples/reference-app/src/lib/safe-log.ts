type TaskOutcome = Readonly<{ status: number }>;

export function logTaskOutcome(outcome: TaskOutcome) {
  const status = Number.isInteger(outcome.status) && outcome.status >= 100 && outcome.status <= 599
    ? outcome.status
    : 500;
  // Keep the event vocabulary and fields under server control.
  console.log(JSON.stringify({
    time: new Date().toISOString(),
    level: status >= 500 ? 'error' : status >= 400 ? 'warn' : 'info',
    event: 'task.submit',
    status,
  }));
}
