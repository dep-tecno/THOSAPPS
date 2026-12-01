const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { webcrypto } = require('node:crypto');

const root = { addEventListener() {}, querySelector() { return {}; } };
const context = vm.createContext({ document: { getElementById() { return root; } }, crypto: webcrypto, TextEncoder, console });
for (const name of ['fitxa-dades.js', 'fitxa-historia.js', 'fitxa-cataleg-eso.js',
  'fitxa-cataleg-batx.js', 'fitxa-cataleg-batx-171.js', 'fitxa-orientacions-eso.js', 'fitxa-projecte.js']) {
  vm.runInContext(fs.readFileSync(`THOSRedTAPE/${name}`, 'utf8'), context);
}
const source = fs.readFileSync('THOSRedTAPE/fitxa-assistent.js', 'utf8').replace(/\bdraw\(\);\s*$/, '');
vm.runInContext(source, context);

function run(code) { return vm.runInContext(code, context); }
const coverage = run(`Object.fromEntries(Object.entries(orientacionsESO).map(([name,value])=>
  [name,Object.fromEntries(Object.entries(value.courses).map(([year,items])=>[year,{
    count:items.length,essential:items.filter(x=>x.essential).length,
    sections:new Set(items.map(x=>x.section)).size,
    invalid:items.filter(x=>!['curada','textual','aproximada','sense-coincidencia'].includes(x.matchStatus)
      ||x.matchStatus==='sense-coincidencia'&&x.saberIds.length).length
  }]))]))`);
assert.equal(Object.keys(coverage).length, 12);
assert.equal(coverage['Tecnologia i Digitalització']['1'].sections, 10);
assert.equal(coverage['Ciències Socials: Geografia i Història']['1'].sections, 27);
assert.equal(coverage['Matemàtiques']['1'].sections, 20);
for (const courses of Object.values(coverage)) for (const row of Object.values(courses)) assert.equal(row.invalid, 0);
run("s.stage='ESO';s.year='1r';s.hours=2;changeSubject('Tecnologia i Digitalització');s.subject=techName");
assert.equal(run('profiles.filter(p=>p[3]===\'1\').length'), 53);
assert.equal(run('profiles.filter(p=>p[3]===\'2\').length'), 57);
assert.equal(run('profiles.filter(p=>p[3]===\'3\').length'), 45);
assert.equal(run('profiles.filter(p=>p[3]===\'1\'&&p[5]).length'), 27);
assert.match(run('topics()'), /data-topic-group/);
run('selectedTopics.add(4);selectedTopics.add(5);selectedTopics.add(12);proposeSituations()');
assert.equal(run('s.sa.length'), 2);
assert.equal(run('s.sa[0].contentTexts.length'), 2, 'dos continguts del mateix subtema formen una SA');
run('setTopicSabers(4,new Set(),null)');
assert.equal(run('s.sa[0].unmatchedTexts.length'), 1, 'el canvi de sabers arriba a la SA agrupada');
assert.match(run('valid(3)'), /Comprova els sabers/);
run('setTopicSabers(4,new Set([5]),null)');
assert.equal(run('s.sa[0].unmatchedTexts.length'), 0);
const before = run('s.sa.map(a=>({hours:a.hours,sab:[...a.sab],text:[...a.contentTexts]}))');
run('selectedMergeSA.add(0);selectedMergeSA.add(1);mergeSituations()');
assert.equal(run('s.sa.length'), 1);
assert.equal(run('s.sa[0].hours'), before[0].hours + before[1].hours);
assert.equal(run('s.sa[0].contentTexts.length'), 3);
assert.deepEqual([...run('s.sa[0].sab')], [...new Set(before.flatMap(a=>a.sab))]);
run('proposeSituations()');
assert.equal(run('s.sa.length'), 1, 'tornar als continguts no duplica les SA fusionades');
(async () => {
  const project = await run(`FitxaProjecte.create({state:s,catalog:curriculumActiu,sheet:loadedSheet,font,profiles,
    aliases:topicAliases,instruments,selectedTopics:[...selectedTopics],topicSabers:[...topicSabers].map(([id,set])=>[id,[...set]]),
    customTopics:[...customTopics],nextTopicId,step,identification,choosingTopics,evaluationPreset,
    orientationSource:{file:orientacionsESO[s.subject].source,sha256:orientacionsESOManifest.sources[orientacionsESO[s.subject].source].sha256,version:orientacionsESOManifest.version}})`);
  await run('FitxaProjecte.validate')(project);
  assert.equal(project.orientacions.version, 2);
  assert.match(project.orientacions.sha256, /^[0-9a-f]{64}$/);
  assert.equal(project.planificacio.situacions[0].contingutsOrigen.length, 3);
  assert.equal(project.planificacio.situacions[0].horesPrevistes, before[0].hours + before[1].hours);
  const restored = run('FitxaProjecte.restore')(project);
  assert.equal(restored.state.sa[0].contentTexts.length, 3);
  run("s.year='1r';changeSubject('Matemàtiques')");
  assert.equal(run('profiles.filter(p=>p[3]===\'4\').every(p=>p[2].every(i=>i<curriculumActiu.sab.length))'), true);
  run("s.year='1r';changeSubject('Ciències Socials: Geografia i Història')");
  assert.equal(run(`orientacionsESO[historyName].courses['1'].every((item,i)=>
    item.saberIds.every(id=>profiles[i][2].some(mapped=>curriculumActiu.sab[mapped]===loadedSheet.sab[id])))`), true,
    'l’ordre diferent del catàleg d’Història no altera els sabers suggerits');
  run("s.year='3r';changeSubject('Música')");
  assert.equal(run('profiles.some(p=>p[3])'), false, '3r de Música usa el catàleg general');
  console.log('Orientacions, fusió i JSON: verificació correcta');
})().catch(error => { console.error(error); process.exitCode = 1; });
