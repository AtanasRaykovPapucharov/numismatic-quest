import ui from './ui.js'
import coins from './coins.js'
import story from './story.js'
import articles from './encyclopedia.js'
import quizzes from './quizzes.js'
import hunts from './hunts.js'
import achievements from './achievements.js'
import terms from './dictionary.js'
import explore from './explore.js'

// `ui` goes through vue-i18n's t(); the content trees are read raw through useText().tx()
export default { ...ui, coins, story, articles, quizzes, hunts, achievements, terms, explore }
