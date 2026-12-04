'use strict';
/* Päevik – iPhone'i versioon (avakuvale lisatav veebirakendus).
   Tehtud prototüübist („Päevik prototüüp“, seisuga 4.12.2026 11:07): sama rakendus, aga ainult mobiilivaade täisekraanil,
   ilma tahvli ja peegelduseta. Ajalugu algab tühjalt, kolm näidiskava jäävad alles (neid võib muuta või kustutada).
   Andmed on ainult selles telefonis (localStorage). sw.js salvestab rakenduse failid telefoni, nii et internetti pole vaja.
   Kõik kasutajaliidese tekstid on sõnastikus L (et / en). */
(function () {
  // ---------------------------------------------------------------- konstandid
  const STORE_KEY = 'paevik-iphone-data';
  const THEME_KEY = 'paevik-iphone-theme';
  const REST_SEC = 90;
  const DAY_MS = 864e5;
  const LANGS = ['et', 'en'];
  const THEMES = ['system', 'light', 'dark'];
  const MAX_NAME = 40;

  // ---------------------------------------------------------------- tekstid (eesti / inglise)
  const L = {
    et: {
      locale: 'et-EE',
      months: ['jaan', 'veebr', 'märts', 'apr', 'mai', 'juuni', 'juuli', 'aug', 'sept', 'okt', 'nov', 'dets'],
      wd: ['E', 'T', 'K', 'N', 'R', 'L', 'P'],
      dShort: (d, m) => `${d}. ${m}`,
      range: (a, b, m) => `${a}.–${b}. ${m}`,
      today: 'Täna',
      yesterday: 'Eile',

      'shell.title': 'Päevik',
      'shell.proto': 'Prototüüp',
      'shell.mirror': 'Peegelda mobiili tegevus tahvlile',
      'shell.reset': 'Lähtesta demoandmed',
      'shell.resetConfirm': 'Kas lähtestada demoandmed? Sinu kavad ja trennid asendatakse näidistega.',
      'shell.phone': 'Mobiil',
      'shell.phoneHint': 'Kliki ja keri siin',
      'shell.tablet': 'Tahvelarvuti',
      'shell.tabletHint': 'Peegeldab mobiili',

      'tab.trenn': 'Trenn',
      'tab.ajalugu': 'Ajalugu',
      'tab.areng': 'Areng',

      setsN: (n) => (n === 1 ? '1 seeria' : `${n} seeriat`),
      repsN: (n) => (n === 1 ? '1 kordus' : `${n} kordust`),
      repsList: (s) => `${s} kordust`,
      workoutsN: (n) => (n === 1 ? '1 trenn' : `${n} trenni`),
      back: 'Tagasi',
      close: 'Sulge',
      save: 'Salvesta',
      all: 'Kõik',
      freeWorkout: 'Vaba trenn',
      setN: (n) => `${n}. seeria`,
      duration: 'Kestus',
      sets: 'Seeriat',
      volume: 'Maht',
      unitReps: 'kordust',

      'train.title': 'Trenn',
      streak: (n) => `${n} ${n === 1 ? 'nädal' : 'nädalat'} järjest`,
      thisWeek: (c) => `See nädal: ${c === 1 ? '1 trenn' : `${c} trenni`}`,
      'pre.title': 'Minu kavad',
      'pre.new': 'Uus kava',
      'pre.start': 'Alusta',
      'pre.editAria': (name) => `Muuda kava „${name}“`,
      'pre.exCount': (n) => (n === 1 ? '1 harjutus' : `${n} harjutust`),
      'pre.last': (rel) => `viimati ${rel.toLowerCase()}`,
      'pre.never': 'pole veel tehtud',
      'pre.more': (n) => `+${n} veel`,
      'pre.empty': 'Sul pole veel ühtegi kava',
      'pre.emptyText': 'Kava on sinu oma trennipäev, näiteks „Jalapäev“, koos harjutustega, mida sel päeval teed.',
      'pre.createFirst': 'Loo esimene kava',
      emptyWorkout: 'Alusta tühja trenni',
      recent: 'Viimased trennid',

      'ed.newTitle': 'Uus kava',
      'ed.editTitle': 'Muuda kava',
      'ed.name': 'Kava nimi',
      'ed.namePh': 'nt Jalapäev',
      'ed.exercises': 'Harjutused',
      'ed.exPh': 'Harjutuse nimi, nt Kükk',
      'ed.exAria': (n) => `${n}. harjutuse nimi`,
      'ed.sets': 'Seeriad',
      'ed.reps': 'Kordused',
      'ed.addEx': 'Lisa harjutus',
      'ed.quick': 'Kiirvalik',
      'ed.remove': (name) => `Eemalda ${name}`,
      'ed.delete': 'Kustuta kava',
      'ed.noEx': 'Lisa vähemalt üks harjutus.',

      'del.title': (name) => `Kas kustutada „${name}“?`,
      'del.text': 'Kava kaob, aga juba tehtud trennid jäävad ajalukku alles.',
      'del.confirm': 'Kustuta kava',
      'del.keep': 'Jäta alles',

      'hist.title': 'Ajalugu',
      'hist.sub': (n, v, u) => `${n} trenni · kokku ${v} ${u} tõstetud`,
      'hist.thisWeek': 'See nädal',
      'hist.lastWeek': 'Eelmine nädal',
      'hist.empty': 'Ajalugu on tühi',
      'hist.emptySub': 'Esimene trenn ilmub siia kohe pärast lõpetamist.',
      'hist.workout': 'Trenn',
      'hist.notFound': 'Trenni ei leitud.',

      'prog.title': 'Areng',
      'prog.workouts': 'Trenni kokku',
      'prog.lifted': 'Tõstetud',
      'prog.streak': 'Nädalat järjest',
      'prog.heaviest': 'suurim raskus',
      'prog.bestReps': 'parim seeria',
      'prog.inWeeks': (n) => `${n} nädalaga`,
      'prog.chart': 'Arengugraafik',
      'prog.chartEmpty': 'Graafiku jaoks on vaja vähemalt kahte trenni selle harjutusega.',
      'prog.records': 'Isiklikud rekordid',
      'prog.noData': 'Andmeid veel pole',
      'prog.noDataSub': 'Tee esimene trenn ja areng ilmub siia.',

      'wk.hide': 'Peida trenn',
      'wk.finish': 'Lõpeta',
      'wk.cancel': 'Katkesta trenn',
      'wk.status': 'Selle trenni seis',
      'wk.set': 'Seeria',
      'wk.reps': 'Kordused',
      'wk.done': 'Tehtud',
      'wk.last': 'Eelmine kord:',
      'wk.first': 'Esimene kord selle harjutusega',
      'wk.addSet': 'Lisa seeria',
      'wk.addExPh': 'Lisa harjutus, nt Kükk',
      'wk.add': 'Lisa',
      'wk.noEx': 'Kirjuta allpool esimese harjutuse nimi ja vajuta „Lisa“.',
      'wk.kgLabel': (name, n) => `${name}, ${n}. seeria, kg`,
      'wk.repsLabel': (name, n) => `${name}, ${n}. seeria, kordused`,
      'wk.doneLabel': (n) => `${n}. seeria tehtud`,
      'rest.title': 'Puhkus',
      'rest.skip': 'Jäta vahele',
      'mini.title': 'Trenn käib',
      'mini.open': 'Ava',

      'cancel.title': 'Kas katkestada trenn?',
      'cancel.text': 'Selle trenni seeriaid ei salvestata.',
      'cancel.keep': 'Jätka trenni',
      'cancel.confirm': 'Katkesta trenn',

      'sum.title': 'Trenn on kirjas!',
      'sum.records': 'Uued rekordid',
      'sum.prevBest': (x) => `Eelmine parim: ${x}`,
      'sum.noRecords': 'Seekord rekordeid ei tulnud. Järjepidevus loeb rohkem kui üks trenn.',
      'sum.savePreset': 'Salvesta see trenn kavana',
      'sum.done': 'Valmis',

      'lang.title': 'Keel',
      'lang.sub': 'Vali, mis keeles rakendus on.',
      'lang.current': 'eesti',
      'lang.short': 'Eesti',
      'lang.changed': 'Rakendus on nüüd eesti keeles',
      'theme.title': 'Välimus',
      'theme.sub': 'Vali hele või tume kujundus.',
      'theme.light': 'Hele',
      'theme.dark': 'Tume',
      'theme.system': 'Süsteemi järgi',
      'theme.lightDesc': 'Paberikreem taust, hea päevavalguses',
      'theme.darkDesc': 'Silmasõbralik õhtul ja hämaras jõusaalis',
      'theme.systemDesc': (now) => `Järgib telefoni seadet (praegu ${now})`,
      'theme.now.light': 'hele',
      'theme.now.dark': 'tume',
      'theme.short.light': 'Hele',
      'theme.short.dark': 'Tume',
      'theme.short.system': 'Auto',
      'theme.on.light': 'Hele kujundus on sees',
      'theme.on.dark': 'Tume kujundus on sees',
      'theme.on.system': 'Kujundus järgib telefoni seadet',

      'toast.busy': 'Üks trenn on juba pooleli',
      'toast.reps': 'Sisesta enne kordused',
      'toast.markOne': 'Märgi vähemalt üks seeria tehtuks',
      'toast.cancelled': 'Trenn katkestati',
      'toast.restOver': 'Puhkus läbi – järgmine seeria!',
      'toast.saved': 'Kava on salvestatud',
      'toast.needName': 'Anna kavale nimi',
      'toast.needEx': 'Lisa vähemalt üks harjutus',
      'toast.deleted': 'Kava on kustutatud',
      'toast.exName': 'Kirjuta harjutuse nimi',

      edit: 'Muuda',
      editDone: 'Valmis',
      undo: 'Võta tagasi',
      'hist.delete': 'Kustuta trenn',
      'hist.deleteAria': (name, date) => `Kustuta trenn „${name}“, ${date}`,
      'toast.sessionDeleted': 'Trenn on kustutatud',
      'rec.deleteAria': (name) => `Kustuta rekord: ${name}`,
      'prog.noRecords': 'Rekordeid pole. Uued tekivad järgmistest trennidest.',
      'toast.recordDeleted': 'Rekord on kustutatud, trennid jäävad alles',
      'ed.days': 'Planeeritud päevad',
      'ed.daysHint': 'Vali, millistel nädalapäevadel seda kava teed. Võib jätta ka tühjaks.',
      'plan.today': 'Täna plaanis',
      'plan.next': 'Järgmine plaanis',
      'plan.tomorrow': 'homme',
      'plan.done': 'Tehtud',
      'plan.todayBadge': 'Täna',
      'plan.daysAria': (days) => `Plaanis: ${days}`,
      thisWeekPlan: (c, g) => `See nädal: ${c} / ${g} trenni`,
      'legend.done': 'tehtud',
      'legend.plan': 'plaanis',
    },

    en: {
      locale: 'en-GB',
      months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      wd: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
      dShort: (d, m) => `${d} ${m}`,
      range: (a, b, m) => `${a}–${b} ${m}`,
      today: 'Today',
      yesterday: 'Yesterday',

      'shell.title': 'Päevik',
      'shell.proto': 'Prototype',
      'shell.mirror': 'Mirror phone actions on the tablet',
      'shell.reset': 'Reset demo data',
      'shell.resetConfirm': 'Reset the demo data? Your routines and workouts will be replaced with examples.',
      'shell.phone': 'Phone',
      'shell.phoneHint': 'Click and scroll here',
      'shell.tablet': 'Tablet',
      'shell.tabletHint': 'Mirrors the phone',

      'tab.trenn': 'Train',
      'tab.ajalugu': 'History',
      'tab.areng': 'Progress',

      setsN: (n) => (n === 1 ? '1 set' : `${n} sets`),
      repsN: (n) => (n === 1 ? '1 rep' : `${n} reps`),
      repsList: (s) => `${s} reps`,
      workoutsN: (n) => (n === 1 ? '1 workout' : `${n} workouts`),
      back: 'Back',
      close: 'Close',
      save: 'Save',
      all: 'All',
      freeWorkout: 'Free workout',
      setN: (n) => `Set ${n}`,
      duration: 'Duration',
      sets: 'Sets',
      volume: 'Volume',
      unitReps: 'reps',

      'train.title': 'Train',
      streak: (n) => `${n} ${n === 1 ? 'week' : 'weeks'} in a row`,
      thisWeek: (c) => `This week: ${c === 1 ? '1 workout' : `${c} workouts`}`,
      'pre.title': 'My routines',
      'pre.new': 'New routine',
      'pre.start': 'Start',
      'pre.editAria': (name) => `Edit routine “${name}”`,
      'pre.exCount': (n) => (n === 1 ? '1 exercise' : `${n} exercises`),
      'pre.last': (rel) => `last done ${/^(Today|Yesterday)$/.test(rel) ? rel.toLowerCase() : rel}`,
      'pre.never': 'not done yet',
      'pre.more': (n) => `+${n} more`,
      'pre.empty': "You don't have any routines yet",
      'pre.emptyText': 'A routine is your own training day, like “Leg day”, with the exercises you do that day.',
      'pre.createFirst': 'Create your first routine',
      emptyWorkout: 'Start an empty workout',
      recent: 'Recent workouts',

      'ed.newTitle': 'New routine',
      'ed.editTitle': 'Edit routine',
      'ed.name': 'Routine name',
      'ed.namePh': 'e.g. Leg day',
      'ed.exercises': 'Exercises',
      'ed.exPh': 'Exercise name, e.g. Squat',
      'ed.exAria': (n) => `Exercise ${n} name`,
      'ed.sets': 'Sets',
      'ed.reps': 'Reps',
      'ed.addEx': 'Add exercise',
      'ed.quick': 'Quick add',
      'ed.remove': (name) => `Remove ${name}`,
      'ed.delete': 'Delete routine',
      'ed.noEx': 'Add at least one exercise.',

      'del.title': (name) => `Delete “${name}”?`,
      'del.text': 'The routine is removed, but workouts you already did stay in your history.',
      'del.confirm': 'Delete routine',
      'del.keep': 'Keep it',

      'hist.title': 'History',
      'hist.sub': (n, v, u) => `${n} ${n === 1 ? 'workout' : 'workouts'} · ${v} ${u} lifted in total`,
      'hist.thisWeek': 'This week',
      'hist.lastWeek': 'Last week',
      'hist.empty': 'No history yet',
      'hist.emptySub': 'Your first workout shows up here as soon as you finish it.',
      'hist.workout': 'Workout',
      'hist.notFound': 'Workout not found.',

      'prog.title': 'Progress',
      'prog.workouts': 'Workouts',
      'prog.lifted': 'Lifted',
      'prog.streak': 'Week streak',
      'prog.heaviest': 'heaviest weight',
      'prog.bestReps': 'best set',
      'prog.inWeeks': (n) => `in ${n} ${n === 1 ? 'week' : 'weeks'}`,
      'prog.chart': 'Progress chart',
      'prog.chartEmpty': 'The chart needs at least two workouts with this exercise.',
      'prog.records': 'Personal records',
      'prog.noData': 'No data yet',
      'prog.noDataSub': 'Do your first workout and your progress shows up here.',

      'wk.hide': 'Minimise workout',
      'wk.finish': 'Finish',
      'wk.cancel': 'Cancel workout',
      'wk.status': 'This workout',
      'wk.set': 'Set',
      'wk.reps': 'Reps',
      'wk.done': 'Done',
      'wk.last': 'Last time:',
      'wk.first': 'First time doing this exercise',
      'wk.addSet': 'Add set',
      'wk.addExPh': 'Add exercise, e.g. Squat',
      'wk.add': 'Add',
      'wk.noEx': 'Type the name of your first exercise below and press “Add”.',
      'wk.kgLabel': (name, n) => `${name}, set ${n}, kg`,
      'wk.repsLabel': (name, n) => `${name}, set ${n}, reps`,
      'wk.doneLabel': (n) => `Set ${n} done`,
      'rest.title': 'Rest',
      'rest.skip': 'Skip',
      'mini.title': 'Workout in progress',
      'mini.open': 'Open',

      'cancel.title': 'Cancel this workout?',
      'cancel.text': "Sets from this workout won't be saved.",
      'cancel.keep': 'Keep going',
      'cancel.confirm': 'Cancel workout',

      'sum.title': 'Workout logged!',
      'sum.records': 'New records',
      'sum.prevBest': (x) => `Previous best: ${x}`,
      'sum.noRecords': 'No new records this time. Consistency matters more than any single workout.',
      'sum.savePreset': 'Save this workout as a routine',
      'sum.done': 'Done',

      'lang.title': 'Language',
      'lang.sub': 'Choose the language of the app.',
      'lang.current': 'English',
      'lang.short': 'English',
      'lang.changed': 'The app is now in English',
      'theme.title': 'Appearance',
      'theme.sub': 'Choose a light or dark look.',
      'theme.light': 'Light',
      'theme.dark': 'Dark',
      'theme.system': 'Match system',
      'theme.lightDesc': 'Cream paper background, best in daylight',
      'theme.darkDesc': 'Easy on the eyes at night and in a dim gym',
      'theme.systemDesc': (now) => `Follows your phone setting (now ${now})`,
      'theme.now.light': 'light',
      'theme.now.dark': 'dark',
      'theme.short.light': 'Light',
      'theme.short.dark': 'Dark',
      'theme.short.system': 'Auto',
      'theme.on.light': 'Light mode on',
      'theme.on.dark': 'Dark mode on',
      'theme.on.system': 'Following your phone setting',

      'toast.busy': 'A workout is already in progress',
      'toast.reps': 'Enter the reps first',
      'toast.markOne': 'Mark at least one set as done',
      'toast.cancelled': 'Workout cancelled',
      'toast.restOver': 'Rest over – next set!',
      'toast.saved': 'Routine saved',
      'toast.needName': 'Give the routine a name',
      'toast.needEx': 'Add at least one exercise',
      'toast.deleted': 'Routine deleted',
      'toast.exName': 'Type the exercise name',

      edit: 'Edit',
      editDone: 'Done',
      undo: 'Undo',
      'hist.delete': 'Delete workout',
      'hist.deleteAria': (name, date) => `Delete workout “${name}”, ${date}`,
      'toast.sessionDeleted': 'Workout deleted',
      'rec.deleteAria': (name) => `Delete record: ${name}`,
      'prog.noRecords': 'No records. New ones appear from your next workouts.',
      'toast.recordDeleted': 'Record deleted, workouts are kept',
      'ed.days': 'Planned days',
      'ed.daysHint': 'Pick the weekdays you do this routine. You can leave it empty.',
      'plan.today': 'Planned for today',
      'plan.next': 'Next planned',
      'plan.tomorrow': 'tomorrow',
      'plan.done': 'Done',
      'plan.todayBadge': 'Today',
      'plan.daysAria': (days) => `Planned: ${days}`,
      thisWeekPlan: (c, g) => `This week: ${c} / ${g} workouts`,
      'legend.done': 'done',
      'legend.plan': 'planned',
    },
  };

  const lang = () => (state && LANGS.includes(state.lang) ? state.lang : 'et');
  function t(key, ...args) {
    let v = L[lang()][key];
    if (v === undefined) v = L.et[key];
    if (v === undefined) return key;
    return typeof v === 'function' ? v(...args) : v;
  }
  // Kahekeelne väärtus { et, en } -> praeguse keele tekst; tavaline tekst jääb samaks
  const tr = (o) => (o && typeof o === 'object' ? o[lang()] ?? o.et : o);

  // ---------------------------------------------------------------- harjutuste nimed
  // Tuntud harjutused tõlgitakse (Kükk <-> Squat). Ise välja mõeldud nimed jäävad täpselt nii, nagu kirjutasid.
  const CATALOG = {
    kykk: { et: 'Kükk', en: 'Squat' },
    surumine: { et: 'Lamades surumine', en: 'Bench press' },
    joutomme: { et: 'Jõutõmme', en: 'Deadlift' },
    soudmine: { et: 'Kangi sõudmine', en: 'Barbell row' },
    olapress: { et: 'Õlapress', en: 'Overhead press' },
    rjt: { et: 'Rumeenia jõutõmme', en: 'Romanian deadlift' },
    valjaasted: { et: 'Väljaasted', en: 'Lunges' },
    jalapress: { et: 'Jalapress', en: 'Leg press' },
    saare: { et: 'Sääretõsted', en: 'Calf raises' },
    loug: { et: 'Lõuatõmme', en: 'Pull-ups' },
    ulatombe: { et: 'Ülatõmme plokil', en: 'Lat pulldown' },
    katekoverdused: { et: 'Kätekõverdused', en: 'Push-ups' },
    biitseps: { et: 'Biitsepsikõverdus', en: 'Biceps curl' },
    tritseps: { et: 'Tritsepsi pikendus', en: 'Triceps extension' },
    kohulihased: { et: 'Kõhulihased', en: 'Crunches' },
  };
  const QUICK = ['kykk', 'surumine', 'joutomme', 'soudmine', 'olapress', 'rjt', 'valjaasted', 'jalapress', 'saare', 'loug', 'ulatombe', 'katekoverdused', 'biitseps', 'tritseps', 'kohulihased'];
  const norm = (s) => String(s ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
  const CAT_BY_NAME = {};
  for (const id of Object.keys(CATALOG)) { CAT_BY_NAME[norm(CATALOG[id].et)] = id; CAT_BY_NAME[norm(CATALOG[id].en)] = id; }
  const catId = (name) => CAT_BY_NAME[norm(name)] || null;
  const exKey = (name) => catId(name) || 'u:' + norm(name);
  const exLabel = (name) => { const id = catId(name); return id ? tr(CATALOG[id]) : String(name ?? '').trim(); };

  // ---------------------------------------------------------------- ikoonid
  const ICON = {
    history: '<path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M4 4v4.5h4.5"/><path d="M12 8v4.2l3 1.8"/>',
    dumbbell: '<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
    chart: '<path d="M5 20v-8M10 20V5M15 20v-7M20 20V9"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    chevR: '<path d="M9 5l7 7-7 7"/>',
    chevD: '<path d="M5 9l7 7 7-7"/>',
    chevU: '<path d="M5 15l7-7 7 7"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    pencil: '<path d="M4.5 19.5h4l10-10a2.1 2.1 0 0 0-4-4l-10 10v4z"/><path d="M13.5 6.5l4 4"/>',
    trash: '<path d="M5 7h14M10 11v6M14 11v6M6.5 7l1 12h9l1-12M9.5 7V4.5h5V7"/>',
    timer: '<circle cx="12" cy="13.5" r="7"/><path d="M12 10v3.5l2.3 1.4M9.5 3.5h5"/>',
    flame: '<path d="M12 3.5c.8 3 4.8 5 4.8 9.6A4.8 4.8 0 0 1 7.2 13c0-2.2 1.2-3.7 2.3-4.6.2 1.5.9 2.4 1.8 2.8C11.3 8.6 11.6 5.8 12 3.5z"/>',
    star: '<path d="M12 4.2l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4-3.9-3.8 5.4-.8z"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17"/><path d="M12 3.5c2.3 2.3 3.5 5.2 3.5 8.5s-1.2 6.2-3.5 8.5c-2.3-2.3-3.5-5.2-3.5-8.5s1.2-6.2 3.5-8.5z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    moon: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',
    auto: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/>',
  };
  const icon = (name, size = 22) =>
    `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;
  const logo = (size, stroke = '#F6F1E7') =>
    `<svg width="${size}" height="${size}" viewBox="0 0 200 200" aria-hidden="true"><path d="M100 62 C80 50 54 48 30 54 L30 150 C54 144 80 146 100 158 Z" fill="none" stroke="${stroke}" stroke-width="12" stroke-linejoin="round"/><path d="M100 62 C120 50 146 48 170 54 L170 150 C146 144 120 146 100 158 Z" fill="none" stroke="${stroke}" stroke-width="12" stroke-linejoin="round"/><polyline points="116,106 132,122 156,90" fill="none" stroke="${stroke}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  // ---------------------------------------------------------------- abifunktsioonid
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const num = (v) => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : 0; };
  const fmt = (n) => { const s = String(Math.round(n * 100) / 100); return lang() === 'et' ? s.replace('.', ',') : s; };
  const fmtInt = (n) => Math.round(n).toLocaleString(t('locale'));
  const mass = (kg) => (kg >= 1000 ? { v: fmt(Math.round(kg / 100) / 10), u: 't' } : { v: fmtInt(kg), u: 'kg' });
  const pad2 = (n) => String(n).padStart(2, '0');
  const clock = (sec) => {
    sec = Math.max(0, Math.floor(sec));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return h ? `${h}:${pad2(m)}:${pad2(s)}` : `${pad2(m)}:${pad2(s)}`;
  };
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const slug = (s) => String(s).toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  // Unikaalne ID (aeg + juhuslik osa), et kaks samal hetkel loodud kirjet ei läheks segamini
  const uid = (prefix) => prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const mondayOf = (d) => { const x = startOfDay(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
  const sameDay = (a, b) => startOfDay(a).getTime() === startOfDay(b).getTime();
  const dShort = (d) => t('dShort', d.getDate(), t('months')[d.getMonth()]);
  const dLong = (d) => cap(new Intl.DateTimeFormat(t('locale'), { weekday: 'long', day: 'numeric', month: 'long' }).format(d));
  const weekdayName = (d) => new Intl.DateTimeFormat(t('locale'), { weekday: 'long' }).format(d);
  const relDay = (d) => {
    const diff = Math.round((startOfDay(new Date()) - startOfDay(d)) / DAY_MS);
    if (diff === 0) return t('today');
    if (diff === 1) return t('yesterday');
    if (diff < 7) return cap(weekdayName(d));
    return dShort(d);
  };
  // Ajaloo real on kuupäev juba kastis, nii et siin ainult „Täna“ / „Eile“ / nädalapäev
  const dayWord = (d) => {
    const diff = Math.round((startOfDay(new Date()) - startOfDay(d)) / DAY_MS);
    return diff === 0 ? t('today') : diff === 1 ? t('yesterday') : cap(weekdayName(d));
  };
  const weekRange = (mon) => {
    const sun = addDays(mon, 6);
    return mon.getMonth() === sun.getMonth()
      ? t('range', mon.getDate(), sun.getDate(), t('months')[sun.getMonth()])
      : `${dShort(mon)} – ${dShort(sun)}`;
  };

  // ---------------------------------------------------------------- andmed
  const topOf = () => state.stack[state.stack.length - 1];
  const findPreset = (id) => state.presets.find((p) => p.id === id);
  const findSession = (id) => state.history.find((s) => s.id === id);
  const presetName = (p) => (typeof p.name === 'object' ? tr(p.name) : p.name);
  const sessionTitle = (s) => (s.title ? (typeof s.title === 'object' ? tr(s.title) : s.title) : t('freeWorkout'));
  const workoutTitle = (W) => { const p = W.presetId && findPreset(W.presetId); return p ? presetName(p) : W.title ? tr(W.title) : t('freeWorkout'); };
  const setsVolume = (sets) => sets.reduce((a, s) => a + num(s.kg) * num(s.reps), 0);
  const sessionVolume = (s) => s.exercises.reduce((a, ex) => a + setsVolume(ex.sets), 0);
  const sessionSets = (s) => s.exercises.reduce((a, ex) => a + ex.sets.length, 0);
  const totalVolume = () => state.history.reduce((a, s) => a + sessionVolume(s), 0);
  const liftLabel = (kg, reps) => (kg > 0 ? `${fmt(kg)} kg × ${reps}` : t('repsN', reps));
  const prevLabel = (p) => { const list = p.reps.join(', '); return p.kg > 0 ? `${fmt(p.kg)} kg × ${list}` : t('repsList', list); };

  function lastPerf(key) {
    for (let i = state.history.length - 1; i >= 0; i--) {
      const ex = state.history[i].exercises.find((x) => exKey(x.name) === key);
      if (ex) return ex;
    }
    return null;
  }

  function bestOf(key) {
    let best = null;
    for (const s of state.history) for (const ex of s.exercises) {
      if (exKey(ex.name) !== key) continue;
      for (const st of ex.sets) {
        if (!best || st.kg > best.kg || (st.kg === best.kg && st.reps > best.reps)) best = { kg: st.kg, reps: st.reps, date: s.date };
      }
    }
    return best;
  }

  // Isiklik rekord: nagu bestOf, aga kustutatud rekordi puhul ei arvestata trenne, mis olid kustutamise hetkel olemas
  function bestRecord(key) {
    const skip = state.recordResets[key];
    const skipIds = Array.isArray(skip) ? new Set(skip) : null;
    const after = typeof skip === 'number' ? skip : 0;
    let best = null;
    for (const s of state.history) {
      if (s.date <= after || (skipIds && skipIds.has(s.id))) continue;
      for (const ex of s.exercises) {
        if (exKey(ex.name) !== key) continue;
        for (const st of ex.sets) {
          if (!best || st.kg > best.kg || (st.kg === best.kg && st.reps > best.reps)) best = { kg: st.kg, reps: st.reps, date: s.date };
        }
      }
    }
    return best;
  }
  const recordList = () => trainedList().map((x) => ({ ...x, best: bestRecord(x.key) })).filter((x) => x.best);

  // Nädalapäevad: 0 = esmaspäev … 6 = pühapäev
  const todayIdx = () => (new Date().getDay() + 6) % 7;
  const wdName = (i) => weekdayName(addDays(mondayOf(new Date()), i));
  const plannedOn = (i) => state.presets.filter((p) => Array.isArray(p.days) && p.days.includes(i));
  const doneTodayFor = (pid) => state.history.some((s) => s.presetId === pid && sameDay(new Date(s.date), new Date()));

  // Harjutused, mida on tehtud – kõige sagedamini tehtud eespool
  function trainedList() {
    const map = new Map();
    for (const s of state.history) for (const ex of s.exercises) {
      const key = exKey(ex.name);
      const cur = map.get(key) || { key, name: ex.name, count: 0 };
      cur.count += 1;
      cur.name = ex.name;
      map.set(key, cur);
    }
    return [...map.values()].sort((a, b) => b.count - a.count);
  }

  function lastDoneOf(presetId) {
    for (let i = state.history.length - 1; i >= 0; i--) if (state.history[i].presetId === presetId) return state.history[i];
    return null;
  }

  function weekStreak() {
    const weeks = new Set(state.history.map((s) => mondayOf(new Date(s.date)).getTime()));
    let m = mondayOf(new Date());
    if (!weeks.has(m.getTime())) m = addDays(m, -7);
    let n = 0;
    while (weeks.has(m.getTime())) { n++; m = addDays(m, -7); }
    return n;
  }

  const sessionsInWeek = (mon) => {
    const a = mon.getTime(), b = addDays(mon, 7).getTime();
    return state.history.filter((s) => s.date >= a && s.date < b);
  };

  // Kõik harjutuste nimed automaattäiteks: tuntud harjutused + sinu enda välja mõeldud nimed
  function exerciseNames() {
    const out = Object.keys(CATALOG).map((id) => tr(CATALOG[id]));
    const seen = new Set(out.map(norm));
    const add = (n) => { if (!catId(n) && n && !seen.has(norm(n))) { seen.add(norm(n)); out.push(String(n).trim()); } };
    state.presets.forEach((p) => p.exercises.forEach((e) => add(e.name)));
    state.history.forEach((s) => s.exercises.forEach((e) => add(e.name)));
    return out;
  }
  const datalist = (id) => `<datalist id="${id}">${exerciseNames().map((n) => `<option value="${esc(n)}"></option>`).join('')}</datalist>`;

  // ---------------------------------------------------------------- näidisandmed
  const seedPresets = () => [
    {
      id: 'p-legs', name: { et: 'Jalapäev', en: 'Leg day' }, days: [0, 4],
      exercises: [{ name: 'Kükk', sets: 3, reps: 8 }, { name: 'Rumeenia jõutõmme', sets: 3, reps: 10 }, { name: 'Väljaasted', sets: 3, reps: 12 }, { name: 'Sääretõsted', sets: 3, reps: 15 }],
    },
    {
      id: 'p-upper', name: { et: 'Ülakeha', en: 'Upper body' }, days: [2],
      exercises: [{ name: 'Lamades surumine', sets: 3, reps: 8 }, { name: 'Kangi sõudmine', sets: 3, reps: 10 }, { name: 'Õlapress', sets: 3, reps: 10 }, { name: 'Lõuatõmme', sets: 3, reps: 6 }],
    },
    {
      id: 'p-home', name: { et: 'Kodutrenn', en: 'Home workout' }, days: [5],
      exercises: [{ name: 'Kätekõverdused', sets: 3, reps: 15 }, { name: 'Väljaasted', sets: 3, reps: 12 }, { name: 'Kõhulihased', sets: 3, reps: 20 }],
    },
  ];

  // Algseis: kolm näidiskava (võib muuta või kustutada), ajalugu on tühi – sinna tulevad ainult sinu päris trennid.
  function freshState(lg) {
    return {
      v: 2, lang: lg || 'et', tab: 'trenn', stack: [],
      presets: seedPresets(), history: [],
      workout: null, workoutOpen: false, draft: null,
      progEx: 'kykk', sheet: null, toast: null,
      recordResets: {}, editHist: false, editRec: false,
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return null;
      const s = JSON.parse(raw);
      if (!s || s.v !== 2 || !Array.isArray(s.history) || !Array.isArray(s.presets)) return null;
      if (!LANGS.includes(s.lang)) s.lang = 'et';
      // Uuemad väljad: telefonis olevad andmed jäävad alles, puuduv osa lisatakse vaikimisi väärtusega
      s.presets.forEach((p) => { if (!Array.isArray(p.days)) p.days = []; });
      if (!s.recordResets || typeof s.recordResets !== 'object') s.recordResets = {};
      s.editHist = false;
      s.editRec = false;
      s.toast = null;
      s.sheet = null;
      return s;
    } catch (e) { return null; }
  }

  let persist = true;
  let saveTimer = null;
  function saveNow() {
    clearTimeout(saveTimer);
    if (!persist) return;
    try {
      const copy = Object.assign({}, state, { toast: null, sheet: null });
      localStorage.setItem(STORE_KEY, JSON.stringify(copy));
    } catch (e) { /* salvestamine ei õnnestunud – rakendus töötab edasi */ }
  }
  function save() {
    if (!persist) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 150);
  }

  let state = null;
  state = load() || freshState('et');
  let pendingFocus = null; // pärast joonistamist fookus sellele mobiili väljale (data-m)

  // Kujundus (hele / tume / süsteemi järgi) on akna eelistus, mitte trenniandmed, seega hoitakse eraldi.
  let themePref = 'system';
  let persistTheme = true;
  try { const v = localStorage.getItem(THEME_KEY); if (THEMES.includes(v)) themePref = v; } catch (e) { /* vaikimisi süsteem */ }
  const darkMq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  const systemTheme = () => (darkMq && darkMq.matches ? 'dark' : 'light');
  const effectiveTheme = () => (themePref === 'system' ? systemTheme() : themePref);
  const themeIcon = (v) => (v === 'dark' ? 'moon' : v === 'light' ? 'sun' : 'auto');

  // ---------------------------------------------------------------- tegevused
  // Teade; kustutamise järel on teates ka „Võta tagasi“ (6 s)
  let undoBuf = null;
  function toast(text, withUndo) {
    if (!withUndo) undoBuf = null;
    state.toast = { text, until: Date.now() + (withUndo ? 6000 : 2400), undo: !!withUndo };
  }

  function deleteSession(id) {
    const i = state.history.findIndex((s) => s.id === id);
    if (i < 0) return;
    const [item] = state.history.splice(i, 1);
    state.stack = state.stack.filter((x) => !(x.type === 'session' && x.id === id));
    if (!state.history.length) state.editHist = false;
    toast(t('toast.sessionDeleted'), true);
    undoBuf = { kind: 'session', item, index: i };
  }

  // Rekordi kustutamine: ajalugu ja graafik jäävad samaks, rekord arvestatakse edaspidi uutest trennidest
  function deleteRecord(key) {
    if (!key) return;
    const prev = state.recordResets[key];
    const ids = state.history.filter((s) => s.exercises.some((x) => exKey(x.name) === key)).map((s) => s.id);
    state.recordResets[key] = [...new Set([...(Array.isArray(prev) ? prev : []), ...ids])];
    if (!recordList().length) state.editRec = false;
    toast(t('toast.recordDeleted'), true);
    undoBuf = { kind: 'record', key, prev };
  }

  function undoLast() {
    const u = undoBuf;
    undoBuf = null;
    state.toast = null;
    if (!u) return;
    if (u.kind === 'session') state.history.splice(Math.min(u.index, state.history.length), 0, u.item);
    if (u.kind === 'record') { if (u.prev == null) delete state.recordResets[u.key]; else state.recordResets[u.key] = u.prev; }
  }

  function setLang(l) {
    state.sheet = null;
    if (!LANGS.includes(l) || state.lang === l) return;
    state.lang = l;
    // Pooleli trenni kg-väljad uue keele kujule (102,5 <-> 102.5)
    if (state.workout) {
      state.workout.exercises.forEach((ex) => ex.sets.forEach((s) => {
        if (s.kg !== '' && s.kg != null) s.kg = fmt(num(s.kg));
      }));
    }
    toast(t('lang.changed'));
  }

  function setTheme(v) {
    state.sheet = null;
    if (!THEMES.includes(v) || themePref === v) return;
    themePref = v;
    if (persistTheme) { try { localStorage.setItem(THEME_KEY, v); } catch (e) { /* ignoreeri */ } }
    toast(t('theme.on.' + v));
  }

  // Trenni harjutus: seeriad täidetakse eelmise korra raskusega, kordused kavast
  function workoutExercise(name, sets, reps) {
    const last = lastPerf(exKey(name));
    const top = last ? Math.max(...last.sets.map((s) => s.kg)) : 0;
    const n = sets || (last ? last.sets.length : 3);
    const r = reps || (last ? last.sets[0].reps : '');
    return {
      name: String(name).trim(),
      prev: last ? { kg: top, reps: last.sets.map((s) => s.reps) } : null,
      sets: Array.from({ length: n }, () => ({ kg: top > 0 ? fmt(top) : '', reps: r ? String(r) : '', done: false })),
    };
  }

  function startWorkout(presetId) {
    if (state.workout) { state.workoutOpen = true; toast(t('toast.busy')); return; }
    const p = presetId ? findPreset(presetId) : null;
    state.workout = {
      presetId: p ? p.id : null, title: p ? p.name : null, startedAt: Date.now(), rest: null, newEx: '',
      exercises: p ? p.exercises.map((e) => workoutExercise(e.name, e.sets, e.reps)) : [],
    };
    state.workoutOpen = true;
    if (!p) pendingFocus = 'wk-newex';
  }

  function addWorkoutExercise() {
    const W = state.workout;
    if (!W) return;
    const name = (W.newEx || '').trim();
    if (!name) { toast(t('toast.exName')); pendingFocus = 'wk-newex'; return; }
    W.exercises.push(workoutExercise(name));
    W.newEx = '';
    pendingFocus = 'wk-newex';
  }

  function startRest(sec) {
    if (!state.workout) return;
    state.workout.rest = { until: Date.now() + sec * 1000, total: sec };
  }

  function toggleSet(e, s) {
    const set = state.workout?.exercises[e]?.sets[s];
    if (!set) return;
    if (!set.done && num(set.reps) <= 0) { toast(t('toast.reps')); return; }
    set.done = !set.done;
    if (set.done) startRest(REST_SEC);
  }

  function addSet(e) {
    const ex = state.workout?.exercises[e];
    if (!ex) return;
    const last = ex.sets[ex.sets.length - 1];
    ex.sets.push({ kg: last ? last.kg : '', reps: last ? last.reps : '', done: false });
  }

  function finishWorkout() {
    const W = state.workout;
    if (!W) return;
    const done = W.exercises
      .map((ex) => ({ name: ex.name, sets: ex.sets.filter((s) => s.done).map((s) => ({ kg: num(s.kg), reps: Math.round(num(s.reps)) })) }))
      .filter((ex) => ex.sets.length);
    if (!done.length) { toast(t('toast.markOne')); return; }

    // Rekordid: suurem raskus kui varem (kehakaaluga harjutustel rohkem kordusi)
    const records = [];
    for (const ex of done) {
      const prev = bestRecord(exKey(ex.name));
      if (!prev) continue;
      const top = ex.sets.reduce((b, s) => (!b || s.kg > b.kg || (s.kg === b.kg && s.reps > b.reps) ? s : b), null);
      if (top.kg > prev.kg || (top.kg === 0 && prev.kg === 0 && top.reps > prev.reps)) {
        records.push({ name: ex.name, kg: top.kg, reps: top.reps, pkg: prev.kg, preps: prev.reps });
      }
    }

    const duration = Math.max(1, Math.round((Date.now() - W.startedAt) / 60000));
    const p = W.presetId && findPreset(W.presetId);
    const session = { id: uid('s'), date: Date.now(), presetId: p ? p.id : null, title: p ? p.name : null, duration, exercises: done };
    state.history.push(session);
    state.workout = null;
    state.workoutOpen = false;
    state.sheet = null;
    state.stack = [{ type: 'summary', sid: session.id, records }];
  }

  // ----- kava koostamine (mustand hoitakse olekus, et mõlemad seadmed näeksid sama)
  function newDraft() {
    state.draft = { id: null, name: '', days: [], exercises: [{ name: '', sets: 3, reps: 10 }] };
    state.stack.push({ type: 'edit' });
    pendingFocus = 'ed-name';
  }

  function editDraft(id) {
    const p = findPreset(id);
    if (!p) return;
    state.draft = { id: p.id, name: presetName(p), days: (p.days || []).slice(), exercises: p.exercises.map((e) => ({ name: exLabel(e.name), sets: e.sets, reps: e.reps })) };
    state.stack.push({ type: 'edit' });
  }

  function draftFromSession(sid) {
    const s = findSession(sid);
    if (!s) return;
    const common = (arr) => { const c = {}; arr.forEach((x) => { c[x] = (c[x] || 0) + 1; }); return Number(Object.keys(c).sort((a, b) => c[b] - c[a])[0]); };
    state.draft = { id: null, name: '', days: [], exercises: s.exercises.map((e) => ({ name: exLabel(e.name), sets: e.sets.length, reps: common(e.sets.map((x) => x.reps)) || 10 })) };
    state.tab = 'trenn';
    state.stack = [{ type: 'edit' }];
    pendingFocus = 'ed-name';
  }

  function saveDraft() {
    const D = state.draft;
    if (!D) return;
    const name = D.name.trim();
    const exercises = D.exercises.filter((e) => e.name.trim()).map((e) => ({ name: e.name.trim(), sets: e.sets, reps: e.reps }));
    if (!name) { toast(t('toast.needName')); pendingFocus = 'ed-name'; return; }
    if (!exercises.length) { toast(t('toast.needEx')); return; }
    const days = [...new Set(D.days || [])].filter((i) => i >= 0 && i <= 6).sort((a, b) => a - b);
    const old = D.id && findPreset(D.id);
    if (old) {
      // Näidiskava jääb kahekeelseks, kui nime ei muudetud
      old.name = typeof old.name === 'object' && name === tr(old.name) ? old.name : name;
      old.exercises = exercises;
      old.days = days;
    } else {
      state.presets.push({ id: uid('p'), name, days, exercises });
    }
    state.draft = null;
    state.stack = state.stack.filter((x) => x.type !== 'edit');
    toast(t('toast.saved'));
  }

  function deletePreset() {
    const D = state.draft;
    state.sheet = null;
    if (!D || !D.id) return;
    state.presets = state.presets.filter((p) => p.id !== D.id);
    state.draft = null;
    state.stack = state.stack.filter((x) => x.type !== 'edit');
    toast(t('toast.deleted'));
  }

  function act(a, ds) {
    const S = state;
    if (a === 'noop') return;
    switch (a) {
      case 'tab':
      case 'go-tab':
        S.tab = ds.tab; S.stack = []; S.draft = null; S.editHist = false; S.editRec = false; break;
      case 'back': {
        const top = S.stack.pop();
        if (top && top.type === 'edit') S.draft = null;
        break;
      }
      case 'start-preset': startWorkout(ds.id); break;
      case 'start-empty': startWorkout(null); break;
      case 'new-preset': newDraft(); break;
      case 'edit-preset': editDraft(ds.id); break;
      case 'draft-step': {
        const e = S.draft?.exercises[Number(ds.i)];
        if (!e) break;
        const f = ds.f === 'sets' ? 'sets' : 'reps';
        e[f] = clamp(e[f] + Number(ds.d), 1, f === 'sets' ? 10 : 50);
        break;
      }
      case 'draft-add':
        if (!S.draft) break;
        S.draft.exercises.push({ name: '', sets: 3, reps: 10 });
        pendingFocus = 'ed-exname-' + (S.draft.exercises.length - 1);
        break;
      case 'draft-quick': {
        if (!S.draft || !CATALOG[ds.val]) break;
        const name = tr(CATALOG[ds.val]);
        const empty = S.draft.exercises.find((e) => !e.name.trim());
        if (empty) empty.name = name; else S.draft.exercises.push({ name, sets: 3, reps: 10 });
        break;
      }
      case 'draft-remove': if (S.draft) S.draft.exercises.splice(Number(ds.i), 1); break;
      case 'draft-day': {
        if (!S.draft) break;
        const i = Number(ds.val);
        const days = S.draft.days || (S.draft.days = []);
        const at = days.indexOf(i);
        if (at >= 0) days.splice(at, 1); else days.push(i);
        break;
      }
      case 'hist-edit': S.editHist = !S.editHist; break;
      case 'rec-edit': S.editRec = !S.editRec; break;
      case 'del-session': deleteSession(ds.id); break;
      case 'del-record': deleteRecord(ds.val); break;
      case 'undo': undoLast(); break;
      case 'draft-save': saveDraft(); break;
      case 'ask-delete': S.sheet = { type: 'delete' }; break;
      case 'delete-preset': deletePreset(); break;
      case 'toggle-set': toggleSet(Number(ds.e), Number(ds.s)); break;
      case 'add-set': addSet(Number(ds.e)); break;
      case 'wk-addex': addWorkoutExercise(); break;
      case 'finish': finishWorkout(); break;
      case 'hide-workout': S.workoutOpen = false; break;
      case 'open-workout': S.workoutOpen = true; break;
      case 'ask-cancel': S.sheet = { type: 'cancel' }; break;
      case 'sheet-close': S.sheet = null; break;
      case 'cancel-workout': S.workout = null; S.workoutOpen = false; S.sheet = null; toast(t('toast.cancelled')); break;
      case 'rest-adj': {
        const R = S.workout?.rest;
        if (!R) break;
        const d = Number(ds.d);
        R.until += d * 1000;
        R.total = Math.max(15, R.total + d);
        if (R.until <= Date.now()) S.workout.rest = null;
        break;
      }
      case 'rest-skip': if (S.workout) S.workout.rest = null; break;
      case 'lang-menu': S.sheet = { type: 'lang' }; break;
      case 'set-lang': setLang(ds.val); break;
      case 'theme-menu': S.sheet = { type: 'theme' }; break;
      case 'set-theme': setTheme(ds.val); break;
      case 'open-session':
        S.stack = S.stack.filter((x) => x.type !== 'session');
        S.stack.push({ type: 'session', id: ds.id });
        break;
      case 'summary-done': S.stack = []; S.tab = 'trenn'; break;
      case 'save-as-preset': draftFromSession(ds.id); break;
      case 'prog-ex': S.progEx = ds.val; break;
      default: return;
    }
    render();
  }

  // Kirjutamine: olek uueneb kohe.
  // Kogu lehte ei joonistata iga tähe järel uuesti, et automaattäite valik ega kursor ei kaoks.
  function onInput(el) {
    const a = el.dataset.action;
    let v = el.value;
    if (a === 'field') {
      const set = state.workout?.exercises[Number(el.dataset.e)]?.sets[Number(el.dataset.s)];
      if (!set) return;
      v = v.replace(/[^0-9.,]/g, '');
      if (el.dataset.f === 'reps') v = v.replace(/[.,]/g, '');
      v = v.slice(0, 6);
      set[el.dataset.f] = v;
    } else if (a === 'draft-name') {
      if (!state.draft) return;
      v = v.slice(0, MAX_NAME);
      state.draft.name = v;
    } else if (a === 'draft-ex') {
      const e = state.draft?.exercises[Number(el.dataset.i)];
      if (!e) return;
      v = v.slice(0, MAX_NAME);
      e.name = v;
    } else if (a === 'wk-newex') {
      if (!state.workout) return;
      v = v.slice(0, MAX_NAME);
      state.workout.newEx = v;
    } else return;
    if (el.value !== v) el.value = v;
    save();
  }

  // ---------------------------------------------------------------- vaate osad
  const scr = (key, html, cls = '') => `<main class="scr ${cls}" data-scroll="${key}">${html}</main>`;
  const tile = (id, val, unit, label) =>
    `<div class="tile" data-m="tile-${id}"><b class="num">${val}${unit ? `<small> ${unit}</small>` : ''}</b><span>${label}</span></div>`;

  function langBtn() {
    return `<button class="langbtn" data-action="lang-menu" data-m="lang-btn" aria-label="${esc(t('lang.title'))}: ${esc(t('lang.current'))}">${icon('globe', 18)}<span>${lang().toUpperCase()}</span></button>`;
  }
  function themeBtn() {
    return `<button class="themebtn" data-action="theme-menu" data-m="theme-btn" aria-label="${esc(t('theme.title'))}: ${esc(t('theme.short.' + themePref))}">${icon(themeIcon(themePref), 18)}</button>`;
  }

  // Põhivaadete päis. Mobiilis on paremal ülal kujunduse- ja keelenupp, tahvlil on need külgmenüü all.
  function pageHead(d, o) {
    const tools = d === 'p' ? `<div class="hd-tools">${themeBtn()}${langBtn()}</div>` : '';
    return `<header class="hd" data-m="hd"><div class="hd-main">${o.over ? `<div class="overline">${o.over}</div>` : ''}<h1 class="h1">${o.title}</h1>${o.sub ? `<p class="sub">${o.sub}</p>` : ''}</div>${tools}</header>`;
  }

  // Teate HTML; kustutamise järel on sees ka „Võta tagasi“ nupp
  function toastMarkup() {
    const T = state.toast;
    if (!T) return '';
    return `<div class="toast ${T.undo ? 'has-undo' : ''}" role="status"><span>${esc(T.text)}</span>${T.undo ? `<button class="toast-undo" data-action="undo" data-m="toast-undo">${t('undo')}</button>` : ''}</div>`;
  }

  function histItem(s, sel, edit) {
    const dt = new Date(s.date);
    const vol = sessionVolume(s);
    const row = `<button class="hitem ${sel ? 'sel' : ''}" data-action="open-session" data-id="${s.id}" data-m="hist-${s.id}">
      <span class="hdate"><b>${dt.getDate()}</b><small>${t('months')[dt.getMonth()]}</small></span>
      <span class="hmid"><span class="htitle">${esc(sessionTitle(s))}</span><span class="hsub">${dayWord(dt)} · ${s.duration} min</span></span>
      <span class="hvol num">${vol ? fmtInt(vol) + ' kg' : ''}</span>
    </button>`;
    if (!edit) return row;
    return `<div class="hrow" data-m="hrow-${s.id}">${row}<button class="icbtn delbtn" data-action="del-session" data-id="${s.id}" data-m="hdel-${s.id}" aria-label="${esc(t('hist.deleteAria', sessionTitle(s), dShort(dt)))}">${icon('trash', 18)}</button></div>`;
  }

  // Nädala ringid: täidetud = trenn tehtud, katkendjoon = kava plaanitud sellele päevale
  function streakCard() {
    const n = weekStreak();
    const mon = mondayOf(new Date());
    const ti = todayIdx();
    const plannedTotal = state.presets.reduce((a, p) => a + ((p.days && p.days.length) || 0), 0);
    const dots = t('wd').map((letter, i) => {
      const day = addDays(mon, i);
      const on = state.history.some((s) => sameDay(new Date(s.date), day));
      const ps = plannedOn(i);
      const label = cap(wdName(i)) + (ps.length ? ' · ' + ps.map(presetName).join(', ') : '');
      return `<span class="wdot ${on ? 'on' : ''} ${ps.length ? 'plan' : ''} ${i === ti && !on ? 'today' : ''}" data-m="wdot-${i}" title="${esc(label)}">${letter}</span>`;
    }).join('');
    const cnt = sessionsInWeek(mon).length;
    const legend = plannedTotal
      ? `<span class="wlegend" aria-hidden="true"><span><i class="lg on"></i>${t('legend.done')}</span><span><i class="lg plan"></i>${t('legend.plan')}</span></span>`
      : '';
    return `<section class="card streak" data-m="streak">
      <span class="flame">${icon('flame', 22)}</span>
      <span class="streak-t"><b>${t('streak', n)}</b><span class="muted sm">${plannedTotal ? t('thisWeekPlan', cnt, plannedTotal) : t('thisWeek', cnt)}</span></span>
      <span class="wdots">${dots}</span>
      ${legend}
    </section>`;
  }

  // „Täna plaanis“: tänaseks plaanitud kavad koos alustamise nupuga; kui tänaseks midagi pole, järgmine plaanitud päev
  function planCard() {
    const ti = todayIdx();
    const todays = plannedOn(ti);
    if (todays.length) {
      const rows = todays.map((p) => {
        const done = doneTodayFor(p.id);
        return `<div class="plan-row" data-m="plan-${p.id}">
          <span class="plan-name"><b>${esc(presetName(p))}</b><small class="muted">${t('pre.exCount', p.exercises.length)}</small></span>
          ${done ? `<span class="st done">${icon('check', 14)} ${t('plan.done')}</span>`
            : `<button class="btn primary sm" data-action="start-preset" data-id="${p.id}" data-m="plan-start-${p.id}">${icon('play', 14)} ${t('pre.start')}</button>`}
        </div>`;
      }).join('');
      return `<section class="card plancard" data-m="plan-card"><div class="overline">${t('plan.today')} · ${cap(wdName(ti))}</div>${rows}</section>`;
    }
    for (let k = 1; k <= 7; k++) {
      const i = (ti + k) % 7;
      const ps = plannedOn(i);
      if (!ps.length) continue;
      const when = k === 1 ? t('plan.tomorrow') : wdName(i);
      return `<section class="card plancard next" data-m="plan-card"><div class="overline">${t('plan.next')}</div>
        <div class="plan-row"><span class="plan-name"><b>${esc(ps.map(presetName).join(', '))}</b><small class="muted">${cap(when)}</small></span></div></section>`;
    }
    return '';
  }

  function presetCard(p) {
    const shown = p.exercises.slice(0, 4);
    const more = p.exercises.length - shown.length;
    const last = lastDoneOf(p.id);
    const name = presetName(p);
    const days = p.days || [];
    const ti = todayIdx();
    const daysRow = days.length
      ? `<div class="pre-days" aria-label="${esc(t('plan.daysAria', days.map(wdName).join(', ')))}">${t('wd').map((l, i) => `<span class="pd ${days.includes(i) ? 'on' : ''} ${i === ti ? 'now' : ''}">${l}</span>`).join('')}</div>`
      : '';
    return `<section class="card preset" data-m="pre-${p.id}">
      <div class="pre-hd">
        <div class="pre-tt"><h3 class="pre-name">${esc(name)}${days.includes(ti) ? ` <span class="badge-today">${t('plan.todayBadge')}</span>` : ''}</h3><span class="muted sm">${t('pre.exCount', p.exercises.length)} · ${last ? t('pre.last', relDay(new Date(last.date))) : t('pre.never')}</span></div>
        <button class="icbtn sm" data-action="edit-preset" data-id="${p.id}" data-m="pre-edit-${p.id}" aria-label="${esc(t('pre.editAria', name))}">${icon('pencil', 17)}</button>
      </div>
      ${daysRow}
      <ul class="pre-ex">${shown.map((e, i) => `<li><span class="exn">${i + 1}</span><span class="pre-exn">${esc(exLabel(e.name))}</span><span class="num muted">${e.sets} × ${e.reps}</span></li>`).join('')}${more > 0 ? `<li class="more muted">${t('pre.more', more)}</li>` : ''}</ul>
      <button class="btn primary" data-action="start-preset" data-id="${p.id}" data-m="pre-start-${p.id}">${icon('play', 16)} ${t('pre.start')}</button>
    </section>`;
  }

  function presetsSection() {
    const cards = state.presets.length
      ? `<div class="pre-list">${state.presets.map(presetCard).join('')}</div>`
      : `<section class="card empty-card" data-m="pre-empty">
          <span class="empty-ic">${logo(40, 'currentColor')}</span>
          <h3 class="h3">${t('pre.empty')}</h3>
          <p class="muted">${t('pre.emptyText')}</p>
          <button class="btn primary big" data-action="new-preset" data-m="pre-create-first">${icon('plus', 18)} ${t('pre.createFirst')}</button>
        </section>`;
    return `<section class="presets" data-m="presets">
      <div class="sec-hd"><h2 class="h3">${t('pre.title')}</h2><button class="btn soft sm" data-action="new-preset" data-m="new-preset">${icon('plus', 16)} ${t('pre.new')}</button></div>
      ${cards}
      <button class="btn outline big" data-action="start-empty" data-m="empty-workout">${icon('play', 16)} ${t('emptyWorkout')}</button>
    </section>`;
  }

  function recentList(n) {
    const items = state.history.slice(-n).reverse();
    if (!items.length) return '';
    return `<section class="recent" data-m="recent">
      <div class="sec-hd"><h2 class="h3">${t('recent')}</h2><button class="btn link sm" data-action="go-tab" data-tab="ajalugu" data-m="see-all">${t('all')} ${icon('chevR', 16)}</button></div>
      ${items.map((s) => histItem(s, false)).join('')}
    </section>`;
  }

  const stepper = (i, f, v, label) => `<div class="ed-num ed-${f}"><small>${label}</small><div class="stepper">
      <button data-action="draft-step" data-i="${i}" data-f="${f}" data-d="-1" data-m="ed-${f}-minus-${i}" aria-label="${esc(label)} −1">${icon('minus', 16)}</button>
      <b class="num" data-m="ed-${f}-val-${i}">${v}</b>
      <button data-action="draft-step" data-i="${i}" data-f="${f}" data-d="1" data-m="ed-${f}-plus-${i}" aria-label="${esc(label)} +1">${icon('plus', 16)}</button>
    </div></div>`;

  function prCard() {
    const list = recordList().slice(0, 10);
    const edit = state.editRec && list.length > 0;
    const rows = list.map((x) => {
      const b = x.best;
      const name = exLabel(x.name);
      return `<li data-m="pr-${slug(x.key)}"><span class="star">${icon('star', 18)}</span><span class="pr-t"><span class="pr-n">${esc(name)}</span><small>${dShort(new Date(b.date))}</small></span>
        <span class="pr-v num">${liftLabel(b.kg, b.reps)}</span>${edit ? `<button class="icbtn sm delbtn" data-action="del-record" data-val="${esc(x.key)}" data-m="rdel-${slug(x.key)}" aria-label="${esc(t('rec.deleteAria', name))}">${icon('trash', 16)}</button>` : ''}</li>`;
    }).join('');
    const btn = list.length ? `<button class="btn link sm ${edit ? 'on' : ''}" data-action="rec-edit" data-m="rec-edit" aria-pressed="${edit}">${edit ? `${icon('check', 16)} ${t('editDone')}` : `${icon('pencil', 16)} ${t('edit')}`}</button>` : '';
    return `<section class="card prcard" data-m="prs"><div class="card-hd"><h2 class="h3">${t('prog.records')}</h2>${btn}</div><ul class="prs">${rows || `<li class="muted sm">${t('prog.noRecords')}</li>`}</ul></section>`;
  }

  function niceStep(raw) {
    const pow = Math.pow(10, Math.floor(Math.log10(raw)));
    const n = raw / pow;
    return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * pow;
  }

  function chartSVG(pts, W, H, unit) {
    if (pts.length < 2) return `<p class="muted sm chart-empty">${t('prog.chartEmpty')}</p>`;
    const padL = 44, padR = 16, padT = 34, padB = 30;
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
    const x0 = Math.min(...xs), x1 = Math.max(...xs);
    let y0 = Math.min(...ys), y1 = Math.max(...ys);
    const span = y1 - y0 || Math.abs(y1) * 0.2 || 1;
    const step = niceStep(span / 3);
    y0 = Math.floor((y0 - span * 0.08) / step) * step;
    y1 = Math.ceil((y1 + span * 0.08) / step) * step;
    const X = (x) => padL + ((x - x0) / (x1 - x0 || 1)) * (W - padL - padR);
    const Y = (y) => padT + (1 - (y - y0) / (y1 - y0 || 1)) * (H - padT - padB);
    let grid = '';
    for (let v = y0; v <= y1 + 1e-9; v += step) {
      grid += `<line x1="${padL}" x2="${W - padR}" y1="${Y(v)}" y2="${Y(v)}" class="gl"/><text x="${padL - 8}" y="${Y(v) + 4}" text-anchor="end" class="ax">${fmtInt(v)}</text>`;
    }
    const line = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)} ${Y(p.y).toFixed(1)}`).join(' ');
    const area = `${line} L${X(x1).toFixed(1)} ${Y(y0)} L${X(x0).toFixed(1)} ${Y(y0)} Z`;
    const dots = pts.map((p, i) => {
      const last = i === pts.length - 1;
      const cx = X(p.x), cy = Y(p.y);
      const label = `${fmt(p.y)} ${unit} · ${dShort(new Date(p.x))}`;
      const tw = label.length * 6.6 + 16;
      const tx = clamp(cx - tw / 2, 2, W - tw - 2);
      return `<g class="pt ${last ? 'last' : ''}" data-m="pt-${i}">
        <circle class="hit" cx="${cx}" cy="${cy}" r="14"/>
        <circle class="dot" cx="${cx}" cy="${cy}" r="${last ? 6 : 4}"/>
        <g class="tip"><rect x="${tx}" y="${cy - 34}" width="${tw}" height="24" rx="6"/><text x="${tx + tw / 2}" y="${cy - 18}" text-anchor="middle">${esc(label)}</text></g>
      </g>`;
    }).join('');
    const xl = [pts[0], pts[pts.length - 1]].map((p, i) =>
      `<text x="${X(p.x)}" y="${H - 8}" text-anchor="${i ? 'end' : 'start'}" class="ax">${dShort(new Date(p.x))}</text>`).join('');
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t('prog.chart'))}">${grid}<path d="${area}" class="area"/><path d="${line}" class="ln"/>${xl}${dots}</svg>`;
  }

  // Graafik: suurim raskus trenni kohta; kehakaaluga harjutusel parim seeria (kordused)
  function chartCard(d, item) {
    const sessions = state.history.filter((s) => s.exercises.some((x) => exKey(x.name) === item.key));
    const hasKg = sessions.some((s) => s.exercises.some((x) => exKey(x.name) === item.key && x.sets.some((st) => st.kg > 0)));
    const pts = sessions.map((s) => {
      const x = s.exercises.find((q) => exKey(q.name) === item.key);
      return { x: s.date, y: hasKg ? Math.max(...x.sets.map((st) => st.kg)) : Math.max(...x.sets.map((st) => st.reps)) };
    });
    const unit = hasKg ? 'kg' : t('unitReps');
    const first = pts[0], last = pts[pts.length - 1];
    let delta = '';
    if (pts.length > 1) {
      const dv = last.y - first.y;
      const wk = Math.max(1, Math.round((last.x - first.x) / (7 * DAY_MS)));
      delta = `<div class="delta ${dv < 0 ? 'neg' : ''}">${dv > 0 ? '+' : ''}${fmt(dv)} ${unit} ${t('prog.inWeeks', wk)}</div>`;
    }
    const W = d === 't' ? 620 : 318, H = d === 't' ? 300 : 200;
    return `<section class="card chartcard" data-m="chart-card">
      <div class="overline">${esc(exLabel(item.name))} · ${hasKg ? t('prog.heaviest') : t('prog.bestReps')}</div>
      <div class="big-val num">${last ? fmt(last.y) : '—'}<small> ${unit}</small></div>
      ${delta}
      <div class="chart" data-m="chart">${chartSVG(pts, W, H, unit)}</div>
    </section>`;
  }

  function sessionDetail(id, d) {
    const s = findSession(id);
    if (!s) return `<p class="muted">${t('hist.notFound')}</p>`;
    const dt = new Date(s.date);
    const m = mass(sessionVolume(s));
    const blocks = s.exercises.map((ex, i) => `<section class="sx" data-m="sx-${i}">
        <div class="sx-hd"><span class="exn">${i + 1}</span><h3 class="sx-name">${esc(exLabel(ex.name))}</h3></div>
        <ol>${ex.sets.map((st, j) => `<li><span class="muted">${t('setN', j + 1)}</span><b class="num">${liftLabel(st.kg, st.reps)}</b></li>`).join('')}</ol>
      </section>`).join('');
    return `<div class="sd-head" data-m="sd-head"><div class="overline">${dLong(dt)}</div><h1 class="h2">${esc(sessionTitle(s))}</h1></div>
      <div class="tiles">${tile('dur', s.duration, 'min', t('duration'))}${tile('sets', sessionSets(s), '', t('sets'))}${tile('vol', m.v, m.u, t('volume'))}</div>
      <div class="${d === 't' ? 'sx-grid' : ''}">${blocks}</div>
      <button class="btn link danger wide sd-delete" data-action="del-session" data-id="${s.id}" data-m="sd-delete">${icon('trash', 16)} ${t('hist.delete')}</button>`;
  }

  function exBlock(ex, i) {
    const name = exLabel(ex.name);
    const rows = ex.sets.map((s, j) => `<tr class="${s.done ? 'done' : ''}" data-m="row-${i}-${j}">
        <td class="sn">${j + 1}</td>
        <td><input class="cell" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="—" data-action="field" data-e="${i}" data-s="${j}" data-f="kg" data-m="kg-${i}-${j}" value="${esc(s.kg)}" aria-label="${esc(t('wk.kgLabel', name, j + 1))}"></td>
        <td><input class="cell" type="text" inputmode="numeric" autocomplete="off" spellcheck="false" placeholder="—" data-action="field" data-e="${i}" data-s="${j}" data-f="reps" data-m="reps-${i}-${j}" value="${esc(s.reps)}" aria-label="${esc(t('wk.repsLabel', name, j + 1))}"></td>
        <td><button class="chk ${s.done ? 'on' : ''}" data-action="toggle-set" data-e="${i}" data-s="${j}" data-m="chk-${i}-${j}" aria-pressed="${s.done}" aria-label="${esc(t('wk.doneLabel', j + 1))}">${icon('check', 16)}</button></td>
      </tr>`).join('');
    return `<section class="exb" data-m="exb-${i}">
      <div class="exb-hd"><span class="exn">${i + 1}</span><span class="exb-name">${esc(name)}</span></div>
      <div class="exb-prev">${ex.prev ? `${t('wk.last')} ${prevLabel(ex.prev)}` : t('wk.first')}</div>
      <table class="sets"><thead><tr><th>${t('wk.set')}</th><th>kg</th><th>${t('wk.reps')}</th><th><span class="sr">${t('wk.done')}</span></th></tr></thead><tbody>${rows}</tbody></table>
      <button class="addset" data-action="add-set" data-e="${i}" data-m="addset-${i}">${icon('plus', 16)} ${t('wk.addSet')}</button>
    </section>`;
  }

  function restBar() {
    const R = state.workout?.rest;
    if (!R) return '';
    const left = Math.max(0, (R.until - Date.now()) / 1000);
    return `<div class="restbar" data-m="restbar">
      <div class="rb-top"><span>${t('rest.title')}</span><b class="num" data-live="rest">${clock(Math.ceil(left))}</b></div>
      <div class="rb-track"><span data-live="restfill" style="width:${clamp((100 * left) / R.total, 0, 100)}%"></span></div>
      <div class="rb-btns">
        <button data-action="rest-adj" data-d="-15" data-m="rest-minus">−15 s</button>
        <button data-action="rest-adj" data-d="15" data-m="rest-plus">+15 s</button>
        <button data-action="rest-skip" data-m="rest-skip">${t('rest.skip')}</button>
      </div>
    </div>`;
  }

  function miniBar() {
    const W = state.workout;
    if (!W || state.workoutOpen) return '';
    return `<button class="minibar" data-action="open-workout" data-m="minibar">
      <span class="mb-dot"></span>
      <span class="mb-t"><b>${t('mini.title')}</b><span>${esc(workoutTitle(W))} · <span class="num" data-live="elapsed">${clock((Date.now() - W.startedAt) / 1000)}</span></span></span>
      <span class="mb-open">${t('mini.open')} ${icon('chevU', 16)}</span>
    </button>`;
  }

  function sheetHtml() {
    const sh = state.sheet;
    if (!sh) return '';
    let inner = '';
    const option = (action, val, isOn, badge, name, desc, m) => `<button class="langopt ${isOn ? 'on' : ''}" role="radio" aria-checked="${isOn}" data-action="${action}" data-val="${val}" data-m="${m}">
        <span class="lcode ${badge.startsWith('<') ? 'opt-ic' : ''}">${badge}</span><span class="ltxt"><b>${name}</b><small>${desc}</small></span><span class="lchk">${icon('check', 20)}</span>
      </button>`;
    if (sh.type === 'cancel') {
      inner = `<h2 class="h3">${t('cancel.title')}</h2>
        <p class="muted">${t('cancel.text')}</p>
        <button class="btn primary big" data-action="sheet-close" data-m="sheet-keep">${t('cancel.keep')}</button>
        <button class="btn link danger wide" data-action="cancel-workout" data-m="sheet-cancel">${t('cancel.confirm')}</button>`;
    } else if (sh.type === 'delete') {
      const name = state.draft ? state.draft.name.trim() || '…' : '…';
      inner = `<h2 class="h3">${esc(t('del.title', name))}</h2>
        <p class="muted">${t('del.text')}</p>
        <button class="btn primary big" data-action="sheet-close" data-m="del-keep">${t('del.keep')}</button>
        <button class="btn link danger wide" data-action="delete-preset" data-m="del-confirm">${icon('trash', 16)} ${t('del.confirm')}</button>`;
    } else if (sh.type === 'lang') {
      inner = `<h2 class="h3">${t('lang.title')}</h2>
        <p class="muted sm">${t('lang.sub')}</p>
        <div class="langlist" role="radiogroup" aria-label="${esc(t('lang.title'))}">
          ${option('set-lang', 'et', lang() === 'et', 'ET', 'Eesti keel', 'Estonian', 'lang-et')}
          ${option('set-lang', 'en', lang() === 'en', 'EN', 'English', 'inglise keel', 'lang-en')}
        </div>
        <button class="btn outline big" data-action="sheet-close" data-m="lang-close">${t('close')}</button>`;
    } else if (sh.type === 'theme') {
      inner = `<h2 class="h3">${t('theme.title')}</h2>
        <p class="muted sm">${t('theme.sub')}</p>
        <div class="langlist" role="radiogroup" aria-label="${esc(t('theme.title'))}">
          ${option('set-theme', 'light', themePref === 'light', icon('sun', 22), t('theme.light'), t('theme.lightDesc'), 'theme-light')}
          ${option('set-theme', 'dark', themePref === 'dark', icon('moon', 22), t('theme.dark'), t('theme.darkDesc'), 'theme-dark')}
          ${option('set-theme', 'system', themePref === 'system', icon('auto', 22), t('theme.system'), t('theme.systemDesc', t('theme.now.' + systemTheme())), 'theme-system')}
        </div>
        <button class="btn outline big" data-action="sheet-close" data-m="theme-close">${t('close')}</button>`;
    }
    return `<div class="sheet-wrap" data-action="sheet-close" data-m="sheet-bg"><div class="sheet" data-action="noop" data-m="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${inner}</div></div>`;
  }

  // ---------------------------------------------------------------- ekraanid
  function viewTrain(d) {
    const head = pageHead(d, { over: dLong(new Date()), title: t('train.title') });
    if (d === 'p') return scr('trenn', head + planCard() + streakCard() + presetsSection() + recentList(3));
    return scr('trenn', head + `<div class="train-grid"><div>${planCard()}${presetsSection()}</div><div>${streakCard()}${recentList(5)}</div></div>`);
  }

  function viewEditor(d) {
    const D = state.draft;
    if (!D) { state.stack = state.stack.filter((x) => x.type !== 'edit'); return viewTab(d); }
    const title = D.id ? t('ed.editTitle') : t('ed.newTitle');
    const listId = 'exlist-' + d;
    const rows = D.exercises.map((e, i) => `<div class="ed-ex" data-m="ed-ex-${i}">
        <span class="exn">${i + 1}</span>
        <input class="field ed-exname" type="text" list="${listId}" autocomplete="off" spellcheck="false" data-action="draft-ex" data-i="${i}" data-m="ed-exname-${i}" value="${esc(e.name)}" placeholder="${esc(t('ed.exPh'))}" aria-label="${esc(t('ed.exAria', i + 1))}">
        ${stepper(i, 'sets', e.sets, t('ed.sets'))}
        ${stepper(i, 'reps', e.reps, t('ed.reps'))}
        <button class="icbtn sm ed-del" data-action="draft-remove" data-i="${i}" data-m="ed-del-${i}" aria-label="${esc(t('ed.remove', e.name.trim() || i + 1))}">${icon('x', 16)}</button>
      </div>`).join('');
    const have = new Set(D.exercises.filter((e) => e.name.trim()).map((e) => exKey(e.name)));
    const quick = QUICK.filter((id) => !have.has(id)).slice(0, 8)
      .map((id) => `<button class="chip" data-action="draft-quick" data-val="${id}" data-m="ed-chip-${id}">${icon('plus', 14)}${esc(tr(CATALOG[id]))}</button>`).join('');
    const form = `
      <label class="lbl" for="ed-name-${d}">${t('ed.name')}</label>
      <input id="ed-name-${d}" class="field ed-name" type="text" autocomplete="off" spellcheck="false" data-action="draft-name" data-m="ed-name" value="${esc(D.name)}" placeholder="${esc(t('ed.namePh'))}">
      <div class="lbl ed-days-lbl">${t('ed.days')}</div>
      <div class="daypick" role="group" aria-label="${esc(t('ed.days'))}">${t('wd').map((l, i) => {
        const on = (D.days || []).includes(i);
        return `<button class="dayp ${on ? 'on' : ''}" data-action="draft-day" data-val="${i}" data-m="ed-day-${i}" aria-pressed="${on}" aria-label="${esc(cap(wdName(i)))}" title="${esc(cap(wdName(i)))}">${l}</button>`;
      }).join('')}</div>
      <p class="muted sm ed-hint">${t('ed.daysHint')}</p>
      <div class="sec-hd"><h2 class="h3">${t('ed.exercises')}</h2></div>
      <div class="ed-list">${rows || `<p class="muted sm ed-none">${t('ed.noEx')}</p>`}</div>
      <button class="addset ed-add" data-action="draft-add" data-m="ed-add">${icon('plus', 16)} ${t('ed.addEx')}</button>
      ${quick ? `<div class="ed-quick"><div class="overline">${t('ed.quick')}</div><div class="chips wrap">${quick}</div></div>` : ''}
      ${D.id ? `<button class="btn link danger wide ed-delete" data-action="ask-delete" data-m="ed-delete">${icon('trash', 16)} ${t('ed.delete')}</button>` : ''}
      ${datalist(listId)}`;
    if (d === 'p') {
      return `<div class="topnav"><button class="icbtn" data-action="back" data-m="btn-back" aria-label="${esc(t('back'))}">${icon('back')}</button><span class="topnav-t">${title}</span><button class="btn primary sm" data-action="draft-save" data-m="ed-save">${t('save')}</button></div>`
        + scr('editor', form, 'with-topnav');
    }
    return scr('editor', `<div class="t-topnav"><button class="icbtn" data-action="back" data-m="btn-back" aria-label="${esc(t('back'))}">${icon('back')}</button><span class="crumb">${t('tab.trenn')} / <b>${title}</b></span><span class="sp"></span><button class="btn primary" data-action="draft-save" data-m="ed-save">${icon('check', 18)} ${t('save')}</button></div>
      <div class="ed-wrap">${form}</div>`);
  }

  function viewHistory(d, selId) {
    const hs = state.history.slice().reverse();
    const m = mass(totalVolume());
    const groups = [];
    const thisMon = mondayOf(new Date()).getTime();
    for (const s of hs) {
      const mon = mondayOf(new Date(s.date));
      const key = mon.getTime();
      let g = groups[groups.length - 1];
      if (!g || g.key !== key) {
        const label = key === thisMon ? t('hist.thisWeek') : key === addDays(new Date(thisMon), -7).getTime() ? t('hist.lastWeek') : weekRange(mon);
        g = { key, label, items: [] };
        groups.push(g);
      }
      g.items.push(s);
    }
    const sel = d === 't' ? selId || (hs[0] && hs[0].id) : null;
    const edit = state.editHist && hs.length > 0;
    const tools = `<div class="list-tools" data-m="hist-tools"><span class="muted sm">${t('hist.sub', hs.length, m.v, m.u)}</span>${hs.length ? `<button class="btn link sm ${edit ? 'on' : ''}" data-action="hist-edit" data-m="hist-edit" aria-pressed="${edit}">${edit ? `${icon('check', 16)} ${t('editDone')}` : `${icon('pencil', 16)} ${t('edit')}`}</button>` : ''}</div>`;
    const list = pageHead(d, { title: t('hist.title') }) + tools
      + (groups.length ? groups.map((g) => `<div class="grp">${g.label}</div>${g.items.map((s) => histItem(s, s.id === sel, edit)).join('')}`).join('')
        : `<div class="empty" data-m="empty"><b>${t('hist.empty')}</b><span>${t('hist.emptySub')}</span></div>`);
    if (d === 'p') return scr('ajalugu', list);
    return `<div class="md"><main class="scr md-list" data-scroll="ajalugu">${list}</main>
      <main class="scr md-detail" data-scroll="session-${sel || 'none'}">${sel ? sessionDetail(sel, 't') : ''}</main></div>`;
  }

  function viewSession(d, id) {
    if (d === 'p') {
      return `<div class="topnav"><button class="icbtn" data-action="back" data-m="btn-back" aria-label="${esc(t('back'))}">${icon('back')}</button><span class="topnav-t">${t('hist.workout')}</span><span class="icbtn-sp"></span></div>`
        + scr('session-' + id, sessionDetail(id, d), 'with-topnav');
    }
    return scr('session-' + id, `<div class="t-topnav"><button class="icbtn" data-action="back" data-m="btn-back" aria-label="${esc(t('back'))}">${icon('back')}</button><span class="crumb">${t('tab.' + state.tab)} / <b>${t('hist.workout')}</b></span></div>${sessionDetail(id, d)}`);
  }

  function viewProgress(d) {
    const head = pageHead(d, { title: t('prog.title') });
    const m = mass(totalVolume());
    const tiles = `<div class="tiles">${tile('workouts', state.history.length, '', t('prog.workouts'))}${tile('lifted', m.v, m.u, t('prog.lifted'))}${tile('streak', weekStreak(), '', t('prog.streak'))}</div>`;
    const list = trainedList();
    if (!list.length) return scr('areng', head + tiles + `<div class="empty" data-m="empty"><b>${t('prog.noData')}</b><span>${t('prog.noDataSub')}</span></div>`);
    let item = list.find((x) => x.key === state.progEx);
    if (!item) { item = list[0]; state.progEx = item.key; }
    const chips = `<div class="chips" data-scroll="exchips">${list.map((x) => `<button class="chip ${x.key === item.key ? 'on' : ''}" data-action="prog-ex" data-val="${esc(x.key)}" data-m="exc-${slug(x.key)}">${esc(exLabel(x.name))}</button>`).join('')}</div>`;
    const body = d === 't' ? `<div class="ana-grid wide">${chartCard(d, item)}${prCard()}</div>` : chartCard(d, item) + prCard();
    return scr('areng', head + tiles + chips + body);
  }

  function viewWorkout(d) {
    const W = state.workout;
    const doneSets = W.exercises.reduce((a, e) => a + e.sets.filter((s) => s.done).length, 0);
    const allSets = W.exercises.reduce((a, e) => a + e.sets.length, 0);
    const vol = W.exercises.reduce((a, e) => a + setsVolume(e.sets.filter((s) => s.done)), 0);
    const elapsed = clock((Date.now() - W.startedAt) / 1000);
    const title = esc(workoutTitle(W));
    const sub = t('pre.exCount', W.exercises.length);
    const top = `<div class="wk-top" data-m="wk-top">
      <button class="chipbtn" data-action="hide-workout" data-m="wk-hide" aria-label="${esc(t('wk.hide'))}">${icon('chevD', 18)}</button>
      <span class="chipbtn timer" data-m="wk-timer">${icon('timer', 17)}<b class="num" data-live="elapsed">${elapsed}</b></span>
      ${d === 't' ? `<span class="wk-top-title"><b>${title}</b><span class="muted sm">${sub}</span></span>` : '<span class="sp"></span>'}
      <button class="btn primary sm" data-action="finish" data-m="wk-finish">${t('wk.finish')}</button>
    </div>`;
    const blocks = W.exercises.map((ex, i) => exBlock(ex, i)).join('');
    const empty = W.exercises.length ? '' : `<p class="muted wk-empty" data-m="wk-empty">${t('wk.noEx')}</p>`;
    const addEx = `<div class="addex" data-m="addex">
      <input class="field" type="text" list="exlist-${d}" autocomplete="off" spellcheck="false" data-action="wk-newex" data-m="wk-newex" value="${esc(W.newEx || '')}" placeholder="${esc(t('wk.addExPh'))}" aria-label="${esc(t('wk.addExPh'))}">
      <button class="btn soft" data-action="wk-addex" data-m="wk-addex">${icon('plus', 16)} ${t('wk.add')}</button>
    </div>${datalist('exlist-' + d)}`;
    const cancel = `<button class="btn link danger wide" data-action="ask-cancel" data-m="wk-cancel">${t('wk.cancel')}</button>`;
    if (d === 'p') {
      const head = `<div class="wk-title" data-m="wk-title"><h1 class="h2">${title}</h1><div class="muted sm">${sub}</div></div>`;
      return top + scr('workout', head + empty + blocks + addEx + cancel, 'wkscr') + restBar();
    }
    const side = `<aside class="wk-side" data-m="wk-side">
      <div class="card side-card" data-m="wk-summary">
        <div class="overline">${t('wk.status')}</div>
        <div class="side-stats">
          <div><b class="num" data-live="elapsed">${elapsed}</b><span>${t('duration')}</span></div>
          <div><b class="num">${doneSets} / ${allSets}</b><span>${t('sets')}</span></div>
          <div><b class="num">${fmtInt(vol)} kg</b><span>${t('volume')}</span></div>
        </div>
        <div class="progress" aria-hidden="true"><span style="width:${allSets ? Math.round((doneSets / allSets) * 100) : 0}%"></span></div>
      </div>
      ${restBar()}${cancel}
    </aside>`;
    return top + `<div class="wk-body">${scr('workout', `${empty}<div class="wk-cols">${blocks}</div>${addEx}`, 'wkscr')}${side}</div>`;
  }

  function viewSummary(d) {
    const top = topOf();
    const s = findSession(top.sid);
    if (!s) { state.stack = []; return viewTab(d); }
    const m = mass(sessionVolume(s));
    const recs = top.records || [];
    const recHtml = recs.length
      ? `<h2 class="h3">${t('sum.records')}</h2>${recs.map((r) => `<div class="rec" data-m="rec-${slug(exKey(r.name))}"><span class="star">${icon('star', 20)}</span><span class="rec-t"><b>${esc(exLabel(r.name))}</b><small>${t('sum.prevBest', liftLabel(r.pkg, r.preps))}</small></span><span class="rec-v num">${liftLabel(r.kg, r.reps)}</span></div>`).join('')}`
      : `<p class="muted">${t('sum.noRecords')}</p>`;
    const savePreset = s.presetId ? '' : `<button class="btn outline big" data-action="save-as-preset" data-id="${s.id}" data-m="sum-save">${icon('plus', 18)} ${t('sum.savePreset')}</button>`;
    return scr('summary', `<div class="sum" data-m="sum">
      <div class="sum-check">${icon('check', 44)}</div>
      <h1 class="h1">${t('sum.title')}</h1>
      <p class="sub">${esc(sessionTitle(s))}</p>
      <div class="tiles">${tile('dur', s.duration, 'min', t('duration'))}${tile('sets', sessionSets(s), '', t('sets'))}${tile('vol', m.v, m.u, t('volume'))}</div>
      <div class="recs">${recHtml}</div>
      <div class="sum-btns">${savePreset}<button class="btn primary big" data-action="summary-done" data-m="sum-done">${t('sum.done')}</button></div>
    </div>`, 'sum-scr');
  }

  function viewTab(d) {
    const top = topOf();
    if (top && top.type === 'edit') return viewEditor(d);
    if (top && top.type === 'session') {
      if (!findSession(top.id)) { state.stack.pop(); return viewTab(d); }
      return d === 't' && state.tab === 'ajalugu' ? viewHistory(d, top.id) : viewSession(d, top.id);
    }
    switch (state.tab) {
      case 'ajalugu': return viewHistory(d, null);
      case 'areng': return viewProgress(d);
      default: return viewTrain(d);
    }
  }

  const TABS = [{ id: 'trenn', icon: 'dumbbell' }, { id: 'ajalugu', icon: 'history' }, { id: 'areng', icon: 'chart' }];

  function renderApp(d) {
    const top = topOf();
    let body;
    let full = false;
    if (state.workout && state.workoutOpen) { body = viewWorkout(d); full = true; }
    else if (top && top.type === 'summary') { body = viewSummary(d); full = true; }
    else body = viewTab(d);
    const toastHtml = toastMarkup();
    if (d === 'p') {
      const nav = full ? '' : `<nav class="tabbar">${TABS.map((x) => `<button class="tab ${state.tab === x.id ? 'on' : ''}" data-action="tab" data-tab="${x.id}" data-m="nav-${x.id}">${icon(x.icon, 24)}<span>${t('tab.' + x.id)}</span></button>`).join('')}</nav>`;
      return { cls: full ? 'is-full' : '', html: body + (full ? '' : miniBar()) + nav + sheetHtml() + toastHtml };
    }
    const rail = full ? '' : `<aside class="rail"><div class="rail-logo" data-m="logo">${logo(30)}</div>${TABS.map((x) => `<button class="rail-item ${state.tab === x.id ? 'on' : ''}" data-action="tab" data-tab="${x.id}" data-m="nav-${x.id}">${icon(x.icon, 24)}<span>${t('tab.' + x.id)}</span></button>`).join('')}
      <button class="rail-item rail-theme" data-action="theme-menu" data-m="theme-btn" aria-label="${esc(t('theme.title'))}: ${esc(t('theme.short.' + themePref))}">${icon(themeIcon(themePref), 24)}<span>${t('theme.short.' + themePref)}</span></button>
      <button class="rail-item rail-lang" data-action="lang-menu" data-m="lang-btn" aria-label="${esc(t('lang.title'))}: ${esc(t('lang.current'))}">${icon('globe', 24)}<span>${t('lang.short')}</span></button></aside>`;
    return { cls: full ? 'is-full' : '', html: rail + `<div class="t-main">${body}${full ? '' : miniBar()}</div>` + sheetHtml() + toastHtml };
  }

  // Lehe keel, pealkiri ja kujundus (ka iPhone'i olekuriba värv) järgivad rakenduse seadeid.
  function applyShell() {
    const th = effectiveTheme();
    if (document.documentElement.dataset.theme !== th) document.documentElement.dataset.theme = th;
    const bar = document.querySelector('meta[name="theme-color"]');
    const barColor = th === 'dark' ? '#161917' : '#F6F1E7';
    if (bar && bar.getAttribute('content') !== barColor) bar.setAttribute('content', barColor);
    const l = lang();
    if (document.documentElement.lang !== l) document.documentElement.lang = l;
    const title = t('shell.title');
    if (document.title !== title) document.title = title;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const v = t(el.dataset.i18n);
      if (el.textContent !== v) el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
  }

  // ---------------------------------------------------------------- joonistamine
  const root = document.getElementById('app-phone');
  const inputFocused = () => { const ae = document.activeElement; return !!ae && ae.tagName === 'INPUT' && root.contains(ae); };

  function render() {
    // Kerimiskohad ja fookus jäävad pärast uuesti joonistamist samaks
    const snap = {};
    root.querySelectorAll('[data-scroll]').forEach((el) => { snap[el.dataset.scroll] = [el.scrollTop, el.scrollLeft]; });
    const ae = document.activeElement;
    let focus = null;
    if (ae && ae.dataset && ae.dataset.m && root.contains(ae)) {
      focus = { m: ae.dataset.m, s: ae.selectionStart, e: ae.selectionEnd, input: ae.tagName === 'INPUT' };
    }
    const out = renderApp('p');
    root.className = `app-root p ${out.cls}`;
    root.innerHTML = out.html;
    root.querySelectorAll('[data-scroll]').forEach((el) => {
      const v = snap[el.dataset.scroll];
      if (v) { el.scrollTop = v[0]; el.scrollLeft = v[1]; }
    });
    if (pendingFocus) {
      const el = root.querySelector(`[data-m="${pendingFocus}"]`);
      pendingFocus = null;
      if (el) { el.focus(); focus = null; }
    }
    if (focus) {
      const el = root.querySelector(`[data-m="${focus.m}"]`);
      if (el) {
        el.focus({ preventScroll: true });
        if (focus.input && focus.s != null) { try { el.setSelectionRange(focus.s, focus.e); } catch (e) { /* ei toeta */ } }
      }
    }
    applyShell();
    save();
  }

  // Teavitus (toast) lisatakse otse lehele, ilma kogu vaadet uuesti joonistamata,
  // et iPhone'is ei sulguks klaviatuur, kui parasjagu numbreid sisestad.
  function showToastNow() {
    root.querySelectorAll('.toast').forEach((n) => n.remove());
    if (state.toast) root.insertAdjacentHTML('beforeend', toastMarkup());
  }

  // ---------------------------------------------------------------- sündmused
  root.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el || !root.contains(el) || el.tagName === 'INPUT') return;
    if (el.tagName === 'LABEL') return;
    act(el.dataset.action, el.dataset);
  });
  root.addEventListener('input', (e) => {
    const el = e.target;
    if (el && el.dataset && el.dataset.action) onInput(el);
  });
  root.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
    e.preventDefault();
    const a = e.target.dataset.action;
    if (a === 'wk-newex') act('wk-addex', {});
    else if (a === 'draft-ex') act('draft-add', {});
    else e.target.blur();
  });
  root.addEventListener('focusin', (e) => {
    if (e.target.classList && e.target.classList.contains('cell')) e.target.select();
  });
  // iPhone: kui klaviatuur sulgub, võib leht jääda pisut üles nihkesse – tõstame tagasi paika.
  root.addEventListener('focusout', () => setTimeout(() => { if (!inputFocused()) window.scrollTo(0, 0); }, 60));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.sheet) { state.sheet = null; render(); }
  });

  // „Süsteemi järgi“: kui telefon lülitub heledalt tumedale (või vastupidi), muutub ka rakendus.
  if (darkMq && darkMq.addEventListener) darkMq.addEventListener('change', () => { if (themePref === 'system' || state.sheet?.type === 'theme') render(); });

  // ---------------------------------------------------------------- taimer
  setInterval(() => {
    const S = state;
    if (S.toast && Date.now() > S.toast.until) { if (S.toast.undo) undoBuf = null; S.toast = null; root.querySelectorAll('.toast').forEach((n) => n.remove()); }
    const W = S.workout;
    if (W) {
      if (W.rest && Date.now() >= W.rest.until) {
        W.rest = null;
        toast(t('toast.restOver'));
        root.querySelectorAll('[data-m="restbar"]').forEach((n) => n.remove());
        showToastNow();
        save();
      }
      const el = clock((Date.now() - W.startedAt) / 1000);
      document.querySelectorAll('[data-live="elapsed"]').forEach((n) => { if (n.textContent !== el) n.textContent = el; });
      if (W.rest) {
        const left = Math.max(0, (W.rest.until - Date.now()) / 1000);
        const txt = clock(Math.ceil(left));
        document.querySelectorAll('[data-live="rest"]').forEach((n) => { if (n.textContent !== txt) n.textContent = txt; });
        document.querySelectorAll('[data-live="restfill"]').forEach((n) => { n.style.width = clamp((100 * left) / W.rest.total, 0, 100) + '%'; });
      }
    }
  }, 250);

  // ---------------------------------------------------------------- käivitus
  render();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!inputFocused()) render(); });

  // Rakendus läheb taustale (telefon lukku, teine äpp ette): salvesta kohe.
  // Tagasi tulles uuenda vaade, et „Täna“ / „Eile“ ja nädala ring oleksid õiged.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') saveNow();
    else if (!inputFocused()) render();
  });
  window.addEventListener('pagehide', saveNow);

  // Võrguühenduseta töö: sw.js salvestab rakenduse failid telefoni (töötab https-aadressil või localhostis).
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => { /* ilma selleta töötab rakendus ikka, aga vajab internetti */ });
    });
  }
  // Palu, et telefon ei kustutaks rakenduse andmeid ise ära, kui ruumi jääb vähe.
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
})();
