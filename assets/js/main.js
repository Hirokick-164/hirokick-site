/* ==========================================================
   ヒロキックの秘密基地　動き

   文・数字・URLは、ぜんぶ index.html に書いてあります。
   このファイルはそれを読んで動かすだけなので、
   中身を直すときに、ここを触る必要はありません。
   ========================================================== */

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

document.documentElement.classList.add('js');


/* ---------- 1. 書体 ----------
   日本語の書体はとても重いので、ページで使っている文字だけを集めて、
   その分だけ Google Fonts から受け取る（約570KB → 約100KB）。
   文を書き換えると、集める文字も自動で変わる。 */
{
  const words = document.body.textContent + $$('[data-now]').map((el) => el.dataset.now).join('') + '0123456789';
  const letters = [...new Set(words)].filter((c) => c > ' ').sort().join('');
  const font = document.createElement('link');
  font.rel = 'stylesheet';
  font.href = 'https://fonts.googleapis.com/css2?family=DotGothic16&family=Zen+Maru+Gothic:wght@500;700&display=swap&text='
    + encodeURIComponent(letters);
  document.head.append(font);
}


/* ---------- 2. 金の数字 ----------
   <b class="num">350</b> の数字を、ドット絵の数字に並べ替える。 */
const drawNumber = (el, value) => {
  const digits = [...String(value)].map((n) => {
    const digit = document.createElement('i');
    digit.style.setProperty('--n', n);
    return digit;
  });
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', value);
  el.replaceChildren(...digits);
};


/* ---------- 3. いちばん上のキャラ ----------
   押すと1球打つ。結果は index.html のいちばん下の表から、順番に出す。 */
const stage = $('.stage');

if (stage) {
  const number = stage.querySelector('.num');
  const message = stage.querySelector('.shot');
  const goal = number.textContent;
  const shots = $$('#shots li');
  let count = 0;
  let timers = [];

  const later = (work, ms) => timers.push(setTimeout(work, ms));

  // いつもの姿に戻す
  const reset = () => {
    timers.forEach(clearTimeout);
    timers = [];
    stage.className = 'stage';
    stage.querySelector('.pose')?.remove();
    message.innerHTML = '';
    drawNumber(number, goal);
  };

  const hit = () => {
    const shot = shots[count++ % shots.length];
    const { yd, kind } = shot.dataset;

    reset();
    stage.offsetWidth; // 動きを最初に戻すための、おまじない
    stage.classList.add('is-hit');
    if (kind) stage.classList.add(`is-${kind}`);

    // 数字がパラパラ回ってから、飛距離で止まる
    for (let step = 1; step < 6; step++) later(() => drawNumber(number, Math.round(yd * step / 6)), step * 80);
    later(() => {
      drawNumber(number, yd);
      message.innerHTML = shot.innerHTML;
    }, 480);
    later(reset, 4200);
  };

  drawNumber(number, goal);
  stage.querySelector('button').addEventListener('click', hit);

  // いちばん下の「検証する」：上に戻って、1球打つ
  $('.check').addEventListener('click', (event) => {
    event.preventDefault();
    scrollTo({ top: 0 });
    new IntersectionObserver(([entry], watch) => {
      if (!entry.isIntersecting) return;
      watch.disconnect();
      hit();
    }, { threshold: 0.9 }).observe(stage);
  });

  // 右上の「たぶん、◯◯中」：日本の時刻に合う場面を、24時間の裏側（index.html の data-hours）から選ぶ
  const now = $('.now');
  const scenes = $$('.day li');
  const japan = new Date(Date.now() + 9 * 60 * 60 * 1000);
  const hour = String(japan.getUTCHours());
  const weekend = [0, 6].includes(japan.getUTCDay());
  let scene = scenes.find((li) => li.dataset.hours.split(' ').includes(hour));

  if (weekend && scene && 'weekday' in scene.dataset) scene = $('.day [data-holiday]');

  if (scene) {
    const borrow = () => scene.querySelector('.pose').cloneNode(true); // その場面の絵を、写し取る
    const swinging = scene.dataset.icon === 'swing';

    const icon = new Image(44, 44);
    icon.src = `assets/img/icon-${scene.dataset.icon}.png`;
    icon.alt = '';
    now.append(icon, `たぶん、${scene.dataset.now}`);
    now.hidden = false;

    // 押すと、キャラが4秒だけその姿になる（練習中のときは、1球打つ）
    now.addEventListener('click', () => {
      if (swinging) return hit();
      reset();
      const pose = borrow();
      pose.querySelectorAll('img').forEach((img) => { img.loading = 'eager'; });
      stage.append(pose);
      stage.classList.add('is-pose');
      later(() => {
        reset();
        stage.classList.add('is-start');
      }, 4200);
    });

    // 2つ目の黄色いボタンにも、いまの姿で乗る（練習中のときは、打ったボールのまま）
    if (!swinging) $('.next .ball').replaceWith(borrow());

    // 24時間の裏側を開いたら、いまの場面から見せる
    $('#ura').addEventListener('toggle', () => {
      const list = scene.parentElement;
      list.scrollLeft = scene.offsetLeft - list.firstElementChild.offsetLeft;
    });
  }
}


