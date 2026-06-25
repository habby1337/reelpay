import {
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
  Outlet,
} from '@tanstack/react-router'
import { Layout } from '@/features/layout/Layout'
import { FilmsListPage } from '@/features/films/FilmsListPage'
import { FilmDetailPage } from '@/features/films/FilmDetailPage'

const rootRoute = createRootRoute({
  component: () => (
    <Layout>
      <Outlet />
    </Layout>
  ),
})

// Send "/" straight to the catalog.
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: () => {
    throw redirect({ to: '/films' })
  },
})

const filmsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/films',
  component: FilmsListPage,
})

const filmDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/films/$id',
  component: function FilmDetailRouteComponent() {
    const { id } = filmDetailRoute.useParams()
    return <FilmDetailPage id={id} />
  },
})

const routeTree = rootRoute.addChildren([indexRoute, filmsRoute, filmDetailRoute])

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
