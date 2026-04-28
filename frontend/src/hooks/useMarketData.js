import { useState, useEffect, useCallback } from "react";
import axios from "axios";

const BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

export function useMarketData(mode) {
  const [indices, setIndices] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [idxRes, histRes] = await Promise.all([
        axios.get(`${BASE}/api/indices`, { params: { mode } }),
        axios.get(`${BASE}/api/history`, { params: { mode } }),
      ]);
      setIndices(idxRes.data);
      setHistory(histRes.data);
      setError(null);
    } catch {
      setError("שגיאה בטעינת הנתונים. ודא שהשרת פועל.");
    } finally {
      setLoading(false);
    }
  }, [mode]);

  useEffect(() => {
    fetchAll();
    const id = setInterval(fetchAll, 60_000);
    return () => clearInterval(id);
  }, [fetchAll]);

  return { indices, history, loading, error, refresh: fetchAll };
}
