/*
 * Regression suite for IPA365 Flashcards.
 * Run with `npm test` (Node 20+). No build, DOM, network, or file writes.
 * Rendering checks use real React SSR; they do not claim to test browser layout,
 * font shaping, pointer interactions, or pronunciation quality by ear.
 */
const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createRequire } = require('node:module');
const { pathToFileURL } = require('node:url');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

const ROOT = path.resolve(__dirname, '..');
const VERSION = require('../package.json').version;
const AUDIO_DIR = path.join(ROOT, 'public', 'audio');
const audioFilenames = fs.readdirSync(AUDIO_DIR)
  .filter(name => name.toLowerCase().endsWith('.mp3')).sort();
const wordFilenames = fs.readdirSync(path.join(AUDIO_DIR, 'words')).filter(name => name.endsWith('.mp3')).sort();
const readSource = filename => fs.readFileSync(path.join(ROOT, filename), 'utf8');
const plain = value => JSON.parse(JSON.stringify(value));
const sequence = (prefix, first, last) => Array.from(
  { length: last - first + 1 }, (_, index) => `${prefix}${String(first + index).padStart(3, '0')}`,
);

/** An isolated CommonJS loader: TS/TSX stay in memory and CSS is a no-op. */
function makeLoader({ globals = {}, externals = {}, logger = console,
  env = { BASE_URL: './', DEV: false, PROD: true, MODE: 'production' } } = {}) {
  const modules = new Map();
  const context = vm.createContext({
    console: logger, Buffer, URL, URLSearchParams,
    setTimeout, clearTimeout, setInterval, clearInterval, queueMicrotask,
    __APP_VERSION__: VERSION,
    __BUNDLED_AUDIO_FILES__: [...audioFilenames],
    __BUNDLED_WORD_FILES__: [...wordFilenames],
    ...globals,
  });

  function load(filename) {
    filename = path.resolve(ROOT, filename);
    const candidates = [filename, `${filename}.ts`, `${filename}.tsx`,
      path.join(filename, 'index.ts'), path.join(filename, 'index.tsx')];
    filename = candidates.find(candidate => fs.existsSync(candidate) && fs.statSync(candidate).isFile());
    assert.ok(filename, `Cannot resolve local module: ${candidates[0]}`);
    if (filename.endsWith('.css')) return {};
    if (!/\.tsx?$/.test(filename)) return createRequire(filename)(filename);
    if (modules.has(filename)) return modules.get(filename).exports;

    const module = { exports: {} };
    modules.set(filename, module);
    const source = fs.readFileSync(filename, 'utf8')
      .replace(/\bimport\.meta\.env\b/g, `(${JSON.stringify(env)})`)
      .replace(/\bimport\.meta\.url\b/g, JSON.stringify(pathToFileURL(filename).href));
    const result = ts.transpileModule(source, {
      fileName: filename,
      reportDiagnostics: true,
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.CommonJS,
        jsx: ts.JsxEmit.ReactJSX,
        esModuleInterop: true,
        resolveJsonModule: true,
      },
    });
    const errors = (result.diagnostics || []).filter(item => item.category === ts.DiagnosticCategory.Error);
    assert.equal(errors.length, 0, errors.map(error => ts.flattenDiagnosticMessageText(error.messageText, '\n')).join('\n'));
    const hostRequire = createRequire(filename);
    const localRequire = specifier => {
      if (Object.prototype.hasOwnProperty.call(externals, specifier)) return externals[specifier];
      if (specifier.endsWith('.css')) return {};
      return specifier.startsWith('.')
        ? load(path.resolve(path.dirname(filename), specifier))
        : hostRequire(specifier);
    };
    try {
      const execute = vm.runInContext(
        `(function (exports, require, module, __filename, __dirname) {\n${result.outputText}\n})`,
        context, { filename },
      );
      execute(module.exports, localRequire, module, filename, path.dirname(filename));
    } catch (error) {
      modules.delete(filename);
      throw error;
    }
    return module.exports;
  }
  return load;
}

const load = makeLoader();
const { ipaDataset, additionalToneCards } = load('data/ipaData.ts');
const { KEYBOARD_GROUPS, IPAKeyboard } = load('components/IPAKKeyboard.tsx');
const { IPAFeature } = load('types.ts');
const { gradeQuizAnswer } = load('services/quizGrading.ts');
const { DiacriticExample } = load('components/DiacriticExample.tsx');
const { AudioButton } = load('components/AudioButton.tsx');
const { Flashcard } = load('components/Flashcard.tsx');
const { FoldedCard } = load('components/FoldedCard.tsx');
const chart = load('data/chartData.ts');
const byId = new Map(ipaDataset.map(card => [card.id, card]));
const render = (component, props) => renderToStaticMarkup(React.createElement(component, props));
const noop = () => {};

