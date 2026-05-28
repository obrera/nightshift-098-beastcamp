import { createBrowserRouter } from 'react-router'

import { BeastCampFeature } from '@/beastcamp/feature/beastcamp-feature'

export const appRouter = createBrowserRouter(
  [
    {
      element: <BeastCampFeature />,
      path: '*',
    },
  ],
  {
    // Set the base URL for router links and redirects, removing trailing slashes if present, independent of the base
    basename: import.meta.env.BASE_URL === '/' ? '/' : import.meta.env.BASE_URL.replace(/\/$/, ''),
  },
)
