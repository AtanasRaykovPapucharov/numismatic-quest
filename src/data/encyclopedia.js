export const ARTICLES = [
  { id: 'money', g: 'foundations', plate: 'desk', coins: ['arrowhead-money', 'olbia-dolphin', 'lydia-lion'], refs: ['howgego', 'grierson75', 'hgc'] },
  { id: 'evolution', g: 'foundations', plate: 'mint', coins: ['lydia-lion', 'aes-grave-janus', 'gros-tournois', 'bg-euro-2026'], refs: ['herodotus', 'howgego', 'spufford'] },
  { id: 'greek', g: 'eras', plate: 'athens', coins: ['aegina-tortoise', 'athens-owl', 'corinth-pegasus', 'ephesus-bee', 'alexander-herakles'], refs: ['kraay', 'price', 'aristophanes'] },
  { id: 'roman', g: 'eras', plate: 'rome', coins: ['aes-grave-janus', 'ides-of-march', 'caesar-comet', 'constantine-vota'], refs: ['crawford', 'ric', 'ocre'] },
  { id: 'thracian', g: 'eras', plate: 'thrace', coins: ['arrowhead-money', 'derrones-oxcart', 'apollonia-anchor', 'mesembria-helmet', 'seuthes-rider'], refs: ['yurukovaThr', 'dimitrovPenchev', 'cn'] },
  { id: 'byzantine', g: 'eras', plate: 'constantinople', coins: ['anastasius-follis', 'justinian-christ', 'anonymous-follis', 'alexios-hyperpyron'], refs: ['grierson', 'hendy', 'doaks'] },
  { id: 'bulgarian', g: 'eras', plate: 'tarnovo', coins: ['asen-perpera', 'svetoslav-grosh', 'alexander-grosh', 'bg-10-stotinki-1881', 'bg-1-lev-1882', 'bg-5-leva-1885', 'bg-100-leva-1894'], refs: ['yurukovaPenchev', 'bnbCoins', 'btaLev', 'capitalLev'] },
  { id: 'levmetal', g: 'eras', plate: 'modern', coins: ['bg-1-lev-1882', 'bg-5-leva-1885', 'bg-100-leva-1894', 'bg-10-stotinki-1881'], refs: ['bnbCat1'] },
  { id: 'medieval', g: 'eras', plate: 'medieval', coins: ['charlemagne-denier', 'venice-grosso', 'florence-florin', 'venice-ducat', 'gros-tournois'], refs: ['spufford', 'mec', 'grierson75'] },
  { id: 'modern', g: 'eras', plate: 'modern', coins: ['pillar-dollar', 'mecidiye-kurus', 'double-eagle-1933', 'bg-euro-2026'], refs: ['bnbCoins', 'bnbEuro', 'smithsonian33'] },
  { id: 'minting', g: 'craft', plate: 'mint', coins: ['athens-owl', 'seuthes-rider', 'kaiyuan-tongbao', 'bg-1-lev-1882'], refs: ['grierson75', 'howgego', 'hartill'] },
  { id: 'metals', g: 'craft', plate: 'mint', coins: ['lydia-lion', 'alexios-hyperpyron', 'orhan-akce', 'bg-1-lev-2002'], refs: ['grierson75', 'pamuk', 'hendy'] },
  { id: 'identify', g: 'collecting', plate: 'desk', coins: ['constantine-vota', 'anonymous-follis', 'alexander-grosh'], refs: ['ocre', 'cn', 'grierson75'] },
  { id: 'grading', g: 'collecting', plate: 'desk', coins: ['bg-1-lev-1882', 'bg-10-stotinki-1881'], refs: ['bnbCoins', 'icom'] },
  { id: 'language', g: 'collecting', plate: 'museum', coins: ['corinth-pegasus', 'justinian-christ', 'umayyad-dinar'], refs: ['grierson75', 'howgego'] },
  { id: 'famous', g: 'collecting', plate: 'museum', coins: ['ides-of-march', 'asen-perpera', 'double-eagle-1933', 'athens-owl'], refs: ['eidmarReturn', 'pcgs33', 'asenReplica'] },
  { id: 'fakes', g: 'collecting', plate: 'desk', coins: ['ides-of-march', 'venice-grosso', 'bg-10-stotinki-1881'], refs: ['eidmarReturn', 'unesco70', 'icom', 'grierson75'] }
]
export const ARTICLE_BY_ID = Object.fromEntries(ARTICLES.map((a) => [a.id, a]))
export const ARTICLE_GROUPS = ['foundations', 'eras', 'craft', 'collecting']
