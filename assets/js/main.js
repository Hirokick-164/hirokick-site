/* ==========================================================
   ヒロキック公式サイト　動き

   文や数字は、ぜんぶ index.html に書いてあります。
   このファイルはそれを読んで動かすだけなので、
   文や数字を直すときに、ここを触る必要はありません。
   ========================================================== */

document.documentElement.classList.add('js');

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;


/* ---------- 1. 書体 ----------
   日本語の書体はとても重いので、ページで使っている文字だけを集めて、
   その分だけ Google Fonts から受け取る（約570KB → 約60KB）。
   文を書き換えると、集める文字も自動で変わる。 */
{
  const letters = [...new Set(document.body.textContent)].filter((c) => c > ' ').sort().join('');
  const font = document.createElement('link');
  font.rel = 'stylesheet';
  font.href = 'https://fonts.googleapis.com/css2?family=DotGothic16&family=Zen+Maru+Gothic:wght@500;700&display=swap&text='
    + encodeURIComponent(letters);
  document.head.append(font);
}


/* ---------- 2. いちばん上のキャラ ----------
   押すと、もう一回打つ。炎は緑とオレンジで入れ替わる。 */
const stage = document.querySelector('.stage');

if (stage) {
  const label = stage.querySelector('.yd');

  stage.querySelector('button').addEventListener('click', () => {
    stage.classList.toggle('is-orange');
    label.style.animation = 'none';
    label.offsetWidth; // 動きを最初に戻すための、おまじない
    label.style.animation = '';
  });
}


/* ---------- 3. 1日（持ちものが変わる） ----------
   index.html の <li> の数だけ、ボタンを自動で作る。
   スマホで画面に入ると、朝から夜まで1回だけパラパラ漫画のように進む。 */
const day = document.querySelector('.day');

if (day) {
  const scenes = [...day.querySelectorAll('li')];
  const last = scenes.length - 1;
  const tabs = document.createElement('div');
  let timer;

  tabs.className = 'tabs';
  tabs.setAttribute('role', 'group');
  tabs.setAttribute('aria-label', '持ちものを変える');

  const buttons = scenes.map((scene, n) => {
    const button = document.createElement('button');
    const icon = new Image(44, 44);
    icon.src = `assets/img/icon-${scene.dataset.icon}.png`;
    icon.alt = '';
    button.type = 'button';
    button.append(icon, scene.querySelector('h3').textContent);
    button.addEventListener('click', () => { stop(); show(n); });
    return button;
  });

  const show = (n) => scenes.forEach((scene, i) => {
    scene.classList.toggle('is-on', i === n);
    buttons[i].setAttribute('aria-pressed', i === n);
  });

  const stop = () => {
    clearInterval(timer);
    day.classList.remove('is-playing');
    watch.disconnect();
  };

  const play = () => {
    let n = 0;
    watch.disconnect();
    day.classList.add('is-playing'); // 進んでいる間は文を隠して、絵に集中してもらう
    show(n);
    timer = setInterval(() => {
      show(++n);
      if (n === last) stop();
    }, 700);
  };

  const watch = new IntersectionObserver(([tab]) => { if (tab.isIntersecting) play(); }, { threshold: 1 });

  tabs.append(...buttons);
  day.prepend(tabs);
  show(last);
  if (!calm) watch.observe(tabs);
}


/* ---------- 4. 記録の目盛り ----------
   index.html の数字を読んで、10ydごとの目盛りと「あと◯yd」を作る。 */
const gauge = document.querySelector('.gauge');

if (gauge) {
  const read = (id) => document.getElementById(id).textContent.match(/\d+/g).map(Number);
  const [low, high = low] = read('usual');
  const [best] = read('best');
  const [goal] = read('goal');

  document.getElementById('left').textContent = Math.max(0, goal - best);

  for (let yd = 10; yd <= goal; yd += 10) {
    const cell = document.createElement('i');
    cell.className = yd <= low ? 'usual' : yd <= high ? 'between' : yd <= best ? 'best' : 'goal';
    gauge.append(cell);
  }
}
