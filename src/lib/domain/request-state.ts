/**
 * State machine of a request to a designer.
 *
 *   PENDING ──accept──► ACCEPTED ──complete──► COMPLETED
 *      │ decline            │ cancel
 *      ▼                    ▼
 *   DECLINED            CANCELLED ◄──cancel── PENDING
 *
 * Only the designer accepts, declines and completes; only the client cancels.
 */
export type RequestStatus = "PENDING" | "ACCEPTED" | "DECLINED" | "CANCELLED" | "COMPLETED";
export type RequestAction = "accept" | "decline" | "cancel" | "complete";
export type RequestActor = "CLIENT" | "DESIGNER";

type Transition = { from: RequestStatus[]; to: RequestStatus; by: RequestActor };

const TRANSITIONS: Record<RequestAction, Transition> = {
  accept: { from: ["PENDING"], to: "ACCEPTED", by: "DESIGNER" },
  decline: { from: ["PENDING"], to: "DECLINED", by: "DESIGNER" },
  complete: { from: ["ACCEPTED"], to: "COMPLETED", by: "DESIGNER" },
  cancel: { from: ["PENDING", "ACCEPTED"], to: "CANCELLED", by: "CLIENT" },
};

export class InvalidTransitionError extends Error {
  constructor(status: RequestStatus, action: RequestAction, actor: RequestActor) {
    super(`Cannot ${action} a ${status} request as ${actor}`);
  }
}

/** Status after [action], or throws when the action is not allowed. */
export function nextStatus(
  status: RequestStatus,
  action: RequestAction,
  actor: RequestActor,
): RequestStatus {
  const t = TRANSITIONS[action];
  if (t.by !== actor || !t.from.includes(status)) {
    throw new InvalidTransitionError(status, action, actor);
  }
  return t.to;
}

/** Actions the given side can take on a request in this status, for showing buttons. */
export function availableActions(status: RequestStatus, actor: RequestActor): RequestAction[] {
  return (Object.keys(TRANSITIONS) as RequestAction[]).filter((a) => {
    const t = TRANSITIONS[a];
    return t.by === actor && t.from.includes(status);
  });
}

export function isOpen(status: RequestStatus): boolean {
  return status === "PENDING" || status === "ACCEPTED";
}

export const REQUEST_STATUS_LABEL: Record<RequestStatus, string> = {
  PENDING: "Отримала запит. Очікуйте на відповідь!",
  ACCEPTED: "У роботі",
  DECLINED: "Відхилено",
  CANCELLED: "Скасовано",
  COMPLETED: "Завершено",
};
