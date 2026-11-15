const routes = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      { path: '', name: 'cover', component: () => import('pages/CoverPage.vue') },
      { path: 'atlas', name: 'atlas', component: () => import('pages/AtlasPage.vue') },
      { path: 'world/:worldId', name: 'world', component: () => import('pages/WorldPage.vue'), props: true },
      { path: 'world/:worldId/:chapterId', name: 'chapter', component: () => import('pages/ChapterPage.vue'), props: true },
      { path: 'path', name: 'path', component: () => import('pages/PathPage.vue') },
      { path: 'profile', name: 'profile', component: () => import('pages/ProfilePage.vue') },
      { path: 'shop', name: 'shop', component: () => import('pages/ShopPage.vue') },
      { path: 'formulas', name: 'formulas', component: () => import('pages/FormulasPage.vue') },
      { path: 'lab', name: 'lab', component: () => import('pages/LabPage.vue') }
    ]
  },
  { path: '/:catchAll(.*)*', redirect: '/' }
]
export default routes
