/* Records the Tamil voice of the ML Shorts and the 60-second stories (voice ta-IN-PallaviNeural, as in Step2Code,
   at normal speed: Shorts need pace; students can change the speed with the 1× button).

   Every scene has `ta`: what the voice says, in Tamil script (a guess scene also has `whyTa`, read after the tap).
   Needs edge-tts once (free, no account):   python -m pip install edge-tts

     node tools/tamil_voice.js                  record new or changed lines (finished files are kept)
     node tools/tamil_voice.js --check          only check the ta lines, record nothing
     node tools/tamil_voice.js --only trap-23,s09   just these Shorts / stories (and the shared lines)

   Files: audio/ta/<Short id or sNN>/<scene>-<fingerprint>.mp3, shared lines in audio/ta/_/.
   The player finds a file by the fingerprint of its text (VOICE.name in js/story.js), so a changed line is simply
   recorded again and the old file is deleted. edge-tts uses Microsoft Edge's "Read aloud" service: free, but not an
   official service, so it may stop working one day; the MP3s already made keep working either way. */
const fs = require('fs'), path = require('path'), vm = require('vm'), os = require('os');
const { spawn } = require('child_process');

const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'audio', 'ta');
const VOICE_NAME = 'ta-IN-PallaviNeural', RATE = '+0%', PY = process.env.PYTHON || 'python', JOBS = 4;
const args = process.argv.slice(2), CHECK = args.includes('--check');
const oi = args.indexOf('--only'), ONLY = oi >= 0 ? new Set(String(args[oi + 1] || '').split(',').filter(Boolean)) : null;

/* load the player (for VOICE.name and the shared lines), the Shorts and the stories, as the browser does */
const ctx = { console, SHORTS: [] }; ctx.window = ctx; vm.createContext(ctx);
const broken = [];
const run = f => { try { vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f }); } catch (e){ if (f === 'js/story.js') throw e; broken.push(`${f}: ${e.message}`); } };
run('js/story.js');
const SHORT_FILES = ['trap1', 'trap2', 'live1', 'live2', 'decode1', 'decode2', 'race', 'cheat', 'road'];
SHORT_FILES.forEach(f => run(`shorts/${f}.js`));
fs.readdirSync(path.join(ROOT, 'stories')).filter(f => /^s\d+\.js$/.test(f)).sort().forEach(f => run(`stories/${f}`));
const NAME = vm.runInContext('VOICE.name', ctx), TA = vm.runInContext('STORY.TA', ctx);
broken.forEach(m => console.log('   ❌ could not load ' + m));
if (broken.length && !CHECK){ console.error('Fix the files above first.'); process.exit(1); }

/* every line to record: { dir, key, text, where } */
const lines = [], missing = [];
const add = (dir, key, text, where) => lines.push({ dir, key: String(key), text, where });
add('_', 'ok', TA.ok, 'shared'); add('_', 'no', TA.no, 'shared'); add('_', 'end', TA.end, 'shared');
const scenesOf = (dir, scenes) => scenes.forEach((s, i) => {
  if (s.ta) add(s.vid || dir, s.vk ?? i, s.ta, `${dir} scene ${i + 1} (${s.t})`); else missing.push(`${dir} scene ${i + 1} (${s.t}): no ta`);
  if (s.t === 'guess'){ if (s.whyTa) add(s.vid || dir, (s.vk ?? i) + 'w', s.whyTa, `${dir} scene ${i + 1} why`); else missing.push(`${dir} scene ${i + 1}: guess without whyTa`); }
});
ctx.SHORTS.forEach(S => scenesOf(S.id, S.scenes));
Object.keys(ctx.STORIES).map(Number).sort((a, b) => a - b).forEach(n => { if (ctx.STORIES[n].scenes) scenesOf('s' + String(n).padStart(2, '0'), ctx.STORIES[n].scenes); });