/* ---------- 4. テレビ ----------
   はじめは、サムネイル画像だけを出しておく。
   押されたときに初めて YouTube を読みこむので、ページが重くならない。 */
const screen = $('.screen');

if (screen) {
  const url = new URL(screen.href);
  const id = url.searchParams.get('v') || url.pathname.split('/').pop();
  const thumb = new Image(1280, 720);

  // 大きいサムネイルが無い動画では、代わりに小さい灰色の画像が届く。そのときは標準サイズに替える
  const useSmall = () => {
    thumb.onload = thumb.onerror = null;
    thumb.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  };
  thumb.onload = () => { if (thumb.naturalWidth < 200) useSmall(); };
  thumb.onerror = useSmall;
  thumb.alt = '';
  thumb.loading = 'lazy';
  thumb.src = `https://i.ytimg.com/vi_webp/${id}/maxresdefault.webp`;
  screen.append(thumb);

  // テレビの中で再生できないときは、ふつうのリンクとして YouTube へ行く
  // （自分のパソコンでファイルを直接開いたときも、ここに当てはまる）
  let plain = location.protocol === 'file:';
  let limit;
  const leave = () => {
    clearTimeout(limit);
    plain = true;
    screen.classList.remove('is-loading');
    location.href = url;
  };

  screen.addEventListener('click', (event) => {
    if (plain) return;
    event.preventDefault();
    if (screen.classList.contains('is-loading')) return;
    screen.classList.add('is-loading'); // 読みこみ中は、テレビが砂嵐になる
    limit = setTimeout(leave, 8000); // 8秒待っても始まらないとき

    // YouTube公式の部品で再生する（ただの埋め込みだと、iPhoneで2回押すことになるため）
    window.onYouTubeIframeAPIReady = () => new YT.Player(screen, {
      host: 'https://www.youtube-nocookie.com',
      videoId: id,
      playerVars: { autoplay: 1, playsinline: 1, rel: 0 },
      events: {
        onReady: ({ target }) => {
          clearTimeout(limit);
          target.getIframe().classList.remove('is-loading');
          target.playVideo();
        },
      },
    });
    const api = document.createElement('script');
    api.src = 'https://www.youtube.com/iframe_api';
    api.onerror = leave;
    document.head.append(api);
  });
}


/* ---------- 5. つよさの目盛り ----------
   index.html の数字を読んで、10ydごとの目盛りと「あと◯yd」を作る。 */
const gauge = $('.gauge');

if (gauge) {
  const read = (id) => Number($(id).textContent.match(/\d+/)[0]);
  const usual = read('#usual');
  const best = read('#best');
  const goal = read('#goal');

  drawNumber($('#left'), Math.max(0, goal - best));

  for (let yd = 10; yd <= goal; yd += 10) {
    const cell = document.createElement('i');
    cell.className = yd <= usual ? 'usual' : yd <= best ? 'best' : 'rest';
    cell.style.setProperty('--n', yd / 10);
    gauge.append(cell);
  }
  gauge.style.setProperty('--best', Math.floor(best / 10));
  gauge.style.setProperty('--goal', Math.floor(goal / 10));
}


/* ---------- 6. 画面に入ったら動かす ----------
   テレビは電源が入り、目盛りは左から光って、ボールが進む。 */
if (!calm) {
  const watch = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.replace('is-off', 'is-on');
    watch.unobserve(entry.target);
  }), { threshold: 0.2 });

  $$('.tv, .gauge').forEach((el) => {
    el.classList.add('is-off');
    watch.observe(el);
  });
}
