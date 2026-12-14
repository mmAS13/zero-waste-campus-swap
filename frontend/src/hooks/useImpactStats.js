import { useEffect, useState } from 'react';
import api, { errMsg } from '../api/client';

// Loads the campus-wide impact numbers and refreshes them periodically ("live" meter)
export default function useImpactStats(intervalMs = 30000) {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const { data } = await api.get('/stats/impact');
        if (active) {
          setStats(data);
          setError('');
        }
      } catch (err) {
        if (active) setError(errMsg(err));
      }
    };

    load();
    const id = setInterval(load, intervalMs);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [intervalMs]);

  return { stats, error };
}