describe('Local progress, mastery and the star jar', () => {
  const study = load('services/studyProgress.ts');
  const storage = load('services/progressStorage.ts');
  const jar = load('components/StarJar.tsx');
  const quiz = (...queue) => {
    const p = study.initialProgress();
    p.deck = { ...p.deck, queue, start: queue.length, settings: { ...study.defaults, mode: 'QUIZ' } };
    return p;
  };
  const roundTrip = p => storage.decodeProgress(storage.encodeProgress(p)).progress;

  test('Study always shows the jar, with lifetime stars for flashcards and session stars for quizzes', () => {
    const memory = new Map();
    const localStorage = { getItem: key => memory.get(key) ?? null };
    const loader = makeLoader({globals:{window:{location:{search:''},localStorage},localStorage}});
    const App = loader('App.tsx').default;
    const {SettingsOverlay} = loader('components/SettingsOverlay.tsx');
    const show = p => {
      memory.set(storage.STORAGE_KEY, storage.encodeProgress(p));
      const html = render(App,{});
      assert.match(html,/class="jar-strip"/);
      assert.doesNotMatch(html,/aria-label="Choose a list"/);
      return html;
    };
    const flash = study.initialProgress();
    flash.units = 31;
    assert.match(show(flash),/Star jar, 15½ lifetime stars/);
    assert.match(show(study.mark(flash,load('types.ts').LearningStatus.REMEMBERED)),/Star jar, 15½ lifetime stars/);
    const active = study.mark(study.configureStudy(flash,{...study.defaults,mode:'QUIZ'}),.5);
    assert.match(show(active),/Star jar, ½ star\./);
    const setup = render(SettingsOverlay,{record:active,children:null});
    assert.ok(setup.includes(`<small class="setup-version">v${VERSION}</small>`));
    assert.match(setup,/aria-label="Choose a list"/);
    assert.doesNotMatch(setup,/<select|Practice lists|Study lists/);
    assert.ok(setup.indexOf('Answer') < setup.indexOf('Choose a list'));
    assert.doesNotMatch(setup,/Show Install Instructions|My progress|Year 2 oral/);
    assert.ok(setup.indexOf('Daily challenge') < setup.indexOf('Newcastle SLT'));
    const examSetup=render(SettingsOverlay,{record:study.switchList(active,'year2Oral')});
    for (const name of ['Year 1 dictation','Year 2 oral','Year 2 dictation']) assert.ok(examSetup.includes(name));
    assert.doesNotMatch(setup,/Contrast pairs/);
    assert.match(setup,/After 3 misses/);
    assert.match(setup,/After 7 days away/);
    assert.equal((setup.match(/class="list-title"><svg/g) || []).length,6);
    assert.match(setup,/☀️<\/span>Daily challenge/);
    assert.match(setup,/🎓<\/span>Newcastle SLT/);
    const choices = ['All IPA','My list','Daily challenge','Newcastle SLT','Tricky cards','Forgotten friends','Weekly mystery','Five-minute quiz'];
    const progress = render(loader('components/ProgressPanel.tsx').ProgressPanel,{p:active});
    const duringQuiz = render(SettingsOverlay,{record:study.startActivity(active,'weekly'),children:null});
    assert.match(duringQuiz,/Continue Weekly mystery/);
    for (const name of choices) {
      assert.ok(setup.includes(name), name);
      assert.ok(duringQuiz.includes(name),name);
      assert.ok(!progress.includes(name),name);
    }
    const picker = render(loader('components/DeckPicker.tsx').CustomPicker,{initial:['C001','V079']});
    assert.match(picker,/View selected \(2\)/);
    assert.match(picker,/Use 2 cards/);
    assert.match(picker,/aria-label="p · Voiceless bilabial plosive" aria-pressed="true"/);
  });

  test('daily choices use the right prompt and answer, honour the chosen cards and resume the original deck', () => {
    const p = study.configureStudy(study.initialProgress(), study.defaults,'custom',undefined,['D109','C001']);
    for (const [key, prompt, masked] of [['daily','SOUND','SYMBOL'],['dailySymbol','SYMBOL','LABEL'],['dailyLabel','LABEL','SYMBOL']]) {
      const activity = roundTrip(study.startActivity(p,key));
      assert.equal(activity.deck.settings.promptFeature,IPAFeature[prompt]);
      assert.equal(activity.deck.settings.maskedFeature,IPAFeature[masked]);
      assert.equal(activity.deck.queue.length,1);
      assert.deepEqual(plain(study.activityIds(p,key,1)),[key==='daily'?'C001':'D109']);
      assert.deepEqual(plain(study.finishActivity(activity).deck),plain(p.deck));
      const setup = render(load('components/SettingsOverlay.tsx').SettingsOverlay,{record:activity});
      assert.ok(setup.includes('Continue '+study.activities[key]));
      assert.ok(setup.includes('Enter label') && setup.includes('Enter symbol'));
    }
  });
  test('one-quiz jar unlocks persist while lifetime rewards continue past 172', () => {
    assert.equal(study.themes.length,16);
    assert.equal(study.themes.filter(t=>t.session).length,4);
    const sprout = study.themes.find(t=>t.name==='Sprout');
    let p = study.configureStudy(study.initialProgress(),{...study.defaults,mode:'QUIZ'});
    p.units = 1999;
    const top = study.themes.find(t=>t.name==='Supernova');
    assert.equal(study.jarRemaining(p,top),1);
    assert.equal(study.jarRemaining(p,sprout),20);
    for(let n=0;n<10;n++) p=study.mark(p,1);
    p.theme='Sprout';
    p = roundTrip(study.resetDeck(p));
    assert.equal(study.jarRemaining(p,sprout),0);
    assert.equal(study.jarRemaining(p,top),0);
    assert.equal(p.bestSessionUnits,20);
    assert.equal(p.deck.units,0);
    assert.throws(()=>storage.encodeProgress({...p,theme:'Phoenix'}));
    for (const theme of study.themes) {
      const html=render(jar.JarArt,{theme:theme.name,units:6,fraction:.2});
      assert.ok(html.includes('data-design="'+theme.name+'"'));
      assert.doesNotMatch(html,/🌉/);
    }
  });
  test('visit streaks count once each local day, preserve badges through gaps and use no heart IDs',()=>{
    let p = study.initialProgress();
    for(let n=1;n<=500;n++) {
      p=study.visit(p,20000+n);
      assert.equal(study.visit(p,20000+n),p);
      assert.equal(p.visitRun,n);
      assert.equal(p.badges.length,study.visitGoals.filter(g=>g<=n).length);
    }
    p=roundTrip(study.visit(p,20502));
    assert.equal(p.visitRun,1);
    assert.equal(p.days,0);
    for(const n of [99,100,999,1000,9999,10000]) {
      p=roundTrip(study.grantBadges(p,{mine:n}));
      assert.equal(p.badges.length,7+study.heartGoals.filter(g=>g<=n).length);
    }
    assert.doesNotMatch(storage.encodeProgress(p),/clientId|confirmed|"mine"/);
    assert.equal(study.badges.length,28);
    assert.equal(study.badges.filter(b=>b.hidden).length,9);
  });
  test('active time and speed ignore idle gaps and partial answers do not count as fast correct answers',()=>{
    const timer = new study.SessionTimer();
    for (let i=0;i<10;i++) timer.answer(1,5000*i);
    let p=study.grantBadges(study.initialProgress(),timer.answer(.5,50000));
    assert.deepEqual(plain(p.badges),['Quick Thinker','Lightning Round']);
    assert.deepEqual(plain(timer.answer(.5,120000)),{minutes:0,fast:0});
    for(let i=1;i<=30;i++) p=study.grantBadges(p,timer.answer(0,120000+i*30000));
    assert.deepEqual(plain(roundTrip(p).badges),['Quick Thinker','Lightning Round','In the Zone','Deep Focus']);
    assert.equal(timer.answer(1,2000000).minutes,0);
    assert.equal(timer.answer(.5,2000100).fast,1);
  });
  test('preview.14 backups preserve unlocked jars, custom symbols and past quiz records',()=>{
    const record = study.configureStudy(study.initialProgress([],[27]),study.defaults,'custom',undefined,['C005']);
    record.units=400;
    record.lastDay=19999;record.dayRun=3;record.days=5;record.theme='Galaxy';
    const v3=JSON.parse(storage.encodeProgress(record));
    v3.version=3;
    for(const key of ['lastVisit','visitRun','bestSessionUnits']) delete v3.progress[key];
    const p=storage.decodeProgress(JSON.stringify(v3)).progress;
    assert.equal(p.bestSessionUnits,54);
    assert.equal(p.visitRun,3);
    assert.equal(p.theme,'Galaxy');
    assert.deepEqual(plain(p.customIds),['C005']);
    assert.throws(()=>storage.encodeProgress({...p,bestSessionUnits:-1}));
  });
  test('preview.15 upgrades saved history, retires old challenges and keeps regular queues and stars', () => {
    const p = study.mark(quiz('V079','V080'),.5,123);
    const old = JSON.parse(storage.encodeProgress(study.startActivity(p,'weekly')));
    old.version = 4;
    old.progress.history.V079 = {self:'UNSEEN',tried:true,correctRun:0,confusedWith:'V080'};
    const restore = () => storage.decodeProgress(JSON.stringify(old)).progress;
    assert.equal(restore().deck.activity,'weekly');
    for (const activity of ['contrast','practice']) {
      old.progress.deck.activity=activity;
      const restored = roundTrip(restore());
      assert.deepEqual(plain(restored),plain(p));
      assert.deepEqual(plain(study.practiceIds(restored)),[]);
      assert.deepEqual(plain(study.forgottenIds(restored,130)),['V079']);
    }
    old.progress.history.V079.confusedWith='invalid';
    assert.throws(restore,/valid IPA365/);
    for (const changes of [{misses:-1},{lastReviewed:'today'},{recovering:true},{extra:1}]) {
      const bad = JSON.parse(storage.encodeProgress(p));
      Object.assign(bad.progress.history.V079,changes);
      assert.throws(()=>storage.decodeProgress(JSON.stringify(bad)),/valid IPA365/);
    }
  });
  test('old remembered cards, scores and keyboard migrate without changing hearts or awarding badges', () => {
    const memory = new Map([
      ['learned_map', '{"C001":"REMEMBERED","V079":"MAYBE","old":"REMEMBERED"}'],
      ['quiz_top_scores', '[42,33.5,11]'],['ipa_keyboard_group','Vowels'],['ipa365_hearts_v1','private-id'],
    ]);
    const store = makeLoader({ globals: { localStorage: { getItem: k => memory.get(k) ?? null, setItem: (k,v) => memory.set(k,v) } } })('services/progressStorage.ts');
    const {progress:p, source} = store.readProgress();
    assert.deepEqual(plain(p.learned), ['C001']);
    assert.equal(p.deck.queue.length,171);
    assert.deepEqual(plain(p.best), [42,33.5,11]);
    assert.equal(p.keyboard,'Vowels');
    assert.equal(p.units,0);
    assert.equal(study.level(p.history.C001),'learning');
    const raw = store.saveProgress(p,source);
    assert.equal(memory.get('ipa365_hearts_v1'),'private-id');
    assert.doesNotMatch(raw,/hearts|client_id|private-id/);
    assert.deepEqual(plain(store.readProgress().progress),plain(p));
    assert.throws(() => store.saveProgress(p,source),/another tab/);
  });
  test('an answer is committed once with the next card, including half-points and retries', () => {
    let p = quiz('V079','V092','C001');
    p = roundTrip(study.mark(p,.5));
    assert.equal(p.units,1);
    assert.equal(p.deck.index,1);
    assert.equal(p.history.V079.misses,1);
    assert.deepEqual(plain(study.practiceIds(p)),[]);
    p = roundTrip(study.mark(p,.5));
    assert.equal(p.deck.units,2);
    assert.equal(p.deck.index,2);
    assert.equal(study.starText(1),'½');
    assert.equal(study.starText(2),'1');
    p = roundTrip(study.mark(p,0));
    assert.doesNotMatch(storage.encodeProgress(p),/confusedWith|userInput/);
    assert.equal(p.deck.index,0);
    p = roundTrip(study.mark(p,1));
    assert.deepEqual(plain(p.deck.queue),['V092','C001']);
    assert.equal(p.recoveries,1);
    assert.equal(p.units,4);
    assert.equal(p.best.length,0);
  });
  test('incorrect answers move to the end. Best scores record completed regular runs once', () => {
    let p = quiz('C001','C002');
    p.best = [8,2,1];
    p.bestSessionUnits = 16;
    p = study.mark(p,0);
    assert.deepEqual(plain(p.deck.queue),['C002','C001']);
    p = study.mark(study.mark(study.mark(p,.5),1),1);
    assert.deepEqual(plain(roundTrip(p).best),[8,2.5,2]);
    assert.equal(study.mark(p,1),p);
    assert.ok(p.badges.includes('Baby Phonetician'));
    const reset = roundTrip(study.resetDeck(p));
    assert.equal(reset.units,5);
    assert.equal(reset.deck.units,0);
    assert.deepEqual(plain(reset.badges),plain(p.badges));
    assert.deepEqual(plain(reset.history),plain(p.history));
    assert.equal(reset.learned.length,0);
  });
  test('three misses add a tricky card, two successes clear it and quiz mastery stays independent', () => {
    let p = study.configureStudy(study.initialProgress(),study.defaults,'custom',undefined,['C001']);
    const id = p.deck.queue[0];
    p = roundTrip(study.mark(study.mark(p,'MAYBE'),'NO'));
    assert.deepEqual(plain(study.practiceIds(p)),[]);
    assert.equal(study.level(p.history[id]),'practice');
    p = study.mark(p,'MAYBE');
    assert.deepEqual(plain(study.practiceIds(p)),[id]);
    assert.equal(p.units,0);
    p = study.startActivity(p,'practice');
    for (const expected of ['learning','mastered','secure']) {
      if (!p.deck.queue.length) p = {...p,deck:{...p.deck,queue:[id]}};
      p = study.mark(p,1);
      assert.equal(study.level(p.history[id]),expected);
      assert.deepEqual(plain(study.practiceIds(p)),expected === 'learning' ? [id] : []);
    }
    assert.equal(p.best.length,0);
  });
  test('misses accumulate across sessions, a new miss breaks recovery and Yes can clear a card', () => {
    let p = quiz('C001');
    const answer = result => {
      if (!p.deck.queue.length) p = {...p, learned:[], deck:quiz('C001').deck};
      p = roundTrip(study.mark(p,result));
    };
    for(const score of [0,1,.5]) answer(score);
    assert.deepEqual(plain(study.practiceIds(p)),[]);
    answer(0);
    assert.deepEqual(plain(study.practiceIds(p)),['C001']);
    for(const score of [1,.5,1]) answer(score);
    assert.deepEqual(plain(study.practiceIds(p)),['C001']);
    p = study.configureStudy(p,study.defaults,'custom',undefined,['C001']);
    p = roundTrip(study.mark(p,'REMEMBERED'));
    assert.deepEqual(plain(study.practiceIds(p)),[]);
    assert.equal(p.history.C001.misses,0);
    assert.equal(study.level(p.history.C001),'learning');
  });
  test('Forgotten friends includes previously reviewed cards at seven days, oldest first', () => {
    let p = quiz('C001','C002','C003');
    assert.equal(study.startActivity(p,'forgotten'),p);
    p = study.mark(p,1,100);
    p = study.mark(p,.5,101);
    p = roundTrip(study.mark(p,0,102));
    assert.deepEqual(plain(study.activityIds(p,'forgotten',106)),[]);
    assert.deepEqual(plain(study.activityIds(p,'forgotten',107)),['C001']);
    assert.deepEqual(plain(study.activityIds(p,'forgotten',109)),['C001','C002','C003']);
    p = study.mark(p,1,109);
    assert.deepEqual(plain(study.forgottenIds(p,109)),['C001','C003']);
    assert.deepEqual(plain(study.forgottenIds(p,116)),['C001','C003','C002']);
    p = study.configureStudy(p,study.defaults,'custom',undefined,['C001','C004']);
    p.deck.index = p.deck.queue.indexOf('C001');
    p = roundTrip(study.mark(p,'MAYBE',116));
    assert.deepEqual(plain(study.forgottenIds(p,122)),[]);
    assert.deepEqual(plain(study.forgottenIds(p,123)),['C001']);
  });
  test('daily sound is playable and side activities preserve the original quiz and its exact order', () => {
    const p = study.mark(quiz('V079','V092'),.5,study.dayNumber()-7);
    p.history.V079.misses = 3;
    for (const type of Object.keys(study.activities)) {
      const temp = roundTrip(study.startActivity(p,type));
      assert.equal(temp.deck.activity,type);
      if (type === 'daily') assert.ok(audioFilenames.includes(temp.deck.queue[0]+'.mp3'));
      if (type === 'sprint') assert.ok(temp.deck.ends > Date.now());
      const after = roundTrip(study.finishActivity(study.mark(temp,1)));
      assert.deepEqual(plain(after.deck),plain(p.deck));
      assert.deepEqual(plain(after.learned),plain(p.learned));
      assert.equal(after.units,p.units+2);
      assert.deepEqual(plain(after.best),[]);
    }
    assert.deepEqual(study.activityIds(p,'weekly',4),study.activityIds(p,'weekly',10));
    assert.notDeepEqual(study.activityIds(p,'weekly',10),study.activityIds(p,'weekly',11));
  });
  test('a whole deck fits, resets preserve achievements, and gap days only restart day streaks', () => {
    let p = quiz(...byId.keys());
    for(let day=100;day<=102;day++) {
      if(day!==100) p = study.resetDeck(p);
      while(p.deck.queue.length) p = study.mark(p,1,day);
    }
    assert.equal(p.dayRun,3);
    assert.equal(p.days,3);
    assert.equal(p.units,1032);
    assert.ok(p.badges.includes('IPA365') && p.badges.includes('Phonetician Extraordinaire'));
    const after = roundTrip(study.mark(study.resetDeck(p),0,106));
    assert.equal(after.dayRun,1);
    assert.equal(after.days,4);
    assert.equal(after.streak,0);
    assert.ok(after.badges.includes('Phonetician Extraordinaire'));
  });
  test('disabled storage, corrupt JSON and stale versions never trigger a destructive write', () => {
    for (const getItem of [() => {throw Error('blocked');}, () => '{broken']) {
      const store = makeLoader({globals:{localStorage:{getItem}}})('services/progressStorage.ts');
      const fallback = store.readProgress();
      assert.ok(fallback.warning);
      assert.equal(fallback.progress.deck.queue.length,172);
    }
    const raw = storage.encodeProgress(quiz('C001','V079'));
    for(const corrupt of [
      x => x.version++, x => x.progress.deck.queue.push('C001'), x => x.progress.deck.index = -1,
      x => x.progress.deck.queue[0] = 'bad', x => x.progress.units = 0.1,
      x => x.progress.deck.settings.maskedFeature = 'EXAMPLES', x => x.progress.heartId = 'bad',
      x => x.progress.history.C001 = {}, x => x.progress.deck.activity = 'daily',
    ]) {
      const bad = JSON.parse(raw);
      corrupt(bad);
      assert.throws(() => storage.decodeProgress(JSON.stringify(bad)),/unchanged/);
    }
  });
  test('backup size is checked before reading and only correctly versioned progress is accepted', async () => {
    await assert.rejects(storage.readBackup({size:300000,text:noop}),/too large/);
    const p = quiz('V079');
    const raw = storage.encodeProgress(p);
    const result = await storage.readBackup({size:raw.length,text:async () => raw});
    assert.deepEqual(plain(result.progress),plain(p));
  });
  test('restoring through Study Setup requires confirmation and persists the chosen checkpoint', async () => {
    let index = 0;
    const slots = [];
    const store = new Map();
    const loader = makeLoader({
      globals:{localStorage:{getItem:key => store.get(key) ?? null, setItem:(key,v) => store.set(key,v)}},
      externals:{react:{...React, useRef:()=>({current:null}),useState(initial) {
        const n = index++;
        if (!(n in slots)) slots[n] = initial;
        return [slots[n], value => {slots[n] = value;}];
      }}},
    });
    const { BackupCallout } = loader('components/ProgressPanel.tsx');
    const persistence = loader('services/progressStorage.ts');
    const record = quiz('C001');
    const old = persistence.saveProgress(record,null);
    const example = study.mark(quiz('V079','V092'),.5);
    const raw = storage.encodeProgress(example);
    function renderCallout() {
      index = 0;
      const nodes = [];
      const walk = node => {
        if (Array.isArray(node)) return node.forEach(walk);
        if (!node?.props) return;
        nodes.push(node);
        walk(node.props.children);
      };
      walk(BackupCallout({record,warning:'',sample:false,restore:p=>!!persistence.saveProgress(p,old,true)}));
      return nodes;
    }
    const choose = async text => renderCallout().find(n=>n.type === 'input').props.onChange({
      target:{files:[{size:text.length, text:async()=>text}]},
    });
    const button = name => renderCallout().find(n=>n.type==='button' && n.props.children === name);
    await choose('invalid');
    assert.ok(!button('Replace progress'));
    await choose(raw);
    assert.ok(button('Replace progress'));
    assert.equal(store.get(storage.STORAGE_KEY),old);
    button('Cancel').props.onClick();
    assert.ok(!button('Replace progress'));
    assert.equal(store.get(storage.STORAGE_KEY),old);
    await choose(raw);
    button('Replace progress').props.onClick();
    assert.deepEqual(plain(persistence.readProgress().progress),plain(example));
  });
  test('water follows deck clearance independently of star totals, including partial answers', () => {
    function bar(p) {
      const {start, queue, units} = p.deck;
      return render(jar.StarJar, {units, fraction: 1 - queue.length/start, theme: 'Glass', best: [], onOpen: noop});
    }
    const partial = study.mark(quiz('C001','C002'), .5);
    const midway = study.mark(partial, 1);
    const complete = study.mark(midway, 1);
    for (const [progress,percent] of [[partial,0],[midway,50],[complete,100]]) {
      const html = bar(progress);
      assert.ok(html.includes(`translateY(${100-percent}%)`));
      assert.ok(html.includes(`scaleY(${percent === 50 ? 1 : 0})`));
      assert.ok(html.includes(`${percent}% cleared. View my progress`));
      assert.match(html,/class="jar-water" data-moving="false"/);
    }
    assert.match(bar(partial),/½/);
    const css=readSource('components/StarJar.css');
    assert.match(css,/prefers-reduced-motion:reduce[\s\S]*?\.jar-water \*[^{}]*\{animation:none/);
  });
  test('merge, streak, quarter and finale effects run in order. A full deck has 172 star shapes', () => {
    assert.equal(jar.chooseEffect(.5,2,0,6,8),'merge');
    assert.equal(jar.chooseEffect(1,10,5,6,8),'meteor');
    assert.equal(jar.chooseEffect(1,4,2,6,8),'constellation');
    assert.equal(jar.chooseEffect(1,20,10,0,10),'fireworks');
    const html = render(jar.JarArt, {units:343, fraction:1, theme:'Galaxy'});
    assert.equal((html.match(/<use /g) || []).length,172);
    assert.match(html,/clip-path=/);
    assert.match(html,/fill="var\(--half-star\)"/);
    const half = render(jar.StarJar,{units:3, fraction:.2, theme:'Glass',best:[],award:{id:1,amount:.5,effect:'shoot'}});
    assert.match(half,/class="half-credit">½ /);
    assert.match(half,/class="half-credit">\+½ star/);
    assert.match(half,/jar-shoot jar-half/);
    const whole = render(jar.JarArt,{units:4, fraction:.2, theme:'Glass'});
    assert.doesNotMatch(whole,/clip-path=|var\(--half-star\)/);
    assert.match(render(jar.StarJar, {units:343, fraction:.5,theme:'Glass',best:[],onOpen:noop}),/171½/);
    assert.match(readSource('components/StarJar.css'),/prefers-reduced-motion/);
  });
  test('mastery labels and settings callout use the same progress without exposing personal identifiers', () => {
    const p = study.mark(quiz('C001','C002'),.5);
    const chartHtml = render(load('components/IPAChart.tsx').IPAChart,{progress:p,mastery:true});
    assert.match(chartHtml,/Voiceless bilabial plosive\. Practise/);
    const panel = render(load('components/ProgressPanel.tsx').BackupCallout,{ record:p, warning:'', restore:noop });
    for (const name of ['Download progress','Restore progress','private session','Clearing site data']) assert.ok(panel.includes(name));
  });
});

// Verified read-only against data/ipaData.ts inside
// .backups/IPA365-v1.0.0-pre-chart-2026-10-30.zip. Embed the snapshot so CI
// does not depend on a private backup or on a ZIP package/external extractor.
const originalConsonants = 'p b t d ʈ ɖ c ɟ k ɡ q ɢ ʔ m ɱ n ɳ ɲ ŋ ɴ ʙ r ʀ ⱱ ɾ ɽ ɸ β f v θ ð s z ʃ ʒ ʂ ʐ ç ʝ x ɣ χ ʁ ħ ʕ h ɦ ɬ ɮ ʋ ɹ ɻ j ɰ l ɭ ʎ ʟ ʘ ǀ ǃ ǂ ǁ ɓ ɗ ʄ ɠ ʛ ʍ w ɥ ʜ ʢ ʡ ɕ ʑ ɺ'.split(' ');
const originalVowels = 'i y ɪ ʏ e ø ɛ œ æ a ɶ ɨ ʉ ɘ ɵ ə ɜ ɞ ɐ ɯ u ʊ ɤ o ʌ ɔ ɑ ɒ'.split(' ');
const originalDiacritics = {
  D107: '\u0325', D108: '\u032c', D109: 'ʰ', D110: '\u0339', D111: '\u031c',
  D112: '\u031f', D113: '\u0320', D114: '\u0308', D115: '\u033d', D116: '\u0329',
  D117: '\u032f', D118: '˞', D119: '\u0324', D120: '\u0330', D121: '\u033c',
  D122: 'ʷ', D123: 'ʲ', D124: 'ˠ', D125: 'ˤ', D126: '\u0334',
  D127: '\u031d', D128: '\u031e', D129: '\u0318', D130: '\u0319', D131: '\u032a',
  D132: '\u033a', D133: '\u033b', D134: '\u0303', D135: 'ⁿ', D136: 'ˡ',
  D137: '\u031a', D138: 'ʼ', D139: 'ˈ', D140: 'ˌ', D141: 'ː', D142: 'ˑ', D143: '˘',
  D147A: '\u0361', D147B: '\u035c', D148: '\u030b', D150: '\u0301', D152: '\u0304',
  D154: '\u0300', D156: '\u030f', D158: '\u030c', D160: '\u0302',
  D162: '\u1dc4', D164: '\u1dc5', D166: '\u1dc8',
};
const baselineSymbols = {
  ...Object.fromEntries(sequence('C', 1, 78).map((id, index) => [id, originalConsonants[index]])),
  ...Object.fromEntries(sequence('V', 79, 106).map((id, index) => [id, originalVowels[index]])),
  ...originalDiacritics,
};
const newToneSymbols = {
  D167: '˥', D168: '˦', D169: '˧', D170: '˨', D171: '˩',
  D172: '˩˥', D173: '˥˩', D174: '˧˥', D175: '˩˧', D176: '˧˦˨',
  D177: '↗', D178: '↘',
};
const chartOnlySymbols = { C079: 'ɧ', C080: 'pʼ', C081: 'tʼ', C082: 'kʼ', C083: 'sʼ' }; // IDs retained from preview.1.

describe('Newcastle SLT study lists', () => {
  const { studyLists } = load('data/studyLists.ts');
  const study = load('services/studyProgress.ts');
  const storage = load('services/progressStorage.ts');
  const { LearningStatus } = load('types.ts');
  const symbols = queue => queue.map(id => byId.get(id).symbol).sort();
  const roundTrip = p => storage.decodeProgress(storage.encodeProgress(p)).progress;
  const quiz = { ...study.defaults, mode: 'QUIZ' };
  const listening = { ...quiz, activeFeatures: [IPAFeature.SOUND, IPAFeature.LABEL], promptFeature: IPAFeature.SOUND };
  const consonants = 'p b t d ʈ ɖ c ɟ k ɡ q ɢ ʔ m ɱ n ɳ ɲ ŋ ɴ ʙ r ʀ ⱱ ɾ ɽ ɸ β f v θ ð s z ʃ ʒ ʂ ʐ ç ʝ x ɣ χ ʁ ħ ʕ h ɦ ɬ ɮ ʋ ɹ ɻ j ɰ l ɭ ʎ ʟ ʘ ǀ ǃ ǂ ǁ ɓ ɗ ɠ pʼ tʼ kʼ ʍ w ɥ'.split(' ');
  const vowels = [...'iyɨʉɯuɪʊeøɤoəɛœɜʌɔaɑɒ'];
  const common = ['ʰ','̪','̴','ʼ','͡','͜'];
  const oral = [...common,'̥','̤','̰','̃','̟','̠','̚'];
  const written = [...oral,'̬','̹','̜','̈','̩','ʷ','ʲ','̝','̞','̘','̙','ⁿ','ː','ˑ','˘','́','̀','̌','̂'];
  test('applying a study list and mode together restores the right queue, filters and jar', () => {
    let p = study.configureStudy(study.initialProgress(), quiz, 'regular', 'vowel');
    p = study.mark(p,.5);
    const saved = plain(p.deck);
    const other = roundTrip(study.configureStudy(p, listening, 'year2Oral'));
    assert.equal(other.deck.queue.length,94);
    assert.equal(other.deck.settings.promptFeature,IPAFeature.SOUND);
    assert.equal(other.deck.category,'all');
    assert.equal(other.units,1);
    assert.equal(other.deck.units,0);
    assert.deepEqual(plain(study.configureStudy(other, quiz, 'regular').deck),saved);
    assert.deepEqual(plain(p.deck),saved);
    assert.equal(study.configureStudy(p,quiz),p);
    const challenge = study.startActivity(other,'weekly');
    assert.equal(study.configureStudy(challenge,quiz,'regular'),challenge);
  });
  for (const [list, diacritics] of Object.entries({year1Dictation:common, year2Oral:oral, year2Dictation:written})) {
    test(list + ' matches the chart, including category filters and listening prompts', () => {
      const all = [...consonants,...vowels,...diacritics];
      assert.equal(studyLists[list].ids.size, all.length);
      for (const [category, expected] of Object.entries({all, consonant:consonants, vowel:vowels, diacritic:diacritics})) {
        for (const settings of [study.defaults,quiz]) {
          const deck = study.makeDeck([],settings,category,list);
          assert.deepEqual(plain(symbols(deck.queue)),[...expected].sort());
        }
      }
      const sounds = study.makeDeck([],listening,'diacritic',list);
      assert.equal(sounds.category,'all');
      assert.deepEqual(plain(symbols(sounds.queue)),[...consonants,...vowels].sort());
    });
  }
  test('each deck remembers its place, quiz jar and best scores across practice, resets and backups', () => {
    const regular = study.initialProgress(['C001'],[34]);
    let p = study.switchList(regular, 'year1Dictation');
    assert.ok(p.deck.queue.includes('C001'));
    p = study.mark(p,LearningStatus.REMEMBERED);
    const first = p.learned[0];
    const saved = plain(p.deck);
    p = study.switchList(p,'year2Oral');
    assert.ok(p.deck.queue.includes(first));
    p.deck = study.makeDeck([],quiz,'vowel',p.list);
    p = study.mark(p,.5);
    const before = plain(p.deck);
    p = roundTrip(study.startActivity(p,'weekly'));
    assert.deepEqual(plain(study.finishActivity(p).deck),before);
    p = roundTrip(study.switchList(p,'year2Dictation'));
    p = study.resetDeck(p);
    assert.equal(p.deck.queue.length,studyLists.year2Dictation.ids.size);
    p = study.switchList(roundTrip(p),'year2Oral');
    assert.deepEqual(plain(p.deck),before);
    while (p.deck.queue.length) p = study.mark(p,1);
    assert.deepEqual(plain(p.best),[21.5]);
    const lifetime = p.units;
    p = study.switchList(roundTrip(p),'year1Dictation');
    assert.deepEqual(plain(p.deck),saved);
    assert.deepEqual(plain(p.learned),[first]);
    assert.deepEqual(plain(p.best),[]);
    p = study.switchList(roundTrip(study.resetDeck(p)),'regular');
    assert.deepEqual(plain(p.deck),plain(regular.deck));
    assert.deepEqual(plain(p.best),[34]);
    assert.deepEqual(plain(p.learned),['C001']);
    assert.equal(p.units,lifetime);
  });
  test('My list survives backups, switching, reordering, filters, edits and resets', () => {
    const ids = ['C001','V079','D109'];
    const original = study.mark(study.configureStudy(study.initialProgress(),quiz,'regular'),1);
    const custom = roundTrip(study.configureStudy(original,quiz,'custom',undefined,ids));
    assert.deepEqual(plain(symbols(custom.deck.queue)),['i','p','ʰ']);
    const listened = roundTrip(study.configureStudy(custom,listening));
    assert.deepEqual(plain(symbols(listened.deck.queue)),['i','p']);
    assert.deepEqual(plain(study.configureStudy(custom,quiz,'custom','vowel').deck.queue),['V079']);
    const half = study.mark(custom,.5);
    const away = roundTrip(study.configureStudy(half,quiz,'regular'));
    assert.deepEqual(plain(away.deck),plain(original.deck));
    const back = roundTrip(study.configureStudy(away,quiz,'custom',undefined,[...ids].reverse()));
    assert.deepEqual(plain(back.deck),plain(half.deck));
    for (const bad of [[],['wrong'],['C001','C001']]) {
      assert.equal(study.configureStudy(back,quiz,'custom',undefined,bad),back);
    }
    assert.equal(study.configureStudy(back,listening,'custom',undefined,['D109']),back);
    const updated = roundTrip(study.configureStudy(back,quiz,'custom',undefined,['D109']));
    assert.equal(updated.units,half.units);
    assert.equal(updated.deck.units,0);
    assert.deepEqual(plain(updated.deck.queue),['D109']);
    assert.equal(study.startActivity(updated,'daily'),updated);
    assert.deepEqual(plain(study.resetDeck(study.mark(updated,1)).deck.queue),['D109']);
    const invalid = JSON.parse(storage.encodeProgress(back));
    invalid.progress.customIds = ['C001'];
    assert.throws(()=>storage.decodeProgress(JSON.stringify(invalid)));
  });
  test('all quick lists respect exam and custom limits, including tricky and older cards', () => {
    const p = study.initialProgress();
    for (const id of ['C001','C003','C083']) {
      p.history[id] = {...study.blankHistory(),tried:true,misses:3,lastReviewed:study.dayNumber()-7};
    }
    const ids = ['C001','C002','C003'];
    for (const key of ['year1Dictation','year2Oral','year2Dictation','custom']) {
      const scope = key === 'custom' ? new Set(ids) : studyLists[key].ids;
      for (const type of Object.keys(study.activities)) {
        const temp = roundTrip(study.startActivity(p,type,key,ids));
        assert.equal(temp.list,key);
        assert.equal(temp.deck.activity,type);
        assert.ok(temp.deck.queue.length && temp.deck.queue.every(id=>scope.has(id)));
        if (type === 'practice') assert.deepEqual(plain(temp.deck.queue),['C001','C003']);
        if (type === 'forgotten') assert.deepEqual(plain(temp.deck.queue),['C001','C003']);
        if (type === 'weekly') assert.equal(temp.deck.queue.length,Math.min(10,scope.size));
        const resumed = roundTrip(study.finishActivity(temp));
        assert.deepEqual(plain(resumed.deck),plain(temp.paused));
      }
    }
  });
  test('preview.13 backups keep the saved exam when old challenges included unrelated symbols', () => {
    const p = study.configureStudy(study.initialProgress(),quiz,'year1Dictation');
    const prev = JSON.parse(storage.encodeProgress(study.startActivity(p,'weekly')));
    prev.version = 2;
    for(const key of ['lastVisit','visitRun','bestSessionUnits']) delete prev.progress[key];
    delete prev.progress.customIds;
    prev.progress.deck.queue[0] = 'C083';
    assert.deepEqual(plain(storage.decodeProgress(JSON.stringify(prev)).progress),plain(p));
  });
  test('preview.11 progress migrates with its paused deck intact, and invalid lists are rejected', () => {
    const p = study.startActivity(study.initialProgress(['C001'],[18.5]), 'daily');
    const old = JSON.parse(storage.encodeProgress(p));
    old.version = 1;
    old.progress.history.C001 = {self:'REMEMBERED',tried:false,correctRun:0,confusedWith:null};
    for(const key of ['lastVisit','visitRun','bestSessionUnits']) delete old.progress[key];
    delete old.progress.list;
    delete old.progress.savedLists;
    delete old.progress.customIds;
    assert.deepEqual(plain(storage.decodeProgress(JSON.stringify(old)).progress),plain(p));
    const active = study.switchList(study.switchList(p,'year1Dictation'),'year2Oral');
    const raw = storage.encodeProgress(active);
    for (const change of [
      s => { s.list = 'unknown'; },
      s => { s.deck.queue[0] = 'C083'; },
      s => { s.savedLists.year1Dictation.deck.queue[0] = 'D154'; },
      s => { s.savedLists.year1Dictation.learned = ['D154']; },
      s => { s.savedLists.year2Oral = s.savedLists.year1Dictation; },
      s => { s.savedLists.unexpected = s.savedLists.regular; },
      s => { s.savedLists.regular.note = 'unexpected field'; },
    ]) {
      const invalid = JSON.parse(raw);
      change(invalid.progress);
      assert.throws(() => storage.decodeProgress(JSON.stringify(invalid)), /valid IPA365/);
    }
  });
});

describe('Study dataset and keyboard coverage', () => {
  test('172 cards have unique, nonempty IDs and exact Unicode symbols', () => {
    assert.equal(ipaDataset.length, 172);
    assert.equal(byId.size, 172);
    assert.equal(new Set(ipaDataset.map(card => card.symbol)).size, 172);
    for (const card of ipaDataset) {
      assert.ok(card.id && card.symbol && card.label, card.id);
      assert.ok(['consonant', 'vowel', 'diacritic'].includes(card.category), card.id);
    }
    assert.deepEqual(plain(Object.fromEntries(['consonant', 'vowel', 'diacritic'].map(category => [
      category, ipaDataset.filter(card => card.category === category).length,
    ]))), { consonant: 83, vowel: 28, diacritic: 61 });
  });

  test('all 155 baseline IDs still identify exactly the same Unicode symbols', () => {
    assert.equal(Object.keys(baselineSymbols).length, 155);
    assert.equal(originalConsonants.length, 78);
    assert.equal(originalVowels.length, 28);
    for (const [id, symbol] of Object.entries(baselineSymbols)) {
      assert.equal(byId.get(id)?.symbol, symbol, `Saved progress must still identify ${id}`);
    }
    assert.deepEqual(plain(ipaDataset.map(card => card.id).sort()), Object.keys({ ...baselineSymbols, ...newToneSymbols, ...chartOnlySymbols }).sort());
  });

  test('requested tones and five promoted consonants enter the study deck, preserving the ejective mark', () => {
    assert.deepEqual(plain(Object.fromEntries(additionalToneCards.map(card => [card.id, card.symbol]))), newToneSymbols);
    assert.equal(additionalToneCards.length, 12);
    for (const [id, symbol] of Object.entries(newToneSymbols)) {
      assert.equal(byId.get(id)?.symbol, symbol);
      assert.equal(byId.get(id)?.category, 'diacritic');
    }
    for (const [id, symbol] of Object.entries(chartOnlySymbols)) {
      assert.equal(byId.get(id)?.symbol, symbol);
      assert.equal(byId.get(id)?.category, 'consonant');
    }
    assert.equal(byId.get('D138').symbol, 'ʼ');
    assert.equal(byId.get('D138').category, 'diacritic');
  });

  test('keyboard contains every study symbol, including all five promoted consonants', () => {
    const keys = new Set(Object.values(KEYBOARD_GROUPS).flat().map(symbol => symbol.replace(/^◌/, '')));
    for (const symbol of [...ipaDataset.map(card => card.symbol), ...Object.values(chartOnlySymbols)]) {
      assert.ok(keys.has(symbol), `Missing keyboard button: ${JSON.stringify(symbol)}`);
    }
    for (const [group, symbols] of Object.entries(KEYBOARD_GROUPS)) {
      assert.equal(new Set(symbols).size, symbols.length, `${group} has duplicate buttons`);
    }
  });

  test('rendered keyboard exposes mark-only tone/arrow and promoted consonant buttons', () => {
    for (const group of ['Consonants', 'Diacritics']) {
      const markup = render(IPAKeyboard, { value: '', onChange: noop, group, onGroupChange: noop });
      const required = group === 'Diacritics' ? Object.values(newToneSymbols) : Object.values(chartOnlySymbols);
      for (const symbol of required) assert.ok(markup.includes(`aria-label="Insert ${symbol}"`), symbol);
    }
  });
});

function decodeEntities(value) {
  return value.replace(/&#(?:x([0-9a-f]+)|(\d+));/gi, (_, hex, decimal) => String.fromCodePoint(parseInt(hex || decimal, hex ? 16 : 10)))
    .replace(/&quot;/g, '"').replace(/&#x27;|&apos;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}
const textContent = markup => decodeEntities(markup.replace(/<[^>]*>/g, ''));
const leafSpans = markup => [...markup.matchAll(/<span\b([^>]*)>([^<]*)<\/span>/g)]
  .map(match => ({ attributes: match[1], text: decodeEntities(match[2]) }));
const buttons = markup => [...markup.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)]
  .map(match => ({ attributes: match[1], content: match[2] }));

describe('Diacritic rendering contracts (React SSR, not visual font QA)', () => {
  test('all ten Chao tones/contours render grey a + dark actual mark in the IPA font', () => {
    for (const symbol of Object.values(newToneSymbols).slice(0, 10)) {
      const markup = render(DiacriticExample, { symbol });
      assert.match(markup, /class="[^"]*\bipa-font\b/);
      assert.equal(textContent(markup), `a${symbol}`);
      const spans = leafSpans(markup);
      assert.ok(spans.some(span => span.text === 'a' && /color:#cbd5e1(?:;|")/.test(span.attributes)), `Grey carrier: ${symbol}`);
      assert.ok(spans.some(span => span.text === symbol && /color:#1e293b(?:;|")/.test(span.attributes)), `Dark mark: ${symbol}`);
      assert.ok(!textContent(markup).includes('◌'));
    }
  });

  test('global rise/fall are standalone arrows with no illustrative vowel', () => {
    for (const symbol of ['↗', '↘']) {
      const markup = render(DiacriticExample, { symbol });
      assert.equal(textContent(markup), symbol);
      assert.match(markup, /class="[^"]*\bipa-font\b/);
      assert.doesNotMatch(markup, /color:#cbd5e1/);
    }
  });

  test('Doulos SIL is bundled and selected by the shared IPA font class', () => {
    const html = readSource('index.html');
    assert.match(html, /@font-face\s*\{[^}]*font-family:\s*['"]Doulos SIL['"]/);
    assert.match(html, /\.ipa-font\s*\{[^}]*font-family:\s*['"]Doulos SIL['"]/);
    assert.match(html, /url\(['"]\.\/fonts\/DoulosSIL-Regular\.woff2['"]\)/);
    const font = fs.readFileSync(path.join(ROOT, 'public/fonts/DoulosSIL-Regular.woff2'));
    assert.equal(font.subarray(0, 4).toString('ascii'), 'wOF2');
    assert.ok(font.length > 1000);
  });
});

function assertGrade(card, input, feature, score) {
  const result = gradeQuizAnswer(card, input, feature);
  assert.equal(result.score, score, `${card.id} ${feature}: ${JSON.stringify(input)}`);
  assert.equal(result.feedback, score === 1 ? 'correct' : score === 0.5 ? 'partial' : 'incorrect');
}

describe('Quiz grading', () => {
  test('schwa gets one star only for schwa, and half for four central unrounded neighbours', () => {
    for (const c of ipaDataset.filter(c => c.category === 'vowel')) {
      const score = c.symbol === 'ə' ? 1 : 'ɨɘɜɐ'.includes(c.symbol) ? .5 : 0;
      assertGrade(c,'ə',IPAFeature.SYMBOL,score);
      assertGrade(c,'ə',IPAFeature.LABEL,score);
      assertGrade(c,'Mid central unrounded vowel',IPAFeature.LABEL,score);
    }
  });
  test('all vowel pairs score on whole height, backness and rounding terms', () => {
    const vowels = ipaDataset.filter(c=>c.category==='vowel');
    for (const c of vowels) for (const other of vowels) {
      const terms = other.label.split(' ');
      const matches = c.label.split(' ').slice(0,3).filter((term,i)=>term===terms[i]).length;
      const score = matches === 3 ? 1 : matches === 2 ? .5 : 0;
      assertGrade(c,other.symbol,IPAFeature.SYMBOL,score);
      assertGrade(c,other.label.replaceAll('-',' '),IPAFeature.LABEL,score);
    }
  });
  test('no other sound can receive full credit, including a subset of a compound place or manner', () => {
    const sounds = ipaDataset.filter(c=>c.category!=='diacritic');
    for (const c of sounds) for (const other of sounds) if (other.id!==c.id) {
      assert.notEqual(gradeQuizAnswer(c,other.symbol,IPAFeature.SYMBOL).score,1,c.symbol+' vs '+other.symbol);
    }
    const card = symbol=>sounds.find(c=>c.symbol===symbol);
    assertGrade(card('ʌ'),'o',IPAFeature.SYMBOL,0);
    assertGrade(card('ʍ'),'x',IPAFeature.SYMBOL,.5);
    assertGrade(card('l'),'ɹ',IPAFeature.SYMBOL,.5);
    assertGrade(card('ɬ'),'ɮ',IPAFeature.SYMBOL,.5);
    assertGrade(card('ɘ'),'close mid central',IPAFeature.LABEL,.5);
    assertGrade(card('ɘ'),'close-mid central unrounded rounded',IPAFeature.LABEL,0);
  });
  test('every study symbol, including every new tone/arrow, earns one for an exact answer', () => {
    for (const card of ipaDataset) assertGrade(card, card.symbol, IPAFeature.SYMBOL, 1);
  });

  test('different new tones/arrows cannot earn full or partial marks through shared label words', () => {
    for (const card of additionalToneCards) {
      for (const other of additionalToneCards) {
        if (card.id !== other.id) assertGrade(card, other.symbol, IPAFeature.SYMBOL, 0);
      }
      assertGrade(card, `a${card.symbol}`, IPAFeature.SYMBOL, 0);
      assertGrade(card, card.label, IPAFeature.LABEL, 1);
    }
  });

  test('long and half-long marks remain distinct, not stripped into an empty exact match', () => {
    assertGrade(byId.get('D141'), 'ˑ', IPAFeature.SYMBOL, 0);
    assertGrade(byId.get('D142'), 'ː', IPAFeature.SYMBOL, 0);
    for (const id of ['D141', 'D142']) assertGrade(byId.get(id), '', IPAFeature.SYMBOL, 0);
  });

  test('aspiration ʰ is not normalised into ASCII h', () => {
    assertGrade(byId.get('D109'), 'ʰ', IPAFeature.SYMBOL, 1);
    assertGrade(byId.get('D109'), 'h', IPAFeature.SYMBOL, 0);
    assertGrade(byId.get('C047'), 'ʰ', IPAFeature.SYMBOL, 0);
  });

  test('the velar plosive remains ɡ, accepting ordinary keyboard g as equivalent', () => {
    assert.equal(byId.get('C010').symbol, 'ɡ');
    for (const input of ['ɡ', 'g', ' g ']) {
      assertGrade(byId.get('C010'), input, IPAFeature.SYMBOL, 1);
      assertGrade(byId.get('C010'), input, IPAFeature.LABEL, 1);
    }
  });

  test('all existing consonant/vowel labels still earn full credit', () => {
    for (const card of ipaDataset.filter(item => item.category !== 'diacritic')) {
      assertGrade(card, card.label, IPAFeature.LABEL, 1);
      assertGrade(card, card.symbol, IPAFeature.LABEL, 1);
    }
  });

  test('existing two-label partial credit is preserved for consonants and vowels', () => {
    for (const [target, answer] of [['C001', 'C002'], ['V079', 'V080'], ['V092', 'V093']]) {
      assertGrade(byId.get(target), byId.get(answer).symbol, IPAFeature.SYMBOL, 0.5);
      assertGrade(byId.get(target), byId.get(answer).label, IPAFeature.LABEL, 0.5);
      assertGrade(byId.get(target), byId.get(answer).symbol, IPAFeature.LABEL, 0.5);
    }
    assertGrade(byId.get('C001'), 'ɡ', IPAFeature.SYMBOL, 0);
    assertGrade(byId.get('V079'), 'p', IPAFeature.SYMBOL, 0);
  });

  test('supporting examples are not quiz targets and blank answers earn nothing', () => {
    const card = byId.get('C001');
    assertGrade(card, 'pat', IPAFeature.EXAMPLES, 0);
    for (const feature of [IPAFeature.SYMBOL, IPAFeature.LABEL]) assertGrade(card, '   ', feature, 0);
  });
});

function audioHarness({ immediate = false, throws = false } = {}) {
  const instances = [];
  const warnings = [];
  class FakeAudio {
    constructor(src) {
      if (throws) throw new Error('Audio constructor unavailable');
      this.src = src;
      this.currentTime = 0;
      this.paused = true;
      this.pauseCalls = 0;
      this.playCalls = 0;
      this.onended = null;
      instances.push(this);
    }
    play() {
      this.playCalls++;
      if (immediate) { this.paused = false; return Promise.resolve(); }
      return new Promise((resolve, reject) => {
        // Deliberately simulate a browser's late play completion after pause().
        this.resolvePlay = () => { this.paused = false; resolve(); };
        this.rejectPlay = () => reject(new Error('Playback blocked'));
      });
    }
    pause() { this.pauseCalls++; this.paused = true; }
  }
  const service = makeLoader({
    globals: { Audio: FakeAudio },
    logger: { ...console, warn: (...args) => warnings.push(args) },
  })('services/audioService.ts');
  return { service, instances, warnings };
}

describe('Bundled audio availability and URLs', () => {
  test('the voicing and rounding examples have no speakers or practice prompts', () => {
    const { WordExample } = load('components/PronunciationContent.tsx');
    for (const id of ['D108', 'D110', 'D111']) {
      const example = byId.get(id).examples[0];
      const html = render(WordExample, { example });
      assert.equal(example.recording, undefined);
      assert.equal(html.includes('With final voicing'), id === 'D108');
      assert.doesNotMatch(html, /Try the mark|Play word/);
    }
    assert.match(byId.get('D108').pronunciationTip,/hiz.*\[hɪz\]/);
    assert.match(render(WordExample, { example: byId.get('C001').examples[0] }), /Phonetically/);
  });

  test('word audio is credited, playable and independent of the symbol inventory', async () => {
    assert.ok(readSource('README.md').includes('(public/audio/words/credits.html)'));
    assert.doesNotMatch(readSource('App.tsx'),/words\/credits\.html|Word recording credits/i);
    const { service, instances } = audioHarness({ immediate: true });
    const credits = readSource('public/audio/words/credits.html');
    const examples = ipaDataset.flatMap(card => card.examples);
    const linked = examples.filter(e => e.recording);
    assert.equal(linked.length, 167);
    const noWordAudio = ipaDataset.filter(c => c.category !== 'diacritic' && !c.examples.some(e => e.recording));
    assert.deepEqual(plain(noWordAudio.map(c => c.symbol)), ['ⱱ', 'ʛ']);
    for (const card of noWordAudio) assert.ok(service.hasBundledAudio(card.id), card.id);
    assert.equal(linked.filter(e => e.source.startsWith('https://archive.phonetics.ucla.edu/')).length, 15);
    assert.equal(wordFilenames.length, 146);
    assert.deepEqual([...new Set(linked.map(e => e.recording))].sort(), wordFilenames);
    const creditRows = [...credits.matchAll(/<li id="([^"]+)">([\s\S]*?)<\/li>/g)];
    assert.deepEqual(creditRows.map(row => row[1]).sort(), wordFilenames);
    for (const [, file, entry] of creditRows) {
      assert.ok(entry.includes('href="' + file + '"'), file);
      if (entry.includes('UCLA Phonetics Lab Archive')) {
        assert.match(entry, /href="https:\/\/archive\.phonetics\.ucla\.edu\/Language\/\w+\/\w+_record_details\.html#\d+"/, file);
        assert.match(entry, /href="https:\/\/creativecommons\.org\/licenses\/by-nc\/2\.0\/"/, file);
        assert.match(entry, /href="https:\/\/zenodo\.org\/records\/\d+"/, file);
        assert.match(entry, /Word list entry \d+, excerpt [\d.]+–[\d.]+ s/, file);
      } else {
        assert.match(entry, /href="https:\/\/commons\.wikimedia\.org\/wiki\/File:/, file);
      }
      assert.match(entry, /creativecommons\.org|Public domain/, file);
    }
    for (const example of examples) {
      const file = service.wordRecordingFor(example);
      assert.equal(file, example.recording, example.word);
      if (!file) continue;
      assert.ok(credits.includes('id="' + file + '"'));
      assert.ok(fs.statSync(path.join(AUDIO_DIR, 'words', file)).size > 0);
      assert.ok(await service.playWord(example));
      assert.equal(instances.at(-1).src, './audio/words/' + file);
      assert.equal(instances.filter(a => !a.paused).length, 1);
    }
    assert.notEqual(service.wordRecordingFor(byId.get('V105').examples[0]), service.wordRecordingFor(byId.get('D118').examples[0]));
    assert.equal(service.hasBundledAudio('D118'), false);
  });

  test('shared English examples use one label and the British TRAP examples retain their accent', () => {
    const { service } = audioHarness();
    const { initialReview } = load('services/pronunciationReview.ts');
    const [spin, pin] = initialReview(byId.get('C001')).draft.examples;
    assert.deepEqual([spin.language, spin.word, spin.ipa, spin.phonetic], ['English','spin','/spɪn/','[spɪn]']);
    assert.deepEqual([pin.language, pin.word, pin.ipa, pin.phonetic], ['English','pin','/pɪn/','[pʰɪn]']);
    assert.ok(service.wordRecordingFor(spin) && service.wordRecordingFor(pin));
    assert.notEqual(service.wordRecordingFor(spin), service.wordRecordingFor(pin));
    assert.equal(service.wordRecordingFor(pin), byId.get('D109').examples[0].recording);
    const man = byId.get('C014').examples[0];
    assert.deepEqual([man.language, man.variety, man.word, man.ipa],
      ['British English','Standard Southern British English','man','/man/']);
    assert.ok(service.wordRecordingFor(man));
    assert.equal(service.wordRecordingFor({ ...man, ipa: '/mæn/' }), undefined);
    assert.equal(byId.get('V087').examples[0].ipa, '/bæt/');
    const english = ipaDataset.flatMap(card => card.examples).filter(e => e.language.endsWith('English'));
    assert.deepEqual(plain(english.filter(e => !e.recording).map(e => e.ipa)), ['/hɪs/']);
    assert.notEqual(byId.get('D177').examples[0].recording, byId.get('D178').examples[0].recording);
  });

  test('shorter language names in drafts keep the same word and transcription checks', () => {
    const { service } = audioHarness();
    for (const [id, language] of [['C012','Persian'], ['V101','Mandarin Chinese'], ['V102','French'], ['D167','Cantonese']]) {
      const example = byId.get(id).examples[0];
      const draft = { ...example, language, variety: undefined, recording: undefined };
      assert.equal(service.wordRecordingFor(draft), example.recording, id);
      assert.equal(service.wordRecordingFor({ ...draft, ipa: '/x/' }), undefined, id);
      assert.equal(service.wordRecordingFor({ ...draft, variety: 'another accent' }), undefined, id);
    }
  });

  test('the cards and audio review agree on language labels and linked recordings', () => {
    const inventory = JSON.parse(readSource('word-audio-review.html').split('id="records">')[1].split('</script>')[0]);
    const examples = ipaDataset.flatMap(card => card.examples.map((example, index) => ({
      slot: card.id + '_EG' + (index + 1), language: example.language,
      variety: example.variety || '', recording: example.recording || '',
    })));
    assert.deepEqual(inventory.entries.map(({slot, language, variety, recording}) =>
      ({slot, language, variety, recording})), plain(examples));
    assert.deepEqual([...new Set(examples.map(e => e.variety).filter(v => v.includes('Standard')))].sort(),
      ['Central Standard Swedish', 'Modern Standard Arabic', 'Standard Southern British English']);
    assert.equal(byId.get('C051').examples[0].variety, 'Netherlands');
  });

  test('review edits cannot play a stale clip or supply their own path', async () => {
    const { service, instances } = audioHarness({ immediate: true });
    const { initialReview } = load('services/pronunciationReview.ts');
    const example = initialReview(byId.get('V083')).draft.examples[1];
    assert.equal(example.recording, undefined);
    assert.ok(service.wordRecordingFor({...example, word:'café'.normalize('NFD'), meaning:'coffee'}));
    for (const edit of [{word:'pet'}, {ipa:'/ka/'}, {language:'English'}, {variety:'Canadian French'}, {phonetic:'[kafe]'}, {alternativeIPA:'/ka/'}]) {
      assert.equal(await service.playWord({...example,...edit,recording:'../C001.mp3'}), false);
    }
    assert.equal(instances.length, 0);
    const missing = makeLoader({globals:{__BUNDLED_WORD_FILES__:[]}})('services/audioService.ts');
    assert.equal(missing.wordRecordingFor(example), undefined);
  });

  test('switching between word and symbol audio cancels only the previous player', async () => {
    const { service, instances } = audioHarness({ immediate: true });
    const results = [];
    const done = failed => results.push(failed);
    const example = byId.get('V083').examples[1];
    await service.playWord(example, done);
    await service.playIPASound('V083','e');
    assert.equal(instances[0].paused, true);
    service.stopWord(done);
    assert.equal(instances[1].paused, false);
    await service.playWord(example, done);
    assert.equal(instances[1].paused, true);
    instances[0].onended();
    instances[2].onerror();
    await service.playWord(example, done);
    instances[3].onended();
    assert.deepEqual(results, [false,true,false]);
  });

  test('the 111 generated names match all actual C001–C083 and V079–V106 MP3s', () => {
    const expectedIds = [...sequence('C', 1, 83), ...sequence('V', 79, 106)];
    assert.equal(audioFilenames.length, 111);
    assert.deepEqual(audioFilenames, expectedIds.map(id => `${id}.mp3`).sort());
    const { hasBundledAudio } = audioHarness().service;
    for (const id of expectedIds) {
      assert.equal(hasBundledAudio(id), true, id);
      assert.equal(hasBundledAudio(` ${id.toLowerCase()} `), true, id);
      assert.ok(fs.statSync(path.join(AUDIO_DIR, `${id}.mp3`)).size > 0, id);
    }
    for (const card of ipaDataset.filter(item => item.category === 'diacritic')) {
      assert.equal(hasBundledAudio(card.id), false, card.id);
    }
    for (const id of ['', 'C000', 'C084', 'V107', 'D167', '__proto__', '../C001']) {
      assert.equal(hasBundledAudio(id), false, id);
    }
  });

  test('every recording uses a Pages-safe ./audio/ URL and never overlaps the previous recording', async () => {
    const { service, instances } = audioHarness({ immediate: true });
    for (const filename of audioFilenames) {
      const id = filename.slice(0, -4);
      assert.equal(await service.playIPASound(id, id), true);
      assert.equal(instances.at(-1).src, `./audio/${filename}`);
      assert.equal(instances.at(-1).playCalls, 1);
      assert.equal(instances.filter(audio => !audio.paused).length, 1);
    }
    service.stopIPASound();
    assert.ok(instances.every(audio => audio.paused));
  });

  test('Sound-prompt eligible study cards include all 111 consonants/vowels and exclude diacritics', () => {
    const { hasBundledAudio } = audioHarness().service;
    const eligible = ipaDataset.filter(card => hasBundledAudio(card.id));
    assert.equal(eligible.length, 111);
    assert.equal(eligible.filter(card => card.category === 'consonant').length, 83);
    assert.equal(eligible.filter(card => card.category === 'vowel').length, 28);
    assert.ok(eligible.every(card => card.category !== 'diacritic'));
  });
});

describe('Audio cancellation and failed-play races', () => {
  test('a canceled pending play cannot resume after explicit stop', async () => {
    const { service, instances } = audioHarness();
    const pending = service.playIPASound('C001', 'p');
    const audio = instances[0];
    audio.currentTime = 1.25;
    service.stopIPASound();
    assert.equal(audio.currentTime, 0);
    assert.equal(audio.paused, true);
    audio.resolvePlay();
    assert.equal(await pending, false);
    assert.equal(audio.paused, true, 'Late play() completion must be paused again');
    assert.ok(audio.pauseCalls >= 2);
  });

  test('late completion of an older request cannot pause or replace the new sound', async () => {
    const { service, instances } = audioHarness();
    const first = service.playIPASound('C001', 'p');
    const second = service.playIPASound('C002', 'b');
    assert.equal(instances[0].paused, true);
    instances[1].resolvePlay();
    assert.equal(await second, true);
    instances[0].resolvePlay();
    assert.equal(await first, false);
    assert.equal(instances[0].paused, true);
    assert.equal(instances[1].paused, false);
    instances[0].onended();
    service.stopIPASound();
    assert.equal(instances[1].paused, true, 'An old ended event must not detach the newer active sound');
  });

  test('unknown/diacritic requests stop existing audio but create no Audio object', async () => {
    const { service, instances } = audioHarness({ immediate: true });
    assert.equal(await service.playIPASound('C001', 'p'), true);
    assert.equal(await service.playIPASound('D167', '˥'), false);
    assert.equal(instances.length, 1);
    assert.equal(instances[0].paused, true);
    assert.equal(await service.playIPASound('missing', '?'), false);
    service.stopIPASound();
    service.stopIPASound();
  });

  test('a rejected old play promise does not clear newer playback or report a spurious failure', async () => {
    const { service, instances, warnings } = audioHarness();
    const first = service.playIPASound('C001', 'p');
    const second = service.playIPASound('C002', 'b');
    instances[1].resolvePlay();
    assert.equal(await second, true);
    instances[0].rejectPlay();
    assert.equal(await first, false);
    assert.equal(warnings.length, 0);
    service.stopIPASound();
    assert.equal(instances[1].paused, true);
  });

  test('current playback rejection/constructor errors return false without unhandled rejections', async () => {
    const { service, instances, warnings } = audioHarness();
    const pending = service.playIPASound('C001', 'p');
    instances[0].rejectPlay();
    assert.equal(await pending, false);
    assert.equal(warnings.length, 1);
    service.stopIPASound();
    const unavailable = audioHarness({ throws: true });
    assert.equal(await unavailable.service.playIPASound('C001', 'p'), false);
    assert.equal(unavailable.warnings.length, 1);
  });
});

function assertUnavailableAudio(markup) {
  const audioButtons = buttons(markup).filter(button => /aria-label="Audio not currently available\."/.test(button.attributes));
  assert.equal(audioButtons.length, 1, 'Exactly one unavailable speaker control');
  assert.match(audioButtons[0].attributes, /\bdisabled(?:="")?(?:\s|$)/);
  assert.match(audioButtons[0].attributes, /\btext-slate-400\b/);
  assert.match(audioButtons[0].attributes, /\bcursor-not-allowed\b/);
  const describedBy = audioButtons[0].attributes.match(/aria-describedby="([^"]+)"/);
  assert.ok(describedBy, 'Unavailable control must be associated with its note');
  const paragraphs = [...markup.matchAll(/<p\b([^>]*)>([\s\S]*?)<\/p>/g)];
  const note = paragraphs.find(match => match[1].includes(`id="${describedBy[1]}"`));
  assert.ok(note, 'Accessible description points to the rendered small print');
  assert.equal(textContent(note[2]), 'Audio not currently available.');
  assert.match(note[1], /\btext-xs\b/);
}

const cardProps = {
  data: byId.get('D167'), promptFeature: IPAFeature.SOUND, maskedFeature: IPAFeature.LABEL,
  isFlipped: false, onFlip: noop, isQuiz: false, userInput: '', setUserInput: noop,
  feedback: 'none', onSubmit: noop, keyboardGroup: 'Diacritics', onKeyboardGroupChange: noop,
};

describe('Unavailable speaker controls (real React SSR)', () => {
  test('every diacritic has a disabled speaker and exact small print in both AudioButton variants', () => {
    for (const data of ipaDataset.filter(card => card.category === 'diacritic')) {
      for (const folded of [false, true]) assertUnavailableAudio(render(AudioButton, { data, folded }));
    }
  });

  test('actual Flashcard SOUND content uses the disabled diacritic speaker', () => {
    assertUnavailableAudio(render(Flashcard, cardProps));
  });

  test('actual FoldedCard SOUND surface uses the disabled diacritic speaker', () => {
    // Put SOUND first: useEffect does not run during SSR to change the surface.
    assertUnavailableAudio(render(FoldedCard, {
      ...cardProps, features: [IPAFeature.SOUND, IPAFeature.SYMBOL, IPAFeature.LABEL],
    }));
  });

  test('available consonants/vowels keep enabled speaker controls without the unavailable note', () => {
    for (const data of ipaDataset.filter(card => card.category !== 'diacritic')) {
      for (const folded of [false, true]) {
        const markup = render(AudioButton, { data, folded });
        const controls = buttons(markup);
        assert.equal(controls.length, 1, data.id);
        assert.doesNotMatch(controls[0].attributes, /\bdisabled(?:=|\s|$)/, data.id);
        assert.ok(controls[0].attributes.includes(`aria-label="Play audio for ${data.symbol}"`), data.id);
        assert.doesNotMatch(markup, /Audio not currently available\./, data.id);
      }
    }
  });
});

describe('IPA chart data and initial server render', () => {
  const sounds = new Map(ipaDataset.map(sound => [sound.id, sound]));
  const symbol = id => sounds.get(id)?.symbol;

  test('promoted chart sounds resolve to shared study records and existing audio', () => {
    const { hasBundledAudio } = audioHarness().service;
    for (const id of Object.keys(chartOnlySymbols)) {
      const sound = byId.get(id);
      assert.ok(sound.label && sound.pronunciationTip, sound.id);
      assert.equal(hasBundledAudio(sound.id), true);
      assert.equal(sounds.get(sound.id), sound);
    }
  });

  test('pulmonic places, manners and sound pairs keep their chart order', () => {
    assert.deepEqual(plain(chart.pulmonicPlaces), [
      'Bilabial', 'Labiodental', 'Dental', 'Alveolar', 'Postalveolar',
      'Retroflex', 'Palatal', 'Velar', 'Uvular', 'Pharyngeal', 'Glottal',
    ]);
    assert.deepEqual(plain(chart.pulmonicRows.map(row => row.manner)), [
      'Plosive', 'Nasal', 'Trill', 'Tap or flap', 'Fricative',
      'Lateral fricative', 'Approximant', 'Lateral approximant',
    ]);
    const pairs = chart.pulmonicRows.map(row => row.cells.map(cell =>
      `${cell.place}${cell.span ? `+${cell.span}` : ''}:${symbol(cell.voiceless) || '-'}/${symbol(cell.voiced) || '-'}`,
    ).join(' '));
    assert.deepEqual(plain(pairs), [
      '0:p/b 1:-/- 2+3:t/d 5:ʈ/ɖ 6:c/ɟ 7:k/ɡ 8:q/ɢ 9:-/- 10:ʔ/-',
      '0:-/m 1:-/ɱ 2+3:-/n 5:-/ɳ 6:-/ɲ 7:-/ŋ 8:-/ɴ 9:-/- 10:-/-',
      '0:-/ʙ 1:-/- 2+3:-/r 5:-/- 6:-/- 7:-/- 8:-/ʀ 9:-/- 10:-/-',
      '0:-/- 1:-/ⱱ 2+3:-/ɾ 5:-/ɽ 6:-/- 7:-/- 8:-/- 9:-/- 10:-/-',
      '0:ɸ/β 1:f/v 2:θ/ð 3:s/z 4:ʃ/ʒ 5:ʂ/ʐ 6:ç/ʝ 7:x/ɣ 8:χ/ʁ 9:ħ/ʕ 10:h/ɦ',
      '0:-/- 1:-/- 2+3:ɬ/ɮ 5:-/- 6:-/- 7:-/- 8:-/- 9:-/- 10:-/-',
      '0:-/- 1:-/ʋ 2+3:-/ɹ 5:-/ɻ 6:-/j 7:-/ɰ 8:-/- 9:-/- 10:-/-',
      '0:-/- 1:-/- 2+3:-/l 5:-/ɭ 6:-/ʎ 7:-/ʟ 8:-/- 9:-/- 10:-/-',
    ]);
  });

  test('merged cells cover all 11 places, and impossible slots never contain sounds', () => {
    const ids = [];
    for (const row of chart.pulmonicRows) {
      let nextPlace = 0;
      for (const cell of row.cells) {
        assert.equal(cell.place, nextPlace, row.manner);
        const span = cell.span || 1;
        assert.ok(Number.isInteger(span) && span >= 1);
        nextPlace += span;
        assert.ok([undefined, 'both', 'voiceless', 'voiced'].includes(cell.impossible));
        if (cell.impossible === 'both' || cell.impossible === 'voiceless') assert.equal(cell.voiceless, undefined);
        if (cell.impossible === 'both' || cell.impossible === 'voiced') assert.equal(cell.voiced, undefined);
        for (const id of [cell.voiceless, cell.voiced].filter(Boolean)) {
          assert.ok(sounds.has(id), id);
          ids.push(id);
        }
      }
      assert.equal(nextPlace, 11, row.manner);
    }
    assert.deepEqual(ids.sort(), sequence('C', 1, 59));
    assert.equal(chart.pulmonicRows[0].cells.find(cell => cell.place === 1).impossible, undefined, 'A blank possible cell must not become a shaded impossible cell');
    assert.equal(chart.pulmonicRows[0].cells.find(cell => cell.place === 10).impossible, 'voiced');
    assert.equal(chart.pulmonicRows[1].cells.find(cell => cell.place === 10).impossible, 'both');
  });

  test('non-pulmonic columns preserve clicks, implosives and ejectives', () => {
    assert.deepEqual(plain(chart.nonPulmonicColumns), ['Clicks', 'Voiced implosives', 'Ejectives']);
    assert.deepEqual(plain(chart.nonPulmonicRows.map(row => row.map(entry => entry.id))), [
      ['C060', 'C065', 'D138'], ['C061', 'C066', 'C080'], ['C062', 'C067', 'C081'],
      ['C063', 'C068', 'C082'], ['C064', 'C069', 'C083'],
    ]);
    for (const row of chart.nonPulmonicRows) {
      for (const entry of row) assert.ok(sounds.has(entry.id) && entry.description, entry.id);
    }
  });

  test('vowel quadrilateral includes all 28 vowels once, with unrounded/rounded ordering', () => {
    const ids = chart.vowelPositions.flatMap(position => [...position.ids]);
    assert.equal(new Set(ids).size, 28);
    assert.deepEqual(plain(ids.sort()), sequence('V', 79, 106));
    for (const position of chart.vowelPositions) {
      assert.ok(Number.isFinite(position.x) && position.x > 0 && position.x < 100);
      assert.ok(Number.isFinite(position.y) && position.y > 0 && position.y < 100);
      assert.ok(position.ids.length === 1 || position.ids.length === 2);
      if (position.ids.length === 2) {
        const [left, right] = position.ids.map(id => sounds.get(id));
        assert.match(left.label, /\bunrounded\b/, left.id);
        assert.match(right.label, /\brounded\b/, right.id);
        assert.equal(left.label.replace('unrounded', 'rounded'), right.label);
      }
    }
  });

  test('vowel height labels and diagonal/front–central–back relationships remain meaningful', () => {
    const point = id => chart.vowelPositions.find(position => position.ids.includes(id));
    assert.deepEqual(plain(chart.vowelHeightLabels.map(height => height.label)), ['Close', 'Close-mid', 'Open-mid', 'Open']);
    for (const [index, id] of ['V079', 'V083', 'V085', 'V088'].entries()) {
      assert.equal(point(id).y, chart.vowelHeightLabels[index].y);
    }
    const front = ['V079', 'V083', 'V085', 'V088'].map(point);
    for (let index = 1; index < front.length; index++) {
      assert.ok(front[index].x > front[index - 1].x, 'Front edge slopes towards the centre');
      assert.ok(front[index].y > front[index - 1].y);
    }
    assert.ok(point('V079').x < point('V090').x && point('V090').x < point('V098').x);
    assert.equal(point('V098').x, point('V105').x, 'Back edge is vertical');
    assert.ok(point('V081').y > point('V079').y && point('V081').y < point('V083').y);
  });

  test('other symbols and tie-bar annotations resolve without borrowing study IDs', () => {
    const ids = chart.otherSymbolRows.flatMap(row => [row.left, ...row.right]).filter(Boolean);
    assert.deepEqual([...ids].sort(), [...sequence('C', 70, 79), 'D147A', 'D147B'].sort());
    for (const row of chart.otherSymbolRows) {
      assert.ok(sounds.has(row.left) && row.description, row.left);
      for (const id of row.right.filter(Boolean)) assert.ok(sounds.has(id), id);
    }
    for (const id of ['D138', 'D147A', 'D147B']) assert.ok(sounds.get(id)?.pronunciationTip);
    assert.match(chart.chartSource.url, /^https:\/\/www\.internationalphoneticassociation\.org\//);
    assert.equal(chart.chartSource.licenceUrl, 'https://creativecommons.org/licenses/by-sa/4.0/');
  });

  test('Chart SSR exposes four accessible section tabs, headers and real sound controls', () => {
    const { IPAChart } = load('components/IPAChart.tsx');
    const markup = render(IPAChart, {});
    const controls = buttons(markup);
    const tabs = controls.filter(button => /role="tab"/.test(button.attributes));
    assert.deepEqual(tabs.map(button => textContent(button.content)), ['Consonants', 'Vowels', 'Other symbols', 'Diacritics']);
    assert.equal(tabs.filter(button => /aria-selected="true"/.test(button.attributes)).length, 1);
    assert.match(markup, /role="tabpanel"/);
    for (const place of chart.pulmonicPlaces) assert.ok(textContent(markup).includes(place), place);
    for (const row of chart.pulmonicRows) assert.ok(textContent(markup).includes(row.manner), row.manner);
    const soundControls = controls.filter(button => /data-sound-id=/.test(button.attributes));
    assert.equal(soundControls.length, 74);
    for (const button of soundControls) {
      assert.match(button.attributes, /\bipa-font\b/);
      assert.match(button.attributes, /aria-label="[^"]+"/);
      assert.match(button.attributes, /aria-pressed="false"/);
    }
    const ejectiveMark = soundControls.find(button => /data-sound-id="D138"/.test(button.attributes));
    assert.match(ejectiveMark.attributes, /data-audio-available="false"/);
    assert.match(ejectiveMark.attributes, /Audio not currently available\./);
    assert.doesNotMatch(ejectiveMark.attributes, /\bdisabled(?:=|\s|$)/, 'Unavailable chart notation must remain selectable for its cue');
    assert.doesNotMatch(markup, /ipa-chart__detail/);
    assert.ok(soundControls.every(button => /aria-haspopup="dialog"/.test(button.attributes) && /aria-expanded="false"/.test(button.attributes)));
  });
});

describe('Shared pronunciation formatting and diacritic chart coverage', () => {
  const { pronunciationContent, splitAnnotatedText } = load('data/pronunciation.ts');
  const { PronunciationContent, WordExample } = load('components/PronunciationContent.tsx');

  test('ordinary slash prose stays prose while explicit IPA spans use Doulos', () => {
    const u = byId.get('V099');
    const content = pronunciationContent(u);
    assert.equal(content.tip.map(part => part.text).join(''), u.pronunciationTip);
    assert.deepEqual(plain(content.tip.filter(part => part.kind === 'ipa').map(part => part.text)), ['[w]', '/u/']);
    assert.ok(content.tip.some(part => part.kind === 'text' && part.text.includes('whistling/blowing')));
    const markup = render(PronunciationContent, { card: u });
    assert.ok(leafSpans(markup).filter(span => /ipa-font/.test(span.attributes)).every(span => !span.text.includes('blowing')));
    assert.equal(splitAnnotatedText('words/words and prose / more prose', []).length, 1);
  });

  test('one editable tip and one or two illustrated examples for each of the 172 cards', () => {
    for (const card of ipaDataset) {
      const { id, examples, pronunciationTip, tipReference } = card;
      const content = pronunciationContent(card);
      assert.ok(pronunciationTip && tipReference, id);
      assert.equal(content.tip.map(part => part.text).join(''), pronunciationTip, id);
      assert.ok(examples.length >= 1 && examples.length <= 2, id);
      assert.equal(content.examples, examples);
      const target = card.symbol.replace('˘', '\u0306').normalize('NFD');
      for (const example of examples) {
        for (const field of ['word', 'ipa', 'meaning', 'language', 'source']) assert.ok(example[field], id + ' ' + field);
        assert.match(example.ipa, /^\/[^/\[\]]+\/$/, id);
        assert.match(example.source, /^https:\/\//, id);
        if (example.phonetic) assert.match(example.phonetic, /^\[[^\[\]]+\]$/, id);
        assert.ok([example.ipa, example.phonetic || ''].some(value => value.normalize('NFD').includes(target)), id);
        const markup = render(WordExample, { example });
        assert.match(markup, /<em>/);
        assert.ok(textContent(markup).includes("'" + example.meaning + "'"), id);
        if (example.variety) assert.ok(textContent(markup).includes('(' + example.variety + ')'), id);
        assert.ok(textContent(markup).includes((example.variety ? '(' + example.variety + ')' : example.language) + ': '), id);
        assert.ok(leafSpans(markup).some(span => /ipa-font/.test(span.attributes) && span.text === example.ipa));
        assert.ok(!markup.includes(example.source));
      }
    }
  });

  test('the plosive contrasts have the right words, release details and recordings', () => {
    for (const [id, plainWord, aspiratedWord, stop] of [['C001','spin','pin','p'],['C003','star','tar','t'],['C009','skin','kin','k']]) {
      const [first, second] = byId.get(id).examples;
      assert.equal(first.word, plainWord);
      assert.equal(second.word, aspiratedWord);
      assert.ok(first.phonetic.startsWith('[s' + stop) && !first.phonetic.includes('ʰ'));
      assert.ok(second.phonetic.startsWith('[' + stop + 'ʰ'));
      assert.ok(first.recording && second.recording && first.recording !== second.recording);
    }
    for (const [id, word] of [['C002','beau'],['C004','dé'],['C010','goût']]) {
      const card = byId.get(id);
      const [e] = card.examples;
      assert.equal(e.language, 'French');
      assert.equal(e.word, word);
      assert.ok(e.recording);
      assert.match(card.pronunciationTip, /utterance-initial position.*between vowels/i);
    }
    assert.deepEqual(plain(byId.get('C003').examples.map(e => [e.ipa, e.phonetic])),
      [['/stɑr/', '[stɑ˞]'], ['/tɑr/', '[tʰɑ˞]']]);
    assert.equal(byId.get('C013').examples[0].ipa, '/saʔala/');
    assert.equal(byId.get('D127').examples[0].phonetic, '[bɛ̝t]');
    assert.equal(byId.get('D142').examples[0].phonetic, '[ˈemɑˑ]');
  });

  test('tone cards lead with the target notation and display the other as an equivalent', () => {
    for (let n = 0; n < 10; n++) {
      const a = byId.get('D' + (148 + n*2)).examples[0];
      const b = byId.get('D' + (167 + n)).examples[0];
      assert.equal(a.ipa, b.alternativeIPA);
      assert.equal(b.ipa, a.alternativeIPA);
      assert.equal(a.recording, b.recording);
      for (const example of [a, b]) {
        const text = textContent(render(WordExample, { example }));
        assert.ok(text.includes(example.ipa + ' or ' + example.alternativeIPA), text);
        assert.doesNotMatch(text, /Phonetically|Try the mark/);
        assert.ok(['Cantonese Chinese','Mandarin Chinese','English'].includes(example.language));
      }
    }
    const tangoa = byId.get('D121').examples[0];
    assert.ok(textContent(render(WordExample, { example:tangoa })).includes('/t̼et̼e/ or /p̼ep̼e/'));
  });

  test('bed has distinct British recordings and both French examples keep their audio', () => {
    const { service } = audioHarness();
    const { initialReview } = load('services/pronunciationReview.ts');
    const recordings = new Set();
    for (const [id, ipa, variety, french] of [['V083','/bed/','Received Pronunciation','café'],['V085','/bɛd/','Standard Southern British English','lait']]) {
      const [example, other] = initialReview(byId.get(id)).draft.examples;
      assert.deepEqual([example.language, example.word, example.ipa, example.variety], ['British English', 'bed', ipa, variety]);
      const file = service.wordRecordingFor(example);
      assert.ok(file?.startsWith(id + '_EG1-'));
      recordings.add(file);
      assert.equal(other.word, french);
      assert.ok(service.wordRecordingFor(other));
    }
    assert.equal(recordings.size, 2);
  });
  test('the aspiration example has both levels', () => {
    assert.equal(byId.get('D109').examples[0].phonetic, '[pʰɪn]');
  });

  test('reviewed tips explicitly tag phonetic demonstrations, including inside longer examples', () => {
    for (const id of ['C001','C002','C003','C004','C009','C010','C012','C013','C015','C061','C066','C068',
      'C080','C081','C082','V087','V088','V089','V095','V097','V098','V103','V104','V106']) {
      const {tip} = pronunciationContent(byId.get(id));
      const expected = byId.get(id).pronunciationTip.match(/\[[^\]]+\]|\/[^/\s]+\//gu) || [];
      const annotated = tip.filter(p=>p.kind==='ipa').map(p=>p.text);
      assert.ok(expected.length && expected.every(part => annotated.includes(part)), id);
    }
    assert.equal(byId.get('C012').examples[0].variety, undefined);
    assert.ok(byId.get('V095').tipIPA.includes('bɜːdz'));
  });

  test('only matched words offer a speaker and transient tooltips stay noninteractive', () => {
    const card = byId.get('V083');
    const markup = render(PronunciationContent, { card });
    assert.match(markup, /Play word café in French/);
    assert.match(markup, /Play word bed in British English/);
    assert.doesNotMatch(render(PronunciationContent, { card: byId.get('D108') }), /Play word hiss/);
    assert.doesNotMatch(render(PronunciationContent, { card, wordAudio:false }), /<button/);
    const props = { ...cardProps, data: card, promptFeature: IPAFeature.EXAMPLES, maskedFeature: IPAFeature.LABEL };
    assert.match(render(Flashcard, props), /Play word café/);
    assert.match(render(FoldedCard, { ...props, features:[IPAFeature.EXAMPLES, IPAFeature.SYMBOL, IPAFeature.LABEL] }), /Play word café/);
  });

  test('both card layouts render the same formatted example as the chart content', () => {
    const card = byId.get('V099');
    const common = textContent(render(PronunciationContent, { card }));
    const headings = render(PronunciationContent, { card }).match(/<h3\b/g);
    assert.equal(headings.length, 2);
    assert.match(common, /Tips.*Examples/);
    assert.doesNotMatch(common.split('Examples')[0], /vous|luna|Yorkshire boot/);
    const props = { ...cardProps, data: card, promptFeature: IPAFeature.EXAMPLES, maskedFeature: IPAFeature.LABEL };
    assert.ok(textContent(render(Flashcard, props)).includes(common));
    assert.ok(textContent(render(FoldedCard, { ...props, features: [IPAFeature.EXAMPLES, IPAFeature.SYMBOL, IPAFeature.LABEL] })).includes(common));
  });

  test('diacritic chart groups cover all 61 marks exactly once and none have audio', () => {
    const ids = [...chart.diacriticRows.flat().filter(Boolean), ...chart.additionalArticulationIds,
      ...chart.stressLengthIds, ...chart.toneRows.flat(), ...chart.intonationIds];
    assert.equal(ids.length, 61);
    assert.equal(new Set(ids).size, 61);
    assert.deepEqual([...ids].sort(), plain(ipaDataset.filter(card => card.category === 'diacritic').map(card => card.id).sort()));
    const { hasBundledAudio } = audioHarness().service;
    assert.ok(ids.every(id => !hasBundledAudio(id)));
  });

  test('keyboard buttons insert all five complete symbols at the selection, including ɧ', () => {
    let value;
    const keyboard = makeLoader({
      globals: { requestAnimationFrame: callback => callback() },
      externals: { react: { ...React, useRef: () => ({ current: null }) } },
    })('components/IPAKKeyboard.tsx').IPAKeyboard;
    const input = { selectionStart: 1, selectionEnd: 2, focus: noop, setSelectionRange: noop };
    const tree = keyboard({ value: 'abc', onChange: next => { value = next; }, inputRef: { current: input }, group: 'Consonants', onGroupChange: noop });
    const elements = [];
    const visit = node => {
      if (Array.isArray(node)) { node.forEach(visit); return; }
      if (!node || typeof node !== 'object') return;
      elements.push(node); visit(node.props?.children);
    };
    visit(tree);
    for (const symbol of Object.values(chartOnlySymbols)) {
      const button = elements.find(element => element.props?.['aria-label'] === `Insert ${symbol}`);
      assert.ok(button, symbol); button.props.onClick();
      assert.equal(value, `a${symbol}c`);
    }
  });

  test('both card layouts suppress the touch keyboard only for symbols and allow deletion without refocusing',()=>{
    const touch=makeLoader({globals:{window:{matchMedia:()=>({matches:true})},requestAnimationFrame:cb=>cb()}});
    const keyboard=touch('components/IPAKKeyboard.tsx');
    for (const component of ['Flashcard','FoldedCard']) {
      const card=touch('components/'+component+'.tsx')[component];
      const props={...cardProps,isQuiz:true,maskedFeature:IPAFeature.SYMBOL,promptFeature:IPAFeature.LABEL,
        features:[IPAFeature.SYMBOL,IPAFeature.LABEL,IPAFeature.SOUND]};
      const html=render(card,props);
      assert.match(html,/inputMode="none"/i);
      assert.match(html,/readonly/i);
      assert.match(html,/Delete last symbol/);
      const labels=render(card,{...props,maskedFeature:IPAFeature.LABEL,promptFeature:IPAFeature.SYMBOL,features:[IPAFeature.LABEL,IPAFeature.SYMBOL]});
      assert.match(labels,/<input/);
      assert.doesNotMatch(labels,/inputMode="none"|readonly|Delete last symbol/i);
    }
    const input={readOnly:true,selectionStart:2,selectionEnd:2,focus:()=>assert.fail('opened phone keyboard'),setSelectionRange:noop};
    let text='tʼ';
    const kb=keyboard.IPAKeyboard({value:text,onChange:v=>{text=v},group:'Consonants',inputRef:{current:input}});
    kb.props.children[0].props.children[1].props.onClick();
    assert.equal(text,'');
  });
  test('the mixed IPA label and quiz symbol inputs select the IPA font', () => {
    const { PronunciationLabel } = load('components/PronunciationContent.tsx');
    const label = render(PronunciationLabel, { card: byId.get('C079') });
    assert.deepEqual(leafSpans(label).filter(span => /ipa-font/.test(span.attributes)).map(span => span.text), ['ʃ', 'x']);
    const props = { ...cardProps, data: byId.get('C079'), promptFeature: IPAFeature.LABEL, maskedFeature: IPAFeature.SYMBOL, isQuiz: true };
    // SSR starts on surface zero; use the symbol surface for the masked input.
    for (const markup of [render(Flashcard, props), render(FoldedCard, { ...props, features: [IPAFeature.SYMBOL, IPAFeature.LABEL, IPAFeature.SOUND] })]) {
      assert.match(markup, /<input[^>]+class="[^"]*\bipa-font\b/);
    }
  });
});

describe('Author pronunciation review', () => {
  const memory = new Map();
  const store = {
    getItem: k => memory.get(k) ?? null,
    setItem: (k,v) => memory.set(k,v),
    removeItem: k => memory.delete(k),
  };
  const service = makeLoader({globals:{localStorage:store}})('services/pronunciationReview.ts');
  const { initialReview, storeReview, loadReviews, revise, changed, hasWork, exportReviews, problems, sourceUrl, reviewPrefix } = service;
  const e = byId.get('V083');
  const p = byId.get('C001');

  test('all original cards pass validation and start outside the export', () => {
    for (const card of ipaDataset) {
      const r = initialReview(card);
      assert.equal(hasWork(r),false);
      assert.deepEqual(plain(problems(card,r.draft)),[],card.id);
    }
    assert.equal(JSON.parse(exportReviews(ipaDataset,{})).changes.length,0);
  });
  test('removing inherited variety labels preserves notes, audio and custom edits on both example positions', () => {
    const { service: audio } = audioHarness();
    for (const [id, index] of [['V083',1],['C039',0],['V102',0]]) {
      const card = byId.get(id);
      const key = reviewPrefix + id;
      const original = initialReview(card).original;
      const example = original.examples[index];
      assert.equal(example.variety, undefined);
      example.variety = 'Standard ' + example.language;
      const record = {original, draft:plain(original), status:'approved', note:'Keep this note'};
      const raw = JSON.stringify(record);
      memory.set(key,raw);
      const r = loadReviews([card]).entries[id];
      assert.equal(r.status,'approved');
      assert.equal(r.note, record.note);
      assert.equal(changed(r), false);
      assert.equal(r.draft.examples[index].variety, undefined);
      assert.equal(audio.wordRecordingFor(r.draft.examples[index]),card.examples[index].recording);
      assert.equal(memory.get(key),raw);
      record.draft.examples[index].variety = 'Regional variety';
      record.draft.pronunciationTip = 'Author edit';
      record.status = 'pending';
      memory.set(key,JSON.stringify(record));
      assert.deepEqual(plain(loadReviews([card]).entries[id].draft),record.draft);
      const shortened = initialReview(card).draft;
      memory.set(key,JSON.stringify({original,draft:shortened,status:'pending',note:''}));
      assert.equal(loadReviews([card]).entries[id], undefined);
      memory.delete(key);
    }
  });
  test('merged reviews pick up source formatting and added examples without writing over drafts', () => {
    const original = {...initialReview(p).original, pronunciationTip:'Old tip',tipIPA:['[p]']};
    const draft = {...original, pronunciationTip:p.pronunciationTip};
    const key = reviewPrefix+p.id;
    const raw = JSON.stringify({original,draft,note:'Saved note',status:'pending'});
    memory.set(key,raw);
    const entry = loadReviews([p]).entries[p.id];
    assert.deepEqual(plain(entry.draft.tipIPA),plain(p.tipIPA));
    assert.equal(entry.note,'Saved note');
    assert.equal(memory.get(key),raw);
    memory.set(key,JSON.stringify({original,draft:{...draft,tipIPA:['[s]']},note:'',status:'pending'}));
    assert.deepEqual(plain(loadReviews([p]).entries[p.id].draft.tipIPA),['[s]']);
    memory.delete(key);
    const card = byId.get('D109');
    const single = initialReview(card).original;
    single.examples = single.examples.slice(0,1);
    const old = {...single,examples:[{...single.examples[0],language:'British English'}]};
    const k = reviewPrefix + card.id;
    memory.set(k,JSON.stringify({original:old,draft:single,note:'',status:'pending'}));
    assert.deepEqual(plain(loadReviews([card]).entries[card.id].draft.examples.map(e=>e.word)),['pin','pat']);
    memory.delete(k);
  });
  test('saved reviews pick up bed without losing notes, tip edits or custom examples', () => {
    for (const [id, ipa] of [['V083','/pet/'],['V085','/pɛt/']]) {
      const card = byId.get(id);
      const key = reviewPrefix + id;
      const original = initialReview(card).original;
      original.examples[0] = {...original.examples[0], word:'pet', ipa, meaning:'pet'};
      const saved = {original, draft:{...original, pronunciationTip:'Edited tip'}, status:'approved', note:'My note'};
      const raw = JSON.stringify(saved);
      memory.set(key,raw);
      const r = loadReviews([card]).entries[id];
      assert.equal(r.status,'pending');
      assert.equal(r.draft.pronunciationTip,'Edited tip');
      assert.equal(r.note,'My note');
      assert.equal(r.draft.examples[0].word,'bed');
      assert.equal(r.draft.examples[0].recording,undefined);
      assert.equal(memory.get(key),raw);
      const custom=JSON.parse(raw);
      custom.draft.examples[0].meaning='my own gloss';
      memory.set(key,JSON.stringify(custom));
      assert.deepEqual(plain(loadReviews([card]).entries[id].draft.examples),custom.draft.examples);
      memory.delete(key);
    }
  });
  test('a saved Cantonese draft can display both notations without overwriting the saved edit', () => {
    const card = byId.get('D148');
    const key = reviewPrefix + card.id;
    const original = initialReview(card).original;
    const old = { ...original.examples[0], language:'Chinese', variety:'Hong Kong Cantonese', ipa:'/siː˥/', phonetic:'[si̋ː]', alternativeIPA: undefined };
    original.examples = [old];
    const edit = { ...old, language:'Cantonese Chinese', variety:undefined, phonetic:undefined };
    const raw = JSON.stringify({original, draft:{ ...original, pronunciationTip:'My tip', examples:[edit] }, note:'mine',status:'pending'});
    memory.set(key, raw);
    const {draft, note} = loadReviews([card]).entries[card.id];
    assert.equal(draft.pronunciationTip, 'My tip');
    assert.equal(note, 'mine');
    assert.equal(draft.examples[0].language, 'Cantonese Chinese');
    assert.equal(draft.examples[0].alternativeIPA, '/siː˥/');
    assert.equal(memory.get(key), raw);
    const custom = JSON.parse(raw);
    custom.draft.examples[0].ipa = '/siː˥˧/';
    memory.set(key, JSON.stringify(custom));
    assert.equal(loadReviews([card]).entries[card.id].draft.examples[0].ipa, '/siː˥˧/');
    memory.delete(key);
  });
  test('changes and decisions survive a reload without changing a card or a neighbouring draft', () => {
    const original = JSON.stringify(e);
    const pending = revise({...initialReview(e),status:'approved'},{pronunciationTip:'Try [e].',tipIPA:['[e]']});
    assert.equal(pending.status,'pending');
    const draft = {...pending,note:'é ◌̩ ɡ',status:'revision'};
    storeReview(e.id,draft);
    storeReview(p.id,{...initialReview(p),status:'approved'});
    const {entries,errors} = loadReviews(ipaDataset);
    assert.equal(errors.length,0);
    assert.deepEqual(plain(entries[e.id]),plain(draft));
    assert.equal(changed(entries[e.id]),true);
    const {changes,version} = JSON.parse(exportReviews(ipaDataset,entries));
    assert.equal(version,VERSION);
    assert.equal(changes.length,2);
    const record = changes.find(x=>x.id===e.id);
    assert.equal(record.original.pronunciationTip,e.pronunciationTip);
    assert.equal(record.note,draft.note);
    assert.equal(record.draft.pronunciationTip,'Try [e].');
    assert.equal(record.status,'Needs revision');
    assert.equal(changes.find(x=>x.id===p.id).status,'Approved');
    assert.equal(JSON.stringify(e),original);
    assert.ok([...memory.keys()].every(k=>k.startsWith(reviewPrefix)));
    storeReview(e.id,initialReview(e));
    assert.equal(loadReviews(ipaDataset).entries[e.id],undefined);
    assert.equal(loadReviews(ipaDataset).entries[p.id].status,'approved');
  });
  test('keeps incomplete drafts, identifies invalid sources and protects earlier records', () => {
    const incomplete = revise(initialReview(e),{examples:[{...e.examples[0],ipa:'',source:'https://'}]});
    storeReview(e.id,incomplete);
    const bad = problems(e,loadReviews([e]).entries[e.id].draft);
    assert.ok(bad.some(s=>s.includes('broad IPA')));
    assert.ok(bad.some(s=>s.includes('HTTPS')));
    assert.ok(bad.some(s=>s.includes('target')));
    for (const link of ['javascript:alert(1)','http://example.com','https://name:pw@example.org','']) assert.equal(sourceUrl(link),null);
    assert.equal(sourceUrl('https://example.org/ə').hostname,'example.org');
    assert.ok(problems(e,{...incomplete.draft,examples:[]}).length);
    assert.ok(problems(e,{...incomplete.draft,examples:[{...e.examples[0],alternativeIPA:'[pet]'}]}).length);
    assert.ok(problems(e,{...incomplete.draft,examples:[{...e.examples[0],phoneticLabel:'Compare'}]}).length);
    assert.equal(loadReviews([{...p,pronunciationTip:'New source wording'}]).entries[p.id].status,'pending');
    memory.set(reviewPrefix + e.id,'{broken');
    const restored = loadReviews(ipaDataset);
    assert.deepEqual(plain(restored.errors),[e.id]);
    assert.equal(restored.entries[p.id].status,'approved');
    assert.equal(memory.get(reviewPrefix+e.id),'{broken');
  });
  test('the review page stays in development and editor contents never go into chart or study', () => {
    assert.match(readSource('index.tsx'),/import.meta.env.DEV && .*pronunciation-review/);
    assert.match(readSource('index.html'),/if \(!new URLSearchParams\(location.search\).has\('pronunciation-review'\)\)/);
    for(const path of ['components/IPAChart.tsx','components/Flashcard.tsx','components/FoldedCard.tsx','App.tsx'])
      assert.doesNotMatch(readSource(path),/pronunciationReview|reviewPrefix/);
    const markup = render(load('components/PronunciationReview.tsx').default,{});
    assert.match(markup, /review-page style-tag/);
    assert.match(markup, /data-layout="indent"/);
    for (const title of ['Indented','Left aligned','Centred','Inline']) assert.ok(markup.includes(title));
    for (const title of ['Export changes','Muted text','Outlined label','Caption line','Needs revision','Bold text','Approve','With word audio','Missing word audio'])
      assert.ok(markup.includes(title));
    assert.equal((markup.match(/<article /g)||[]).length,172);
  });
  test('each English example has both dictionary lookups and retains its own evidence and recording credit', () => {
    const markup = render(load('components/PronunciationReview.tsx').default, {});
    const articles = [...markup.matchAll(/<article [^>]*aria-label="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)];
    assert.equal(articles.length, ipaDataset.length);
    for (const [, id, html] of articles) {
      const examples = byId.get(id).examples;
      const rows = [...html.matchAll(/<li class="mt-1">([\s\S]*?)<\/li>/g)];
      assert.equal(rows.length, examples.length, id);
      examples.forEach((e,i) => {
        const row = rows[i][1];
        if (!['English','British English'].includes(e.language)) return;
        const key = e.word.toLowerCase().replace(/[!?.]+$/, '');
        const links = [...row.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
        for (const href of new Set([e.source, 'https://dictionary.cambridge.org/pronunciation/english/' + key,
          'https://en.wiktionary.org/wiki/' + key + '#English'])) {
          assert.equal(links.filter(url=>url===href).length, 1, id + ' ' + href);
        }
        assert.equal(links.some(url=>url.includes('audio/words/credits.html#')), !!e.recording, id);
      });
    }
  });
});

describe('Callout placement leaves the chart and navigation usable', () => {
  const { positionChartCallout } = load('services/chartCallout.ts');
  const intersects = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

  test('fits phone/tablet/desktop viewports without covering the selected symbol or navigation', () => {
    for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [1280, 900], [568, 320]]) {
      const navTop = height - 64;
      for (const x of [16, width / 2 - 22, width - 60]) {
        for (const y of [20, (navTop - 44) / 2, navTop - 60]) {
          const anchor = { left: x, right: x + 44, top: y, bottom: y + 44 };
          for (const naturalHeight of [130, 320, 650]) {
            const result = positionChartCallout(anchor, { left: 0, top: 0, width, height, bottomLimit: navTop }, naturalHeight);
            const rect = { left: result.left, right: result.left + result.width,
              top: result.top, bottom: result.top + Math.min(result.maxHeight, naturalHeight) };
            assert.ok(rect.left >= 12 && rect.right <= width - 12, JSON.stringify({ width, height, rect }));
            assert.ok(rect.top >= 12 && rect.bottom <= navTop - 12, JSON.stringify({ width, height, rect }));
            assert.equal(intersects(rect, anchor), false, JSON.stringify({ width, height, rect, anchor }));
            assert.ok(result.maxHeight > 0 && result.arrowOffset >= 20);
          }
        }
      }
    }
  });

  test('flips above a low symbol and keeps long mobile tips scrollable', () => {
    const result = positionChartCallout({ left: 250, right: 294, top: 420, bottom: 464 },
      { left: 0, top: 0, width: 320, height: 568, bottomLimit: 504 }, 800);
    assert.equal(result.placement, 'top');
    assert.ok(result.maxHeight < 800);
    assert.ok(result.left + result.width <= 308);
  });

  test('uses side space for a short landscape viewport', () => {
    const result = positionChartCallout({ left: 50, right: 94, top: 100, bottom: 144 },
      { left: 0, top: 0, width: 900, height: 320, bottomLimit: 256 }, 400);
    assert.equal(result.placement, 'right');
    assert.ok(result.left > 94);
  });

  test('accounts for an offset visual viewport when zoomed', () => {
    const result = positionChartCallout({ left: 150, right: 194, top: 200, bottom: 244 },
      { left: 100, top: 80, width: 320, height: 500, bottomLimit: 520 }, 250);
    assert.ok(result.left >= 112 && result.left + result.width <= 408);
    assert.ok(result.top >= 92 && result.top + Math.min(250, result.maxHeight) <= 508);
  });
});

describe('Hearts: local persistence and reliable synchronisation', () => {
  const { LikesClient, LIKES_STORAGE_KEY, normalizeLikesApiUrl } = makeLoader({ globals: { AbortController } })('services/likesService.ts');
  const id = '00000000-0000-4000-8000-000000000001';
  const otherId = '00000000-0000-4000-8000-000000000002';
  const reply = (total, mine) => ({ ok: true, headers: { get: () => null }, json: async () => ({ total, mine }) });
  function memory() {
    const values = new Map([['learned_map', '{"C001":"yes"}']]);
    return { values, getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  }
  function client(t, options = {}) {
    const storage = options.storage ?? memory();
    const instance = new LikesClient({ storage, idFactory: () => id, ...options });
    t.after(() => instance.stop());
    return { instance, storage };
  }
  const tap = (instance, times) => Promise.all(Array.from({ length: times }, () => instance.addHeart()));

  test('repeat taps persist across reloads without touching learning progress or inventing a shared total', async t => {
    const { instance, storage } = client(t);
    await tap(instance, 80);
    assert.equal(instance.getSnapshot().mine, 80);
    assert.equal(instance.getSnapshot().shared, null);
    assert.equal(instance.getSnapshot().status, 'local');
    assert.equal(storage.getItem('learned_map'), '{"C001":"yes"}');
    assert.equal(client(t, { storage }).instance.getSnapshot().mine, 80);
  });

  test('two tabs coordinate rapid clicks using the supplied browser lock', async t => {
    const storage = memory();
    let queue = Promise.resolve();
    let locks = 0;
    const withLock = task => { locks++; queue = queue.then(task); return queue; };
    const a = client(t, { storage, withLock }).instance;
    const b = client(t, { storage, withLock }).instance;
    const contributions = await Promise.all([tap(a, 50), tap(b, 50)]);
    a.reloadFromStorage(); b.reloadFromStorage();
    assert.equal(a.getSnapshot().mine, 100);
    assert.equal(b.getSnapshot().mine, 100);
    assert.equal(locks, 100);
    assert.deepEqual(contributions.flat().sort((x, y) => x - y), Array.from({ length: 100 }, (_, index) => index + 1));
  });

  test('a lost response leaves hearts queued and a retry sends the same cumulative count', async t => {
    let serverMine = 0;
    let loseResponse = true;
    const received = [];
    const fetcher = async (_url, options) => {
      const body = JSON.parse(options.body);
      received.push(body.count);
      serverMine = Math.max(serverMine, body.count);
      if (loseResponse) { loseResponse = false; throw new Error('Connection lost after save'); }
      return reply(10 + serverMine, serverMine);
    };
    const { instance, storage } = client(t, { apiUrl: 'https://hearts.example', fetcher });
    await tap(instance, 5);
    await instance.syncNow();
    assert.equal(instance.getSnapshot().pending, 5);
    assert.equal(instance.getSnapshot().status, 'offline');
    instance.stop();
    const reloaded = client(t, { storage, apiUrl: 'https://hearts.example', fetcher }).instance;
    await reloaded.syncNow();
    assert.deepEqual(received, [5, 5]);
    assert.equal(serverMine, 5);
    assert.equal(reloaded.getSnapshot().mine, 5);
    assert.equal(reloaded.getSnapshot().shared, 15);
    assert.equal(reloaded.getSnapshot().pending, 0);
  });

  test('large contributions are fully saved in bounded batches, not capped at 250', async t => {
    const received = [];
    const fetcher = async (_url, options) => {
      const count = JSON.parse(options.body).count;
      received.push(count);
      return reply(count + 7, count);
    };
    const { instance } = client(t, { apiUrl: 'https://hearts.example', fetcher });
    await tap(instance, 601);
    await instance.syncNow(); await instance.syncNow(); await instance.syncNow();
    assert.deepEqual(received, [250, 500, 601]);
    assert.equal(instance.getSnapshot().shared, 608);
    assert.equal(instance.getSnapshot().mine, 601);
    assert.equal(instance.getSnapshot().pending, 0);
  });

  test('an older read arriving after a save cannot lower either count or restore pending hearts', async t => {
    let finishRead;
    const fetcher = async (_url, options) => options.method === 'POST'
      ? reply(12, 2) : new Promise(resolve => { finishRead = resolve; });
    const { instance } = client(t, { apiUrl: 'https://hearts.example', fetcher });
    await tap(instance, 2);
    const reading = instance.refresh();
    await instance.syncNow();
    finishRead(reply(10, 0));
    await reading;
    assert.equal(instance.getSnapshot().shared, 12);
    assert.equal(instance.getSnapshot().mine, 2);
    assert.equal(instance.getSnapshot().pending, 0);
  });

  test('clearing site data during a save does not restore the old device identity or personal count', async t => {
    let finish;
    let sequence = 0;
    const { instance, storage } = client(t, {
      apiUrl: 'https://hearts.example', idFactory: () => sequence++ === 0 ? id : otherId,
      fetcher: async () => new Promise(resolve => { finish = resolve; }),
    });
    await tap(instance, 3);
    const saving = instance.syncNow();
    storage.values.delete(LIKES_STORAGE_KEY);
    instance.reloadFromStorage();
    finish(reply(3, 3)); await saving;
    assert.equal(instance.getSnapshot().mine, 0);
    assert.equal(JSON.parse(storage.getItem(LIKES_STORAGE_KEY)).id, otherId);
  });

  test('blocked storage and damaged JSON cannot break tapping', async t => {
    const blocked = client(t, { storage: { getItem: () => { throw new Error('Denied'); }, setItem: () => { throw new Error('Denied'); } } }).instance;
    await tap(blocked, 3);
    assert.equal(blocked.getSnapshot().mine, 3);
    assert.equal(blocked.getSnapshot().persistent, false);
    const storage = memory(); storage.setItem(LIKES_STORAGE_KEY, '{invalid');
    const repaired = client(t, { storage }).instance;
    await repaired.addHeart();
    assert.equal(repaired.getSnapshot().mine, 1);
    assert.equal(repaired.getSnapshot().persistent, true);
    assert.equal(JSON.parse(storage.getItem(LIKES_STORAGE_KEY)).mine, 1);
  });

  test('write-denied storage keeps subsequent hearts in memory instead of rereading stale values', async t => {
    const { instance } = client(t, { storage: { getItem: () => null, setItem: () => { throw new Error('Full'); } } });
    await tap(instance, 5);
    assert.equal(instance.getSnapshot().mine, 5);
    assert.equal(instance.getSnapshot().persistent, false);
  });

  test('invalid server replies do not acknowledge queued hearts', async t => {
    const { instance } = client(t, { apiUrl: 'https://hearts.example', fetcher: async () => reply(1, 20) });
    await tap(instance, 2); await instance.syncNow();
    assert.equal(instance.getSnapshot().pending, 2);
    assert.equal(instance.getSnapshot().shared, null);
    assert.equal(instance.getSnapshot().status, 'offline');
  });

  test('server retry delays replace an already queued burst timer', async t => {
    const timers = new Map();
    let sequence = 0;
    const { LikesClient: TimedClient } = makeLoader({ globals: {
      AbortController,
      setTimeout: (callback, delay) => { const handle = ++sequence; timers.set(handle, { callback, delay }); return handle; },
      clearTimeout: handle => timers.delete(handle),
    } })('services/likesService.ts');
    const instance = new TimedClient({
      apiUrl: 'https://hearts.example', storage: memory(), idFactory: () => id,
      fetcher: async () => ({ ok: false, headers: { get: () => '60' } }),
    });
    t.after(() => instance.stop());
    await instance.addHeart();
    assert.deepEqual([...timers.values()].map(timer => timer.delay), [750]);
    await instance.syncNow();
    assert.deepEqual([...timers.values()].map(timer => timer.delay), [60000]);
    assert.equal(instance.getSnapshot().pending, 1);
  });

  test('configuration accepts HTTPS and local development URLs without credentials or query strings', () => {
    assert.equal(normalizeLikesApiUrl('https://counter.example/'), 'https://counter.example');
    assert.equal(normalizeLikesApiUrl('http://127.0.0.1:8787'), 'http://127.0.0.1:8787');
    for (const value of ['', 'javascript:alert(1)', 'http://public.example', 'https://name:secret@example.com', 'https://example.com/?token=x', 'https://example.com/path']) {
      assert.equal(normalizeLikesApiUrl(value), '', value);
    }
  });

  test('widget SSR has an accessible repeatable heart button and an honest unknown community count', () => {
    const { LikesWidget } = load('components/LikesWidget.tsx');
    const html = render(LikesWidget, {});
    assert.match(html, /aria-label="Give IPA365 a heart"/);
    assert.match(html, /role="status"/);
    assert.doesNotMatch(html, /Tap as often|Saved here|shared counter not connected/i);
    assert.match(html, /data-heart-count="shared"[^>]*>—/);
    assert.match(html, /data-heart-count="mine">0/);
    assert.doesNotMatch(html, /role="dialog"/);
  });
});

describe('Heart reactions and surprise timing', () => {
  const { HeartReactionPicker, EMOJI_REACTIONS, HEART_SURPRISE_MS } = load('services/heartReactions.ts');

  test('62 unique emojis include all 40 additions and exhaust each shuffled bag without consecutive repeats', () => {
    const additions = '🐱 🐶 🐰 🐼 🦊 🐨 🐸 🐥 🐧 🦉 🐝 🐞 🐢 🐬 🐳 🦄 🐙 🦭 🦦 🦔 🌸 🌼 🌻 🌺 🌷 🍀 🌿 🍒 🍓 🍉 🚀 🪐 🌙 ☀️ 🌞 🌠 🫶 💝 🎈 🎊'.split(' ');
    assert.equal(EMOJI_REACTIONS.length, 62);
    assert.equal(new Set(EMOJI_REACTIONS).size, 62);
    for (const emoji of additions) assert.ok(EMOJI_REACTIONS.includes(emoji), emoji);
    for (const [caseIndex, random] of [() => 0, () => .999999, (() => {
      let seed = 42;
      return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
    })()].entries()) {
      const picker = new HeartReactionPicker(random);
      let previous;
      const batches = [];
      for (let batch = 0; batch < 10; batch++) {
        const emojis = Array.from({ length: 62 }, (_, index) => {
          const emoji = picker.next(batch * 62 + index + 1, 0).emoji;
          assert.notEqual(emoji, previous);
          previous = emoji;
          return emoji;
        });
        assert.deepEqual([...emojis].sort(), [...EMOJI_REACTIONS].sort());
        batches.push(emojis.join(' '));
      }
      if (caseIndex === 2) assert.ok(new Set(batches).size > 1);
    }
  });

  test('random surprise probability is one in twelve, with no chance draws during cooldown', () => {
    let draws = [];
    const picker = new HeartReactionPicker(() => draws.shift() ?? .5);
    assert.equal(picker.next(1, 0).surprise, undefined); // Prime the shuffled bag.
    draws = [1 / 12, 0];
    assert.equal(picker.next(2, 0).surprise, undefined); // Boundary is excluded.
    draws = [1 / 12 - .000001, 0];
    assert.equal(picker.next(3, 100).surprise.kind, 'constellation');
    draws = [0, .5];
    assert.equal(picker.next(4, 10_099).surprise, undefined);
    assert.equal(draws.length, 2);
    assert.equal(picker.next(5, 10_100).surprise.kind, 'butterfly');
    draws = [0, .999999];
    assert.equal(picker.next(6, 20_100).surprise.kind, 'golden');
  });

  test('future milestones override cooldown, while old or repeated counts never replay them', () => {
    const picker = new HeartReactionPicker(() => 0);
    assert.equal(picker.next(49, 0).surprise.kind, 'constellation');
    assert.deepEqual(plain(picker.next(50, 1).surprise), { kind: 'milestone', count: 50 });
    assert.equal(picker.next(50, 20_000).surprise, undefined);
    assert.equal(picker.next(49, 20_001).surprise, undefined);
    assert.equal(picker.next(51, 9999).surprise, undefined);
    assert.equal(picker.next(100, 10_000).surprise.kind, 'milestone');
    assert.equal(picker.next(101, 19_999).surprise, undefined);
    assert.equal(picker.next(200, 20_000).surprise.kind, 'milestone');
    const reopened = new HeartReactionPicker(() => .5);
    assert.equal(reopened.next(201, 0).surprise, undefined);
    assert.equal(HEART_SURPRISE_MS, 2000);
  });

  test('all four surprise scenes render as decorative content without controls or dialogs', () => {
    const { HeartSurprise } = load('components/HeartSurprise.tsx');
    for (const kind of ['constellation', 'butterfly', 'golden', 'milestone']) {
      const html = render(HeartSurprise, { surprise: { kind, count: 200 } });
      assert.match(html, new RegExp(`likes-widget__surprise--${kind}`));
      assert.match(html, /aria-hidden="true"/);
      assert.doesNotMatch(html, /<button|role="dialog"|<audio/);
      if (kind === 'milestone') assert.match(html, /200 hearts from you!/);
      if (kind === 'constellation') assert.match(html, /ipa-font/);
    }
  });

  test('rapid real taps keep exact counts, replace/expire surprises, and clear timers and listeners on unmount', async () => {
    const { LikesClient, LIKES_STORAGE_KEY } = makeLoader({ globals: { AbortController } })('services/likesService.ts');
    const values = new Map([[LIKES_STORAGE_KEY, JSON.stringify({ version: 1,
      id: '00000000-0000-4000-8000-000000000001', mine: 49, confirmed: 0, shared: null })]]);
    const client = new LikesClient({ storage: { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) } });
    const scheduled = new Map();
    const listeners = new Set();
    const analyticsEvents = [];
    let clock = 0, timerId = 0, cursor = 0, firstRender = true, tree;
    const slots = [], effects = [], cleanups = [];
    const events = { addEventListener: (_name, fn) => listeners.add(fn), removeEventListener: (_name, fn) => listeners.delete(fn) };
    const hooks = {
      ...React,
      useState(initial) {
        const slot = cursor++;
        if (firstRender) slots[slot] = typeof initial === 'function' ? initial() : initial;
        return [slots[slot], update => { slots[slot] = typeof update === 'function' ? update(slots[slot]) : update; rerender(); }];
      },
      useRef(initial) { const slot = cursor++; if (firstRender) slots[slot] = { current: initial }; return slots[slot]; },
      useEffect(effect) { cursor++; if (firstRender) effects.push(effect); },
    };
    const localLoad = makeLoader({ globals: { window: { ...events, location: { hostname: 'congzhang365.github.io' },
      gtag: (...args) => analyticsEvents.push(plain(args)) }, document: { ...events, visibilityState: 'visible' },
      performance: { now: () => clock },
      setTimeout: (callback, delay) => { const id = ++timerId; scheduled.set(id, { callback, at: clock + delay }); return id; },
      clearTimeout: id => scheduled.delete(id),
    }, externals: { react: hooks, '../services/likesService': { createBrowserLikesClient: () => client, LIKES_STORAGE_KEY } } });
    const { LikesWidget } = localLoad('components/LikesWidget.tsx');
    function rerender() { cursor = 0; tree = LikesWidget({}); firstRender = false; }
    function elements(value) {
      if (Array.isArray(value)) return value.flatMap(elements);
      return React.isValidElement(value) ? [value, ...elements(value.props.children)] : [];
    }
    function advance(milliseconds) {
      clock += milliseconds;
      for (const [id, task] of [...scheduled]) if (task.at <= clock) { scheduled.delete(id); task.callback(); }
    }
    async function taps(times) {
      const button = elements(tree).find(element => element.type === 'button');
      for (let index = 0; index < times; index++) button.props.onClick();
      for (let turn = 0; turn < 12; turn++) await Promise.resolve();
    }
    const scene = () => elements(tree).find(element => typeof element.type === 'function' && element.props.surprise)?.props.surprise;
    rerender();
    for (const effect of effects) cleanups.push(effect());
    assert.equal(scene(), undefined); // Stored hearts do not trigger a celebration.
    assert.equal(analyticsEvents.length, 0);
    await taps(1);
    assert.equal(client.getSnapshot().mine, 50);
    assert.equal(analyticsEvents.length, 1);
    assert.equal(scene().kind, 'milestone');
    advance(1999);
    assert.equal(scene().count, 50);
    await taps(50);
    assert.equal(client.getSnapshot().mine, 100);
    assert.equal(scene().count, 100); // New milestone replaces the old timer.
    advance(1);
    assert.equal(scene().count, 100);
    advance(1999);
    assert.equal(scene(), undefined);
    await taps(100);
    assert.equal(client.getSnapshot().mine, 200);
    assert.equal(scene().count, 200);
    assert.equal(analyticsEvents.length, 151); // One event for each real tap, not each render.
    client.reloadFromStorage();
    await client.refresh();
    assert.equal(analyticsEvents.length, 151); // Reads/syncs do not replay historical hearts.
    for (const event of analyticsEvents) assert.deepEqual(event, ['event', 'heart_click', { send_to: 'G-J1RX1HY0G9' }]);
    const reactions = elements(tree).filter(element => element.props.className === 'likes-widget__reaction-count');
    assert.deepEqual(reactions.map(element => element.props.children.join('').replace(/\D/g, '')), Array.from({ length: 10 }, (_, index) => String(191 + index)));
    assert.ok(scheduled.size > 0);
    for (const cleanup of cleanups) cleanup?.();
    client.stop();
    assert.equal(scheduled.size, 0);
    assert.equal(listeners.size, 0);
    assert.equal(JSON.parse(values.get(LIKES_STORAGE_KEY)).mine, 200);
  });
});

describe('Google Analytics heart events', () => {
  test('uses the existing stream and sends only the heart event and its destination', () => {
    const sent = [];
    const analytics = makeLoader({ globals: { window: { location: { hostname: 'congzhang365.github.io' }, gtag: (...args) => sent.push(plain(args)) } } })('services/analytics.ts');
    assert.ok(readSource('index.html').includes(`gtag('config', '${analytics.GOOGLE_ANALYTICS_ID}')`));
    analytics.trackHeartClick(); analytics.trackHeartClick();
    assert.deepEqual(sent, Array.from({ length: 2 }, () => ['event', 'heart_click', { send_to: 'G-J1RX1HY0G9' }]));
  });

  test('does not report development, local preview hosts, other hosts or server rendering', () => {
    const sent = [];
    const gtag = (...args) => sent.push(args);
    for (const hostname of ['localhost', '127.0.0.1', '[::1]', '192.168.1.2', 'example.com']) {
      makeLoader({ globals: { window: { location: { hostname }, gtag } } })('services/analytics.ts').trackHeartClick();
    }
    makeLoader({ env: { DEV: true, PROD: false }, globals: { window: { location: { hostname: 'congzhang365.github.io' }, gtag } } })('services/analytics.ts').trackHeartClick();
    assert.doesNotThrow(() => load('services/analytics.ts').trackHeartClick());
    assert.equal(sent.length, 0);
  });

  test('missing, blocked or throwing Google tags never interrupt a heart handler', () => {
    for (const gtag of [undefined, 'blocked', () => { throw new Error('Analytics unavailable'); }]) {
      const { trackHeartClick } = makeLoader({ globals: { window: { location: { hostname: 'congzhang365.github.io' }, gtag } } })('services/analytics.ts');
      assert.doesNotThrow(trackHeartClick);
    }
  });
});

describe('Read-only production configuration checks', () => {
  test('version and generated audio definitions agree with the production Vite configuration', () => {
    // Capture plugin options instead of starting Vite or importing its ESM plugins.
    const config = makeLoader({ externals: {
      vite: { defineConfig: value => value },
      '@vitejs/plugin-react': () => ({ name: 'test-react-plugin' }),
      'vite-plugin-pwa': { VitePWA: options => ({ name: 'test-pwa-plugin', options }) },
    } })('vite.config.ts').default;
    const lock = JSON.parse(readSource('package-lock.json'));
    assert.equal(lock.version, VERSION);
    assert.equal(lock.packages[''].version, VERSION);
    assert.ok(readSource('README.md').includes('v'+VERSION));
    assert.ok(readSource('CHANGELOG.md').includes('## '+VERSION+' '));
    assert.equal(JSON.parse(config.define.__APP_VERSION__), VERSION);
    assert.deepEqual(JSON.parse(config.define.__BUNDLED_AUDIO_FILES__), audioFilenames);
    assert.deepEqual(JSON.parse(config.define.__BUNDLED_WORD_FILES__), wordFilenames);
    assert.equal(config.base, './');
    assert.equal(config.build.outDir, 'dist');
    const { options } = config.plugins.find(plugin => plugin.name === 'test-pwa-plugin');
    assert.equal(options.registerType, 'autoUpdate');
    assert.equal(options.workbox.cleanupOutdatedCaches, true);
    for (const name of ['id', 'start_url', 'scope']) assert.equal(options.manifest[name], './');
    for (const icon of options.manifest.icons) {
      assert.ok(fs.existsSync(path.resolve(ROOT, 'public', icon.src)), icon.src);
    }
    const rule = options.workbox.runtimeCaching.find(item => item.urlPattern.test('/IPA_flashcard/audio/C083.mp3'));
    assert.ok(rule, 'New consonant names must match the audio cache rule');
    assert.equal(rule.handler, 'CacheFirst');
    assert.ok(rule.options.expiration.maxEntries >= audioFilenames.length + wordFilenames.length);
    assert.ok(options.workbox.runtimeCaching.some(item => item.urlPattern.test('/IPA_flashcard/fonts/DoulosSIL-Regular.woff2')));
  });
});
