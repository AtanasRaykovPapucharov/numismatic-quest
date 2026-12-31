// Edge ("third side"). kind: irregular | plain | reeded | segmented | lettered | ornament. Missing = not given in our sources.
const irregular = ['lydia-lion', 'aegina-tortoise', 'athens-owl', 'corinth-pegasus', 'ephesus-bee', 'alexander-herakles', 'aes-grave-janus', 'ides-of-march', 'caesar-comet', 'constantine-vota', 'derrones-oxcart', 'apollonia-anchor', 'seuthes-rider', 'anastasius-follis', 'justinian-christ', 'anonymous-follis', 'alexios-hyperpyron', 'asen-perpera', 'alexander-grosh', 'charlemagne-denier', 'venice-grosso', 'gros-tournois', 'florence-florin', 'orhan-akce', 'mehmed-sultani', 'umayyad-dinar', 'olbia-dolphin', 'arrowhead-money', 'mesembria-helmet', 'svetoslav-grosh', 'venice-ducat']
export const EDGES = {
  ...Object.fromEntries(irregular.map((i) => [i, { kind: 'irregular' }])),
  'kaiyuan-tongbao': { kind: 'plain' }, 'bg-10-stotinki-1881': { kind: 'plain' },
  'bg-1-lev-1882': { kind: 'lettered', text: 'БОЖЕ ПАЗИ БЪЛГАРИЯ' }, 'bg-100-leva-1894': { kind: 'lettered', text: 'БОЖЕ ПАЗИ БЪЛГАРИЯ' },
  'bg-5-leva-1885': { kind: 'lettered', text: 'БОЖЕ ПАЗИ БЪЛГАРИЯ' }, 'mecidiye-kurus': { kind: 'reeded' },
  'bg-1-lev-2002': { kind: 'segmented' }, 'bg-euro-2026': { kind: 'segmented' }, 'pillar-dollar': { kind: 'ornament' }, 'double-eagle-1933': { kind: 'lettered', text: 'E ★ PLURIBUS ★ UNUM' }
}