/* checks: Tamil script, nothing the voice would read strangely, not too long */
const warn = [];
for (const L of lines){
  const where = `${L.where}: "${L.text.slice(0, 40)}…"`;
  if (!/[஀-௿]/.test(L.text)) warn.push(`${where} is not in Tamil script`);
  const latin = L.text.match(/[A-Za-z]{3,}/g); if (latin) warn.push(`${where} has English letters (${latin.slice(0, 3).join(', ')}): write them in Tamil letters`);
  if (/[*_`#→←×÷≈≤≥∑√]|\p{Extended_Pictographic}/u.test(L.text)) warn.push(`${where} has a symbol or emoji the voice cannot read: use words`);
  const sec = L.text.length / 8, max = /step|why|guess/.test(L.where) ? 16 : 13;   // Pallavi reads about 8 characters a second if (sec > max) warn.push(`${where} is long (about ${Math.round(sec)} s spoken)`);
}
const shown = ONLY ? lines.filter(L => L.dir === '_' || ONLY.has(L.dir)) : lines;
const showMiss = ONLY ? missing.filter(m => ONLY.has(m.split(' ')[0])) : missing;
const showWarn = ONLY ? warn.filter(w => ONLY.has(w.split(' ')[0]) || w.startsWith('shared')) : warn;
console.log(`🗣  ${shown.length} lines, ${shown.reduce((a, L) => a + L.text.length, 0)} characters${showMiss.length ? `, ${showMiss.length} scenes still without a voice line` : ''}`);
showMiss.slice(0, 40).forEach(m => console.log('   · ' + m)); if (showMiss.length > 40) console.log(`   · … and ${showMiss.length - 40} more`);
showWarn.forEach(w => console.log('   ⚠ ' + w));
if (CHECK) process.exit(showWarn.length ? 1 : 0);

/* record */
const ok = spawnSyncOk([PY, '-m', 'edge_tts', '--version']);
function spawnSyncOk(cmd){ try { return require('child_process').spawnSync(cmd[0], cmd.slice(1), { encoding: 'utf8' }).status === 0; } catch { return false; } }
if (!ok){ console.error('❌ edge-tts is not installed. Run:  python -m pip install edge-tts'); process.exit(1); }

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'ml-lab-voice-'));
const record = (L, file) => new Promise((resolve, reject) => {
  const txt = path.join(TMP, `${L.dir}-${L.key}.txt`);
  fs.writeFileSync(txt, L.text, 'utf8');   // a file, so Tamil letters survive the Windows command line
  const tryOnce = n => {
    const p = spawn(PY, ['-m', 'edge_tts', '--voice', VOICE_NAME, `--rate=${RATE}`, '--file', txt, '--write-media', file], { stdio: ['ignore', 'ignore', 'pipe'] });
    let err = ''; p.stderr.on('data', d => { err += d; });
    p.on('close', code => {
      if (code === 0 && fs.existsSync(file) && fs.statSync(file).size > 1000) return resolve();
      if (fs.existsSync(file)) fs.rmSync(file);
      if (n >= 4) return reject(new Error(`${L.where}: edge-tts failed (${err.trim().split('\n').pop()}). Run the script again: finished files are kept.`));
      setTimeout(() => tryOnce(n + 1), 2000 * n);
    });
  };
  tryOnce(1);
});

(async () => {
  const want = {}; lines.forEach(L => { (want[L.dir] = want[L.dir] || new Set()).add(NAME(L.key, L.text)); });
  const todo = shown.filter(L => !fs.existsSync(path.join(OUT, L.dir, NAME(L.key, L.text))));
  let made = 0, chars = 0, failed = 0;
  const queue = [...todo];
  const worker = async () => {
    while (queue.length){
      const L = queue.shift(), dir = path.join(OUT, L.dir);
      fs.mkdirSync(dir, { recursive: true });
      try { await record(L, path.join(dir, NAME(L.key, L.text))); made++; chars += L.text.length; }
      catch (e){ failed++; console.error('❌ ' + e.message); }
      if ((made + failed) % 25 === 0) console.log(`   … ${made + failed} of ${todo.length}`);
    }
  };
  await Promise.all(Array.from({ length: JOBS }, worker));
  /* old recordings of lines that changed, and folders of Shorts or stories that no longer exist */
  let removed = 0;
  if (!ONLY && fs.existsSync(OUT)) for (const d of fs.readdirSync(OUT)){
    const full = path.join(OUT, d); if (!fs.statSync(full).isDirectory()) continue;
    for (const f of fs.readdirSync(full)) if (f.endsWith('.mp3') && !(want[d] && want[d].has(f))){ fs.rmSync(path.join(full, f)); removed++; }
    if (!fs.readdirSync(full).length) fs.rmdirSync(full);
  }
  fs.rmSync(TMP, { recursive: true, force: true });
  let bytes = 0; if (fs.existsSync(OUT)) for (const d of fs.readdirSync(OUT)){ const full = path.join(OUT, d); if (fs.statSync(full).isDirectory()) for (const f of fs.readdirSync(full)) bytes += fs.statSync(path.join(full, f)).size; }
  console.log(`\n${failed ? '⚠' : '✅'} ${made} new, ${shown.length - todo.length} already there, ${removed} old removed, ${failed} failed (${chars} characters). audio/ta is now ${(bytes / 1048576).toFixed(1)} MB.`);
  console.log('   Then raise ver in js/course.js so browsers load the new player.');
  process.exit(failed ? 1 : 0);
})();
