'use strict'

// Run with node qa/search.cjs work, or pass a content directory and a separate search script.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const root = path.resolve(process.argv[2] || path.join(__dirname, '..'))
const script = process.argv[3] || path.join(root, 'search.js')
const read = file => fs.readFileSync(file, 'utf8')
const scope = vm.createContext(Object.create(null))
for (const filename of [path.join(root, 'content.js'), script]) {
  vm.runInContext(read(filename), scope, {filename, timeout: 2000})
}
const {catalog, content, ammeSearch, ammeSearchTerms} =
  vm.runInContext('({catalog, content, ammeSearch, ammeSearchTerms})', scope)
const queries = {
  ro: title => [title, title+' preț', title+' Ciocana', title+' prețuri', title+' Chișinău'],
  ru: title => [title, title+' цена', title+' Чеканы', title+' цены', title+' Кишинёв']
}
const question = (lang, title) => lang === 'ro' ? 'Cât costă '+title+' în Ciocana?' : 'Сколько стоит '+title+' на Чеканах?'
assert.equal(catalog.length, 42)
const checks = Array(5).fill(0)
for (const lang of ['ro', 'ru']) {
  catalog.forEach((item, index) => {
    const title = content[lang][60 + index][3]
    assert.equal(ammeSearch(question(lang,title))[0], item, question(lang,title))
    queries[lang](title).forEach((query, test) => {
      const found = ammeSearch(query)
      assert.equal(found[0], item, query + ' → ' + found.map(hit => hit.id).join(', '))
      assert.equal(new Set(found).size, found.length, query)
      assert.ok(found.every(hit => catalog.includes(hit)), query)
      checks[test]++
    })
  })
}
assert.deepEqual(checks, [84,84,84,84,84])
console.log('Căutări în catalog RO/RU, primul rezultat corect: 420/420', checks)
console.log('Întrebări complete cu denumire și locație: 84/84')

const natural = [
  ['cât costă balayage', 'balayage'], ['BALAIAGE preturi chisinau', 'balayage'],
  ['șuvițe blonde', 'balayage'], ['Şuviţe blonde preţ', 'balayage'],
  ['air touch pret', 'airtouch'], ['Air-Touch, Chişinău', 'airtouch'],
  ['cât costă consultația gratuită', 'consult'], ['test șuvițe', 'test'],
  ['tuns păr mediu', 'mediu'], ['tunsori femei păr lung', 'lung'],
  ['tunsoare scurtă', 'scurt'], ['tunsori scurte', 'scurt'], ['tunsori damă', 'mediu'],
  ['наращивание ногтей', 'gel'], ['alungire unghii', 'gel'], ['culoare păr', 'nuanta'],
  ['vopsit păr', 'nuanta'], ['fire albe', 'radacini'], ['vopsire rădăcini', 'radacini'],
  ['tratament păr', 'lebel'], ['machiaj mireasa', 'mireasa'],
  ['ojă', 'semi'], ['Programează-mă la manichiură', 'semi'], ['laminare gene', 'gene'],
  ['маникюр цена', 'semi'], ['женская стрижка', 'mediu'], ['женская стрижка на короткие волосы', 'scurt'],
  ['сколько стоит стрижка в Кишиневе', 'mediu'], ['балаяж цена', 'balayage'],
  ['эйртач Чеканы', 'airtouch'], ['АИР ТАЧ', 'airtouch'], ['гель-лак', 'semi'],
  ['маникюр с покрытием', 'semi'], ['маникюр без покрытия', 'clasic'],
  ['педикюр цена', 'pedicu'], ['брови', 'pensat'], ['покраска корней', 'radacini'],
  ['ламинирование ресниц', 'gene'], ['окрашивание волос', 'nuanta'], ['макияж невесты', 'mireasa'],
  ['meșe', 'balayage'], ['vopsit gene', 'gene'], ['tatuaj sprâncene', 'micro'], ['unghii false', 'gel'], ['călcâie', 'pedicu'],
  ['дизайн ногтей', 'french'], ['aranjat păr', 'aranjare']
]
for (const [q, want] of natural) assert.equal(ammeSearch(q)[0]?.id, want, q)
const mistyped = [
  ['balaiaj', 'balayage'], ['balayaj', 'balayage'], ['airtoch', 'airtouch'], ['air toch', 'airtouch'], ['manicura', 'semi'],
  ['pedicura', 'pedicu'], ['sprincene', 'pensat'], ['laminare sprincene', 'laminare'], ['sellac', 'semi'], ['machaj mireasa', 'mireasa'],
  ['болаяж', 'balayage'], ['манекюр', 'semi'], ['пидикюр', 'pedicu'], ['стришка', 'mediu'], ['окрашывание волос', 'nuanta']
]
for (const [q, want] of mistyped) assert.equal(ammeSearch(q)[0]?.id, want, q)
console.log('Greșeli de scriere:', mistyped.length)
const empty = ['', ' ', '???', 'preț', 'PREŢURI', 'Chișinău', 'Ciocana', 'în Ciocana', 'AMME',
  'preț Chișinău', 'Чеканы', 'цена', 'Кишинев', 'сколько стоит?', 'на Чеканах', 'tarife MDL']
for (const q of empty) {
  assert.equal(ammeSearchTerms(q), '', q)
  assert.equal(ammeSearch(q).length, 0, q)
}
const unknown = ['zzzz', 'manichiură zzzzz', 'balayage uuuu', 'несуществующая услуга', 'masaj', 'массаж', 'pizza', 'extensii gene',
  'solar', 'epilare picioare', 'unghie ruptă', 'nanoplastie']
for (const q of unknown) {
  assert.equal(ammeSearch(q).length, 0, q)
}
console.log('Expresii și sinonime:', natural.length, '· Controale negative:', empty.length + unknown.length)

// Check the phone-only items using the studio's filter, without loading the browser UI.
const studio = read(path.join(root, 'studio.js'))
const app = read(path.join(root, 'app.js'))
const fold = app.match(/\bfold=([^\n]+)/)?.[1]
const block = studio.slice(studio.indexOf('const extraItems='), studio.indexOf('function pricesExtra('))
assert.ok(fold && block.includes('function extras('))
let phones = 0
const spoken = {
  ro: [['unghie ruptă', 'Repararea unei unghii'], ['epilat mustață', 'Epilare deasupra buzei'], ['tuns copii', 'Tunsori pentru copii']],
  ru: [['сломанный ноготь', 'Ремонт одного ногтя'], ['стрижка ребёнка', 'Детские стрижки']]
}
const answered = ['nanoplastie', 'нанопластика', 'nashi argan']
for (const lang of ['ro','ru']) {
  const {extraItems, extras, searchAnswer} = vm.runInNewContext(
    'const fold='+fold+'\n'+block+'\n;({extraItems,extras,searchAnswer})',
    {T: (ro,ru)=>lang==='ro'?ro:ru, row: (_,name)=>name, tag: ()=>'', para: text=>text, tel:'tel:'}, {timeout:1000}
  )
  for (const [q, want] of spoken[lang]) assert.ok(extras(-1, ammeSearchTerms(q)).includes(want), q)
  for (const q of answered) assert.ok(searchAnswer(ammeSearchTerms(q)), q)
  assert.equal(searchAnswer('balayage'), '')
  for (const [,title] of extraItems()) {
    for (const q of [...queries[lang](title), question(lang,title)]) {
      const t = ammeSearchTerms(q)
      assert.ok(t && extras(-1,t).includes(title), q)
      phones++
    }
  }
}
assert.equal(phones, 84)
console.log('Servicii cu programare telefonică găsite în lista suplimentară: 84/84')
