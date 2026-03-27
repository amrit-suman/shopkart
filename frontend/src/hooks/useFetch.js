// frontend/src/hooks/useFetch.js
import { useState, useEffect } from "react";
import axios from "axios";

export function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    setData(null); // clear stale data so old results don't linger
    setLoading(true);
    axios
      .get(url, { signal: controller.signal })
      .then((r) => setData(r.data))
      .catch((err) => {
        if (!axios.isCancel(err)) setError(err);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [url, tick]);

  const refetch = () => setTick((t) => t + 1);

  return { data, loading, error, refetch };
}
