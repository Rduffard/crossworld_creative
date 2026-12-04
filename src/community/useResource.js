import { useCallback, useEffect, useState } from "react";

export function useResource(key, load) {
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState(null);
  const refresh = useCallback(() => setRevision((value) => value + 1), []);
  useEffect(() => {
    if (key == null) return undefined;
    const controller = new AbortController();
    load(controller.signal).then(
      (data) => { if (!controller.signal.aborted) setResult({ key, revision, data }); },
      (error) => { if (!controller.signal.aborted) setResult({ key, revision, error }); },
    );
    return () => controller.abort();
  }, [key, load, revision]);
  const current = result?.key === key ? result : null;
  return {
    data: current?.data,
    error: current?.error,
    loading: key != null && (!current || current.revision !== revision),
    refresh,
  };
}
