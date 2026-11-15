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
      { path: 'lab', name: 'lab', component: () => import('pages/LabPage.vue') }
    ]
  },
  { path: '/:catchAll(.*)*', redirect: '/' }
]
export default routes
