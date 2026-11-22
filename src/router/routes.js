const routes = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      { path: '', name: 'cover', component: () => import('pages/CoverPage.vue') },
      { path: 'atlas', name: 'atlas', component: () => import('pages/AtlasPage.vue') },
      { path: 'world/:worldId', name: 'world', component: () => import('pages/WorldPage.vue'), props: true },
      { path: 'world/:worldId/boss', name: 'boss', component: () => import('pages/BossPage.vue'), props: true },
      { path: 'arcade', name: 'arcade', component: () => import('pages/ArcadePage.vue') },
      { path: 'map', name: 'map', component: () => import('pages/MapPage.vue') },
      { path: 'films', name: 'films', component: () => import('pages/FilmsPage.vue') },
      { path: 'nobel', name: 'nobel', component: () => import('pages/NobelPage.vue') },
      { path: 'scientists', name: 'scientists', component: () => import('pages/ScientistsPage.vue') },
      { path: 'album', name: 'album', component: () => import('pages/AlbumPage.vue') },
      { path: 'world/:worldId/:chapterId', name: 'chapter', component: () => import('pages/ChapterPage.vue'), props: true },
      { path: 'path', name: 'path', component: () => import('pages/PathPage.vue') },
      { path: 'profile', name: 'profile', component: () => import('pages/ProfilePage.vue') },
      { path: 'shop', name: 'shop', component: () => import('pages/ShopPage.vue') },
      { path: 'units', name: 'units', component: () => import('pages/UnitsPage.vue') },
      { path: 'formulas', name: 'formulas', component: () => import('pages/FormulasPage.vue') },
      { path: 'lab', name: 'lab', component: () => import('pages/LabPage.vue') },
      { path: 'sensors', name: 'sensors', component: () => import('pages/SensorsPage.vue') },
      { path: 'experiments', name: 'experiments', component: () => import('pages/ExperimentsPage.vue') },
      { path: 'finale', name: 'finale', component: () => import('pages/FinalePage.vue') },
      { path: 'teachers', name: 'teachers', component: () => import('pages/TeachersPage.vue') },
      { path: 'report', name: 'report', component: () => import('pages/ReportPage.vue') },
      { path: 'c/:chapterId', name: 'friend', component: () => import('pages/FriendChallengePage.vue') },
      { path: 'quick', name: 'quick', component: () => import('pages/QuickPage.vue') },
      { path: 'series', name: 'series', component: () => import('pages/SeriesPage.vue') },
      { path: 'notebook', name: 'notebook', component: () => import('pages/NotebookPage.vue') },
      { path: 'import', name: 'import', component: () => import('pages/ImportPage.vue') }
    ]
  },
  { path: '/:catchAll(.*)*', redirect: '/' }
]
export default routes
