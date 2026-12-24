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
    balayage: ['balaiage', 'baleiaj', 'балаяж', 'балеяж', 'șuvițe blonde', 'пряди', 'светлые пряди'],
    airtouch: ['air touch', 'эйр тач', 'аир тач', 'аэр тач', 'șuvițe blonde', 'светлые пряди'],
    nuanta: ['vopsit', 'vopsit păr', 'vopsire păr', 'culoare păr', 'брюнет', 'окрашивание волос', 'покраска волос'],
    radacini: ['fire albe', 'acoperire fire albe', 'корни', 'закрасить седину', 'покраска корней'],
    blond: ['blond', 'блонд'],
    corectare: ['corectare culoare', 'исправить цвет'],
    mediu: ['tuns', 'tunsoare femei', 'tunsori femei', 'tunsori damă', 'стрижка', 'парикмахер', 'женская стрижка', 'женские стрижки'],
    scurt: ['tunsoare femei', 'tunsori femei', 'tunsori damă', 'tunsoare scurtă', 'tunsori scurte', 'женская стрижка', 'женские стрижки'],
    lung: ['tunsoare femei', 'tunsori femei', 'tunsori damă', 'женская стрижка', 'женские стрижки'],
    barbati: ['tunsoare bărbați', 'tuns bărbat', 'мужские стрижки'],
    semi: ['manichiură', 'маникюр', 'unghii', 'ногти', 'маникюр с покрытием', 'маникюр с гель лаком', 'гель лак', 'маникюр шеллак'],
    clasic: ['маникюр без покрытия', 'manichiură fără acoperire'],
    pedicu: ['педикюр', 'pedichiură'],
    pedi: ['педикюр без покрытия', 'pedichiură fără acoperire'],
    gel: ['наращивание ногтей', 'alungire unghii'],
    pensat: ['брови', 'sprâncene', 'коррекция бровей'],
    gene: ['ламинирование ресниц', 'laminare gene'],
    laminare: ['ламинирование бровей', 'laminare sprâncene'],
    seara: ['make up', 'machiaj seară'],
    mireasa: ['machiaj nuntă', 'макияж невесты']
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
  function ammeSearch(query) {
    const tokens = terms(query)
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
