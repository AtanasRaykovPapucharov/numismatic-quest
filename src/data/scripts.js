/** Script of the legends on each catalogue type, for the identification helper. */
const S = {
  none: ['lydia-lion', 'aegina-tortoise', 'arrowhead-money', 'aes-grave-janus'],
  greek: ['athens-owl', 'corinth-pegasus', 'ephesus-bee', 'alexander-herakles', 'olbia-dolphin', 'derrones-oxcart', 'apollonia-anchor', 'mesembria-helmet', 'seuthes-rider', 'anonymous-follis', 'alexios-hyperpyron'],
  latin: ['ides-of-march', 'caesar-comet', 'constantine-vota', 'anastasius-follis', 'justinian-christ', 'charlemagne-denier', 'venice-grosso', 'gros-tournois', 'florence-florin', 'venice-ducat', 'bg-euro-2026', 'pillar-dollar', 'double-eagle-1933'],
  cyrillic: ['asen-perpera', 'svetoslav-grosh', 'alexander-grosh', 'bg-10-stotinki-1881', 'bg-1-lev-1882', 'bg-5-leva-1885', 'bg-100-leva-1894', 'bg-1-lev-2002', 'bg-euro-2026'],
  arabic: ['orhan-akce', 'mehmed-sultani', 'mecidiye-kurus', 'umayyad-dinar'],
  chinese: ['kaiyuan-tongbao']
}
export const SCRIPTS = Object.keys(S)
export const hasScript = (id, s) => S[s].includes(id)
