const GRAPHQL_ENDPOINT = 'https://rickandmortyapi.com/graphql';

const cache = new Map();

/**
 * Custom GraphQL query executor for Rick & Morty API
 */
export async function executeQuery(query, variables = {}) {
  const cacheKey = JSON.stringify({ query, variables });

  const response = await fetch(GRAPHQL_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    body: JSON.stringify({
      query: typeof query === 'string' ? query : query.loc?.source?.body || query,
      variables,
    }),
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const json = await response.json();

  if (json.errors && json.errors.length > 0) {
    throw new Error(json.errors[0].message || 'GraphQL Query Error');
  }

  return json.data;
}
