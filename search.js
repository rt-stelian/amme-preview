'use strict'

// Local catalog lookup. No network, storage, or dependence on the selected UI language.
const { ammeSearch, ammeSearchTerms } = (() => {
  const words = value => String(value ?? '').toLowerCase().normalize('NFD')
    .replace(/\p{M}/gu, '').match(/[a-zа-я0-9]+/g) || []
  const ignored = new Set(words(`
    AMME salon salonul studio Ciocana Chișinău Chisinau Kishinev Moldova
    preț prețul prețuri prețurile prețului tarif tariful tarife tarifele cost costul costă costuri
    cât câți câte ce care este e face durează durata timp lei MDL
    vreau aș dori caut găsesc unde programare programări programează mă online vă rog
    la pe cu un o în din de pentru și
    салон студия амме Чеканы Чеканах Кишинёв Кишинёве Молдова
    цена цене цены цен стоимость сколько стоит стоят ли длится длительность
    прайс лей леев хочу найти где записаться запись онлайн пожалуйста какая времени
    в на с для по и у
  `))
  const terms = value => words(value).filter(w => !ignored.has(w))
  const ammeSearchTerms = value => terms(value).join(' ')
  const compact = value => terms(value).join('')

  // Synonyms describe existing services. Keep alternatives when a query is ambiguous.
  const aliases = {
    consult: ['consultație gratuită', 'consultația gratuită', 'sfat colorist', 'консультация', 'бесплатная консультация'],
    test: ['test șuviță', 'test șuvițe', 'тест пряди', 'тест прядь'],
    balayage: ['balaiage', 'balaiaj', 'baleiaj', 'baleaj', 'балаяж', 'балеяж', 'șuvițe blonde', 'meșe', 'пряди', 'светлые пряди'],
    airtouch: ['air touch', 'эйр тач', 'аир тач', 'аэр тач', 'șuvițe blonde', 'meșe', 'светлые пряди'],
    nuanta: ['vopsit', 'vopsea păr', 'vopsit păr', 'vopsire păr', 'culoare păr', 'брюнет', 'окрашивание волос', 'покраска волос'],
    radacini: ['fire albe', 'acoperire fire albe', 'корни', 'закрасить седину', 'покраска корней'],
    blond: ['blond', 'блонд'],
    corectare: ['corectare culoare', 'исправить цвет'],
    mediu: ['tuns', 'tunsoare femei', 'tunsori femei', 'tunsori damă', 'стрижка', 'парикмахер', 'женская стрижка', 'женские стрижки'],
    scurt: ['tunsoare femei', 'tunsori femei', 'tunsori damă', 'tunsoare scurtă', 'tunsori scurte', 'женская стрижка', 'женские стрижки'],
    lung: ['tunsoare femei', 'tunsori femei', 'tunsori damă', 'женская стрижка', 'женские стрижки'],
    barbati: ['tunsoare bărbați', 'tuns bărbat', 'мужские стрижки'],
    aranjare: ['aranjat păr', 'uscat păr', 'uscare păr', 'coafat', 'ondulat', 'ondulare', 'îndreptat păr', 'îndreptare păr', 'укладка волос'],
    semi: ['manichiură', 'маникюр', 'unghii', 'ногти', 'маникюр с покрытием', 'маникюр с гель лаком', 'гель лак', 'маникюр шеллак'],
    clasic: ['маникюр без покрытия', 'manichiură fără acoperire'],
    pedicu: ['педикюр', 'pedichiură', 'călcâie', 'пятки'],
    pedi: ['педикюр без покрытия', 'pedichiură fără acoperire', 'călcâie', 'пятки'],
    gel: ['наращивание ногтей', 'alungire unghii', 'unghii false', 'unghii tehnice'],
    pensat: ['брови', 'sprâncene', 'коррекция бровей'],
    gene: ['ламинирование ресниц', 'laminare gene', 'vopsit gene', 'покраска ресниц'],
    micro: ['tatuaj sprâncene', 'microblading', 'татуаж бровей', 'перманентный макияж бровей'],
    laminare: ['ламинирование бровей', 'laminare sprâncene'],
    seara: ['make up', 'machiaj seară'],
    mireasa: ['machiaj nuntă', 'machiaj cununie', 'макияж невесты']
  }
  const index = catalog.map((service, i) => {
    const titles = [content.ro[60 + i][3], content.ru[60 + i][3]]
    const names = [service.title, service.exact, service.rus, service.query]
    const variants = aliases[service.id] || []
    const labels = terms([...titles, ...names].join(' '))
    const keywords = terms([service.keys, service.extra, ...variants].join(' '))
    return {
      service, labels, keywords,
      titles: titles.map(compact),
      variants: variants.map(compact),
      names: names.map(compact)
    }
  })
  // A mistyped word becomes the closest catalog word: one wrong letter from 5 letters, two from 8.
  const vocabulary = [...new Set(index.flatMap(item => [...item.labels, ...item.keywords]))].filter(w => w.length > 3)
  const distance = (a, b) => {
    let last = Array.from({length: b.length + 1}, (_, j) => j)
    for (let i = 1; i <= a.length; i++) {
      const row = [i]
      for (let j = 1; j <= b.length; j++) {
        row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      }
      last = row
    }
    return last[b.length]
  }
  const corrected = token => {
    if (token.length < 5 || vocabulary.some(w => w.startsWith(token))) return token
    let best = token, least = token.length < 8 ? 2 : 3
    for (const word of vocabulary) {
      if (word[0] !== token[0]) continue
      // The unfinished word counts too, so results stay on screen while typing.
      for (const target of new Set([word, word.slice(0, token.length)])) {
        const gap = distance(token, target)
        if (gap < least) [best, least] = [target, gap]
      }
    }
    return best
  }
  function ammeSearch(query) {
    const tokens = terms(query)
    for (const attempt of [tokens, tokens.map(corrected), [corrected(tokens.join(''))]]) {
      const hits = find(attempt)
      if (hits.length) return hits
    }
    return []
  }
  function find(tokens) {
    const key = tokens.join('')
    if (key.length < 2) return []
    const ranked = []
    for (const item of index) {
      let score = 0
      if (item.titles.includes(key)) score = 100
      else if (item.variants.includes(key)) score = 95
      else if (item.names.includes(key)) score = 90
      else if (tokens.every(t => item.labels.some(w => w.startsWith(t)))) score = 70
      else if (tokens.every(t => item.labels.some(w => w.startsWith(t)) ||
                                 item.keywords.some(w => w.startsWith(t)))) score = 50
      else if (tokens.length === 1 && key === item.service.group) score = 20
      if (score) ranked.push({service: item.service, score})
    }
    return ranked.sort((a, b) => b.score - a.score).map(hit => hit.service)
  }
  return {ammeSearch, ammeSearchTerms}
})()
