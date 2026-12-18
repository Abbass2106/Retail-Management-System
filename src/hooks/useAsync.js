import { useCallback, useEffect, useState } from "react";
import { apiError } from "../api/client";

/** Runs an API call on mount / when deps change. Keeps old data visible while reloading. */
export function useAsync(fn, deps = []) {
  const [s, set] = useState({ data: null, loading: true, error: "" });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(() => {
    set((x) => ({ ...x, loading: true, error: "" }));
    return fn().then((data) => set({ data, loading: false, error: "" })).catch((e) => set((x) => ({ ...x, loading: false, error: apiError(e) })));
  }, deps);
  useEffect(() => { run(); }, [run]);
  return { ...s, reload: run };
}
