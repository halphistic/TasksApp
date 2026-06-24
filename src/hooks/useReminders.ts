import { useEffect, useCallback, useRef } from "react";
import type { Memo } from "../types/memo";

const CHECK_INTERVAL = 15000;

export function useReminders(
  memos: Memo[],
  markReminderDone: (id: string) => void
) {
  const notifiedRef = useRef<Set<string>>(new Set());

  const check = useCallback(() => {
    if (!("Notification" in window) || Notification.permission !== "granted") return;

    const now = Date.now();
    for (const memo of memos) {
      if (
        memo.reminder &&
        !memo.reminderDone &&
        now >= memo.reminder &&
        !notifiedRef.current.has(memo.id)
      ) {
        notifiedRef.current.add(memo.id);
        markReminderDone(memo.id);

        new Notification("さっとメモ - リマインダー", {
          body: memo.text,
          icon: "/favicon.svg",
        });
      }
    }
  }, [memos, markReminderDone]);

  useEffect(() => {
    check();
    const timer = setInterval(check, CHECK_INTERVAL);
    return () => clearInterval(timer);
  }, [check]);
}
