import { ApolloClient, InMemoryCache } from '@apollo/client';

export const apolloClient = new ApolloClient({
  uri: 'https://rickandmortyapi.com/graphql',
  cache: new InMemoryCache({
    typePolicies: {
      Query: {
        fields: {
          characters: {
            // Key args to ensure proper caching by page & filter
            keyArgs: ['filter'],
            merge(existing, incoming) {
              return incoming;
            },
          },
        },
      },
    },
  }),
});
