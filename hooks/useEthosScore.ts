import { useEffect, useState } from 'react';

export function useEthosScore(address: string) {
  const [score, setScore] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!address) return;

    async function fetchScore() {
      try {
        setLoading(true);
        const res = await fetch(
          `https://api.ethos.network/api/v2/score/address?address=${address}`
        );
        const data = await res.json();
        setScore(data.score ?? null);
      } catch (err) {
        console.error('Ethos fetch error:', err);
        setScore(null);
      } finally {
        setLoading(false);
      }
    }

    fetchScore();
  }, [address]);

  return { score, loading };
}
