/* ============================================================
   lettre.js — logique complète du site lettre pour Anas
   ============================================================ */

/* ── Contenu de la lettre ── */
const LETTRE = {
  greeting: "Pour mon précieux Anas,",
  paragraphs: [
    "Ces dernières semaines ont été difficiles pour nous. Pourtant, malgré tout, je suis heureuse que nous ayons traversé cela ensemble.",
    "Tu t'excuses parfois d'avoir été une partie de mon chagrin, mais tu te trompes. Tu te figes sur ces petites embrouilles alors qu'elles sont si insignifiantes face à tout ce que tu m'apportes au quotidien. Tu es l'incarnation même de mon bonheur. Je ne sais pas à quoi ressembleraient mes journées sans toi, et je ne veux même pas l'imaginer.",
    "Ta présence à mes côtés apporte un sens nouveau à ma vie. Elle m'apporte une paix et un bonheur que je n'aurais jamais cru pouvoir ressentir avec une telle intensité.",
    "Et j'espère avoir été à la hauteur pour toi aussi. Te voir dans cet état m'a rendue bien plus triste que je ne l'aurais imaginé. Jamais je n'aurais cru pouvoir être davantage affectée par le chagrin d'un autre que par le mien.",
    "Puis, peu à peu, j'ai vu ton sourire revenir. Je t'ai vu profiter, rire, retrouver cet éclat qui a toujours accompagné ton sourire. Tu ne l'as peut-être pas remarqué, mais je scrutais chacun de tes regards, chacune de tes réactions. J'espérais simplement réussir à t'apporter un peu de la douceur et du réconfort que tu m'offres chaque jour.",
    "Je voulais être, pour toi, ne serait-ce qu'une fraction de ce que tu es pour moi : une lumière dans les moments sombres, un refuge quand tout devient trop compliqué. Et chaque fois que je te voyais sourire sincèrement ou rire à mes côtés, mon cœur se remplissait de joie. Te sentir heureux à mes côtés a été la plus belle chose que tu aies pu m'offrir sans même le savoir.",
    "Je ne veux pas que tu aies peur d'exprimer ce que tu ressens au plus profond de toi. Je ne veux pas que tu caches tes peines, tes doutes ou tes blessures par crainte de ma réaction ou de ce que je pourrais penser. Je suis là, et je serai toujours là pour toi, mon cœur. Pour traverser chaque épreuve, chaque obstacle, chaque moment difficile. Je veux que tu puisses te reposer sur moi comme je me repose sur toi. Je veux être ton refuge autant que tu es le mien.",
    "Bientôt, nous allons être séparés pendant quelque temps et, même si cette idée ne m'enchante pas vraiment, j'espère pouvoir continuer à t'apporter tout cela malgré la distance. Je ferai de mon mieux, comme toujours.",
    "Et je compte sur toi pour ne pas m'oublier. (T'as intérêt.)",
    "Mais avant ça, il nous reste encore plein de choses à vivre, plein de souvenirs à créer et de moments à partager. Et j'attends chacun d'eux avec une impatience folle.",
    "Mon amour pour toi est si grand qu'il en devient ineffable, Anas, merci pour tout."
  ],
  signature: "Je t'aime.\n— Ta femme 🩷"
};

/* ── Vitesse d'écriture ── */
const D_MIN  = 13;
const D_MAX  = 24;
const D_COMMA    = 80;
const D_SENTENCE = 280;
const D_PARA     = 440;
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── État ── */
const timers  = [];
let   skipFn  = null;
let   typing  = false;

function wait(ms, fn) {
  const id = setTimeout(fn, REDUCED ? Math.min(ms, 30) : ms);
  timers.push(id);
  return id;
}

function clearAll() {
  timers.forEach(clearTimeout);
  timers.length = 0;
}

/* ============================================================
   Transition intro → enveloppe
   ============================================================ */
function goToEnvelope() {
  const intro    = document.getElementById('intro');
  const card     = document.getElementById('introCard');
  const env      = document.getElementById('enveloppe');

  card.classList.add('exit');

  setTimeout(() => {
    intro.style.display = 'none';
    env.style.display   = 'flex';
    requestAnimationFrame(() => requestAnimationFrame(() => {
      env.style.opacity = '1';
    }));
  }, 500);
}

/* ============================================================
   Ouverture de l'enveloppe
   ============================================================ */
function ouvrirLettre() {
  const seal   = document.getElementById('seal');
  const env    = document.getElementById('env');
  const letter = document.getElementById('letter');
  const hint   = document.getElementById('hint');

  if (seal.classList.contains('breaking') || seal.classList.contains('broken')) return;

  hint.classList.add('hidden');

  /* 1. Sceau se brise */
  seal.classList.add('breaking');
  wait(220, () => {
    seal.classList.add('broken');

    /* 2. Rabat s'ouvre */
    env.classList.add('open');

    wait(520, () => {
      /* 3. Lettre sort */
      env.classList.add('fading');
      letter.classList.add('risen');

      wait(900, () => {
        /* 4. Machine à écrire */
        ecrire();
      });
    });
  });
}

/* ============================================================
   Machine à écrire
   ============================================================ */
function delai(char) {
  if (REDUCED) return 2;
  let d = D_MIN + Math.random() * (D_MAX - D_MIN);
  if (char === ',' || char === ';' || char === ':') d += D_COMMA;
  if ('.!?…'.includes(char))                        d += D_SENTENCE;
  return d;
}

function ecrire() {
  typing = true;
  const container = document.getElementById('lText');
  container.innerHTML = '';

  /* Construire les blocs : greeting + paragraphes + signature */
  const blocs = [
    { tag: 'span', cls: 'l-greeting', text: LETTRE.greeting },
    ...LETTRE.paragraphs.map(p => ({ tag: 'span', cls: 'l-para', text: p })),
    { tag: 'span', cls: 'l-signature', text: LETTRE.signature }
  ];

  const cursor = document.createElement('span');
  cursor.className = 'l-cursor';
  cursor.textContent = '|';

  const inner = document.getElementById('letterInner');
  const skip  = document.getElementById('lSkip');
  let bI = 0, cI = 0, hintShown = false;

  function scroll() { inner.scrollTop = inner.scrollHeight; }

  function finishAll() {
    clearAll();
    for (let i = bI; i < blocs.length; i++) {
      const b = blocs[i];
      if (!b.node) {
        b.node = document.createElement(b.tag);
        b.node.className = b.cls;
        container.appendChild(b.node);
      }
      b.node.textContent = b.text;
    }
    cursor.remove();
    skip.classList.remove('visible');
    typing = false;
    scroll();
  }

  skipFn = finishAll;
  inner.addEventListener('click', () => { if (typing && skipFn) skipFn(); });

  function next() {
    if (bI >= blocs.length) {
      cursor.remove();
      skip.classList.remove('visible');
      typing = false;
      return;
    }

    const b = blocs[bI];

    if (cI === 0) {
      b.node = document.createElement(b.tag);
      b.node.className = b.cls;
      container.appendChild(b.node);
      b.node.appendChild(cursor);

      if (!hintShown && bI >= 1) {
        hintShown = true;
        wait(1600, () => skip.classList.add('visible'));
      }
    }

    if (cI < b.text.length) {
      const ch = b.text[cI];
      b.node.insertBefore(document.createTextNode(ch), cursor);
      cI++;
      scroll();
      wait(delai(ch), next);
    } else {
      bI++;
      cI = 0;
      wait(REDUCED ? 2 : D_PARA, next);
    }
  }

  next();
}