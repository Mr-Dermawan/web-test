import { useState, useEffect, useCallback, useRef } from 'react';
import { executeQuery } from '../services/graphqlClient';

export function useQuery(query, options = {}) {
  const { variables, skip = false } = options;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(!skip);
  const [error, setError] = useState(null);

  const variablesJson = JSON.stringify(variables);
  const queryStr = typeof query === 'string' ? query : query?.loc?.source?.body;

  const fetchData = useCallback(async () => {
    if (skip) return;

    setLoading(true);
    setError(null);

    try {
      const result = await executeQuery(queryStr, variables);
      setData(result);
    } catch (err) {
      console.error('GraphQL Query error:', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [queryStr, variablesJson, skip]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { loading, error, data, refetch: fetchData };
}
