import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import API, { errorText } from '../services/api';
// Loads saved data on mount (404 = nothing saved yet); run() calls the POST endpoint.
export default function useAI(path, key) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    API.get(path).then((r) => setData(r.data[key])).catch((e) => e.response?.status !== 404 && toast.error(errorText(e))).finally(() => setLoading(false));
  }, [path, key]);
  const run = useCallback(async () => {
    setBusy(true);
    try { const { data: r } = await API.post(path); setData(r[key]); toast.success(r.message); }
    catch (e) { toast.error(errorText(e)); }
    setBusy(false);
  }, [path, key]);
  return { data, loading, busy, run };
}
