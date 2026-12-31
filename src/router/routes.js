const p = (path, page, title, extra = {}) => ({ path, component: page, meta: { title }, ...extra })
export default [{
  path: '/', component: () => import('@/layouts/MainLayout.vue'),
  children: [
    p('', () => import('@/pages/HomePage.vue'), 'nav.home'),
    p('book', () => import('@/pages/BookPage.vue'), 'nav.book'),
    p('book/:id', () => import('@/pages/ChapterPage.vue'), 'nav.book', { props: true }),
    p('catalogue', () => import('@/pages/CoinCataloguePage.vue'), 'nav.catalogue'),
    p('catalogue/:id', () => import('@/pages/CoinDetailsPage.vue'), 'nav.catalogue', { props: true }),
    p('encyclopedia', () => import('@/pages/EncyclopediaPage.vue'), 'nav.encyclopedia'),
    p('encyclopedia/:id', () => import('@/pages/ArticlePage.vue'), 'nav.encyclopedia', { props: true }),
    p('collection', () => import('@/pages/CollectionPage.vue'), 'nav.collection'),
    p('collection/:id', () => import('@/pages/CollectionItemPage.vue'), 'nav.collection', { props: true }),
    p('museum', () => import('@/pages/MuseumPage.vue'), 'nav.museum'),
    p('quiz', () => import('@/pages/QuizPage.vue'), 'nav.quiz'),
    p('hunts', () => import('@/pages/TreasureHuntPage.vue'), 'nav.hunts'),
    p('detective', () => import('@/pages/DetectivePage.vue'), 'nav.detective'),
    p('register', () => import('@/pages/RegisterPage.vue'), 'nav.register'),
    p('duel', () => import('@/pages/DuelPage.vue'), 'nav.duel'),
    p('mint', () => import('@/pages/MintPage.vue'), 'nav.mint'),
    p('daily', () => import('@/pages/DailyPage.vue'), 'nav.daily'),
    p('trainer', () => import('@/pages/TrainerPage.vue'), 'nav.trainer'),
    p('tools', () => import('@/pages/ToolsPage.vue'), 'nav.tools'),
    p('timeline', () => import('@/pages/TimelinePage.vue'), 'nav.timeline'),
    p('map', () => import('@/pages/MapPage.vue'), 'nav.map'),
    p('civilizations', () => import('@/pages/CivilizationsPage.vue'), 'nav.civs'),
    p('compare', () => import('@/pages/ComparePage.vue'), 'nav.compare'),
    p('dictionary', () => import('@/pages/DictionaryPage.vue'), 'nav.dictionary'),
    p('journal', () => import('@/pages/JournalPage.vue'), 'nav.journal'),
    p('achievements', () => import('@/pages/AchievementsPage.vue'), 'nav.achievements'),
    p('profile', () => import('@/pages/ProfilePage.vue'), 'nav.profile'),
    p(':rest(.*)*', () => import('@/pages/ErrorNotFound.vue'), 'nav.lost')
  ]
}]
