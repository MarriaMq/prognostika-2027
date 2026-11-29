// Проверка текстов: node v5/texts/check.mjs
// Для каждого вида прогноза, языка и пола: 22 файла, верный номер аркана, точный список рубрик, закрытые ** (жирный).
// Пустая рубрика не ошибка (текст ещё не вписан), но она посчитана в итоге.
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = dirname(fileURLToPath(import.meta.url));
const KINDS = {
  'year/general': { ru: ['Главные тенденции года', 'Карьера и бизнес', 'Финансы', 'Риски и сложности'],
                    uk: ['Головні тенденції року', 'Кар’єра та бізнес', 'Фінанси', 'Ризики та труднощі'] },
  'year/personal': { ru: ['Главные тенденции года', 'Любовь и отношения (брак)', 'Семья', 'Эмоциональное состояние', 'Риски и сложности'],
                     uk: ['Головні тенденції року', 'Кохання та стосунки (шлюб)', 'Сім’я', 'Емоційний стан', 'Ризики та труднощі'] },
  'month': { ru: ['Энергия месяца', 'Карьера и финансы', 'Отношения', 'Негативный сценарий месяца', 'Здоровье', 'Компенсаторика — что делать в этом месяце'],
             uk: ['Енергія місяця', 'Кар’єра та фінанси', 'Стосунки', 'Негативний сценарій місяця', 'Здоров’я', 'Компенсаторика — що робити цього місяця'] },
};
let bad = 0;
for (const [kind, SECT] of Object.entries(KINDS)) for (const lang of ['ru', 'uk']) for (const g of ['female', 'male']) {
  let ok = 0, empty = 0, total = 0, bold = 0;
  for (let a = 1; a <= 22; a++) {
    const f = join(root, kind, lang, g, String(a).padStart(2, '0') + '.md');
    if (!existsSync(f)) { console.log('НЕТ ФАЙЛА', f); bad++; continue; }
    const t = readFileSync(f, 'utf8');
    const heads = [...t.matchAll(/^## (.+)$/gm)].map(m => m[1].trim());
    const errs = [];
    if (!new RegExp(`^# ${a} аркан`).test(t)) errs.push('заголовок не совпадает с номером файла');
    if (heads.join('|') !== SECT[lang].join('|')) errs.push('рубрики: ' + heads.join(', '));
    const stars = (t.match(/\*\*/g) || []).length;
    if (stars % 2) errs.push('незакрытые ** (жирный)');
    bold += stars / 2;
    const parts = t.split(/^## .+$/m).slice(1);
    total += parts.length; empty += parts.filter(s => !s.trim()).length;
    if (errs.length) { console.log(f, '\n  ' + errs.join('\n  ')); bad++; } else ok++;
  }
  console.log(`${kind.padEnd(13)} ${lang}/${g.padEnd(6)} файлов в порядке: ${ok}/22, пустых рубрик: ${empty}/${total}, жирных выделений: ${bold}`);
}
console.log(bad ? `Ошибок: ${bad}` : 'Ошибок нет');
process.exit(bad ? 1 : 0);
