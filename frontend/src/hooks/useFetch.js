// frontend/src/hooks/useFetch.js
import { useState, useEffect } from "react";
import axios from "axios";

// Module-level cache — survives re-mounts (back navigation) but not page refresh
const cache = {};

export function useFetch(url) {
  const [data, setData]       = useState(cache[url] ?? null);
  const [loading, setLoading] = useState(!cache[url]);
  const [error, setError]     = useState(null);
  const [tick, setTick]       = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    // If we already have cached data, don't show a loading spinner —
    // revalidate silently in the background
    if (!cache[url]) {
      setData(null);
      setLoading(true);
    }

    axios
      .get(url, { signal: controller.signal })
      .then((r) => {
        cache[url] = r.data;
        setData(r.data);
      })
      .catch((err) => {
        if (!axios.isCancel(err)) setError(err);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [url, tick]);

  const refetch = () => {
    delete cache[url]; // bust cache so next fetch shows fresh data
    setTick((t) => t + 1);
  };

  return { data, loading, error, refetch };
}
