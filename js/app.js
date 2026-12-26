// The second tap of a double tap must not answer the next question or press what appears under the finger.
(function (options) {
  var last = null;
  document.addEventListener('click', function (e) {
    if (!e.isTrusted || !e.detail) return; // keyboard and scripts
    var quick = last && e.timeStamp - last.time < 400 && Math.abs(e.clientX - last.x) < 30 && Math.abs(e.clientY - last.y) < 30;
    if (quick && (e.target !== last.target || e.target.closest(options))) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    last = { time: e.timeStamp, x: e.clientX, y: e.clientY, target: e.target };
  }, true);
})('#q-options button');
// K-POP role quiz. Answers and results stay on this page: they are never put in a link or an event.
(() => {
    'use strict';
    const $ = id => document.getElementById(id);
    const TOTAL = QUIZ_SCORES.length;
    const URL_NEUTRAL = 'https://dopabrain.com/kpop-position/';
    const params = new URLSearchParams(location.search);
    const surface = params.get('surface') || params.get('utm_content') || '';
    const screens = ['intro-screen', 'question-screen', 'result-screen'];
    const sent = new Set();
    let answers = [];
    let current = 0;
    let friends = [];
    let locked = false;
    let entryMode = 'manual';

    // Every event is sent at most once per page load.
    function track(name, extra = {}) {
        if (sent.has(name) || typeof gtag !== 'function') return;
        sent.add(name);
        gtag('event', name, Object.assign({ event_category: 'kpop_position', entry_mode: entryMode, cta_surface: surface || undefined }, extra));
    }
    const role = i => i18n.t(`roles.${i}.name`);
    const touch = () => matchMedia('(pointer: coarse)').matches;

    function show(id) {
        screens.forEach(name => $(name).classList.toggle('active', name === id));
        document.body.classList.toggle('playing', id === 'question-screen');
        window.scrollTo(0, 0);
    }

    // Quiz
    async function start(source) {
        if (!Array.isArray(i18n.t('quiz'))) await i18n.setLanguage(i18n.getCurrentLanguage(), false);
        if (!Array.isArray(i18n.t('quiz'))) return;
        entryMode = source;
        answers = [];
        friends = [];
        if (source === 'auto_start') track('kpop_position_auto_start');
        track('test_start');
        openQuestion(0, true);
    }
    function openQuestion(index, push) {
        current = index;
        locked = false;
        if (push) history.pushState({ step: index }, '');
        show('question-screen');
        renderQuestion();
        $('q-text').focus({ preventScroll: true });
    }
    function renderQuestion() {
        const item = i18n.t('quiz')[current];
        $('progress-text').textContent = `${current + 1} / ${TOTAL}`;
        $('progress-fill').style.width = `${(current + 1) / TOTAL * 100}%`;
        $('q-text').textContent = item.q;
        $('q-options').replaceChildren(...OPTION_ORDER[current].map(option => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'option-btn';
            button.textContent = item.a[option];
            button.classList.toggle('selected', answers[current] === option);
            button.addEventListener('click', () => answer(option, button));
            return button;
        }));
    }
    function answer(option, button) {
        if (locked) return;
        locked = true;
        answers[current] = option;
        document.querySelectorAll('.option-btn').forEach(other => other.classList.toggle('selected', other === button));
        setTimeout(() => {
            if (current + 1 < TOTAL) return openQuestion(current + 1, true);
            history.pushState({ step: 'result' }, '');
            openResult();
            track('test_complete');
        }, 180);
    }

    // Result
    function totals() {
        const sum = ROLE_KEYS.map(() => 0);
        answers.forEach((option, q) => QUIZ_SCORES[q][option].forEach((value, i) => { sum[i] += value; }));
        return sum;
    }
    const pointed = (q, option) => QUIZ_SCORES[q][option].indexOf(3);
    // Order of the seven roles: points, then number of answers, then a hash of the answers, so no role is favored.
    function ranking() {
        const count = ROLE_KEYS.map(() => 0);
        answers.forEach((option, q) => { count[pointed(q, option)] += 1; });
        const hash = role => [...answers, role].reduce((h, n) => {
            const mixed = Math.imul(h ^ (n + 1), 16777619);
            return (mixed ^ (mixed >>> 13)) >>> 0;
        }, 2166136261);
        return totals().map((points, i) => ({ role: i, points, count: count[i], hash: hash(i) }))
            .sort((a, b) => b.points - a.points || b.count - a.count || a.hash - b.hash);
    }
    const best = () => ranking()[0].role;
    // The two leading roles are always read together. The words do not depend on the order, the first line does.
    function verdict() {
        const [first, second] = ranking();
        const gap = first.points - second.points;
        const [a, b] = [first.role, second.role].sort((x, y) => x - y);
        const pair = a * (13 - a) / 2 + b - a - 1;
        return { first, second, pair, tie: gap === 0, clear: gap >= 4 };
    }
    function headline(result) {
        const words = i18n.t('reading');
        return [result.tie ? words.joint : words.lead[result.first.role], words.pair[result.pair]];
    }
    const titleRoles = result => result.tie ? [result.first.role, result.second.role] : [result.first.role];
    // Two answers for the first role and one for the second, taking answers that also touch the other role first.
    function evidence(result) {
        const find = (mine, other, amount) => answers.map((option, q) => ({ q, option }))
            .filter(item => pointed(item.q, item.option) === mine)
            .sort((a, b) => QUIZ_SCORES[b.q][b.option][other] - QUIZ_SCORES[a.q][a.option][other] || a.q - b.q)
            .slice(0, amount);
        const { first, second } = result;
        return [...find(first.role, second.role, 2), ...find(second.role, first.role, 1)];
    }
    // The answer that went furthest from the two leading roles: its role has the fewest points.
    function oddAnswer(result) {
        const order = ranking().map(item => item.role);
        return answers.map((option, q) => ({ q, option, place: order.indexOf(pointed(q, option)) }))
            .filter(item => item.place > 1)
            .sort((a, b) => b.place - a.place || a.q - b.q)[0];
    }
    function openResult() {
        locked = false;
        renderResult();
        show('result-screen');
        track('kpop_position_result_view');
        $('result-title').focus({ preventScroll: true });
    }
    function line(tag, text, className) {
        const node = document.createElement(tag);
        node.textContent = text;
        if (className) node.className = className;
        return node;
    }
    // One answer: which box it fell in, the question, the chosen words and what they may say.
    function answerCard({ q, option }) {
        const item = i18n.t('quiz')[q];
        const card = document.createElement('div');
        card.className = 'answer-card';
        card.append(line('span', role(pointed(q, option)), 'answer-tag'), line('p', item.q, 'answer-q'), line('p', item.a[option], 'answer-a'), line('p', i18n.t('reading').pick[q][option]));
        return card;
    }
    function renderResult() {
        const result = verdict();
        const mine = titleRoles(result);
        const top = result.first.points;
        const words = i18n.t('reading');
        const [opening, core] = headline(result);
        $('hero-picture').innerHTML = KPOP_STAGE.stage(mine.map(i => ROLE_KEYS[i]));
        $('result-subtitle').textContent = result.tie ? words.co : i18n.t('result.subtitle');
        $('result-title').replaceChildren(...mine.map(i => line('span', role(i))));
        $('result-title').classList.toggle('shared', result.tie);
        $('result-opening').textContent = opening;
        $('result-desc').textContent = core;
        $('result-gap').textContent = result.tie ? '' : result.clear ? words.clear : words.close;
        $('result-tally').replaceChildren(...[result.first, result.second].map(item => {
            const chip = line('li', role(item.role));
            chip.append(line('b', `${item.count}/${TOTAL}`));
            return chip;
        }));
        $('evidence-list').replaceChildren(...evidence(result).map(answerCard));
        const odd = oddAnswer(result);
        $('odd-lead').textContent = odd ? words.oddLead : words.oddNone;
        $('odd-card').replaceChildren(...(odd ? [answerCard(odd)] : []));
        const gap = ['zh', 'ja'].includes(i18n.getCurrentLanguage()) ? '' : ' ';
        // Team moments come from the visitor's own answers to these four questions.
        $('memo-good').textContent = [words.goodTeam[answers[1]], words.goodSkill[answers[8]]].join(gap);
        $('memo-clash').textContent = [words.clashHard[answers[4]], words.clashStress[answers[9]]].join(gap);
        $('memo-today').textContent = words.todo[result.pair];
        $('share-feedback').textContent = '';
        $('spectrum-bars').replaceChildren(...ranking().map(({ points: value, role: i }) => {
            const row = document.createElement('div');
            row.className = mine.includes(i) ? 'bar mine' : 'bar';
            const name = document.createElement('span');
            name.textContent = role(i);
            const number = document.createElement('b');
            number.textContent = value;
            const line = document.createElement('i');
            line.style.setProperty('--w', `${value / top * 100}%`);
            row.append(name, number, line);
            return row;
        }));
        renderTeam();
    }

    // Group: the visitor plus up to six friends.
    function renderTeam() {
        const mine = best();
        const all = [mine, ...friends];
        $('team-stage').replaceChildren(...all.map((index, place) => {
            const node = document.createElement(place ? 'button' : 'div');
            node.className = 'member';
            node.innerHTML = KPOP_STAGE.member(ROLE_KEYS[index]);
            const label = document.createElement('span');
            label.textContent = place ? role(index).replace(/\s*[（(].*/, '') : i18n.t('v2.you');
            node.append(label);
            if (place) {
                node.type = 'button';
                node.addEventListener('click', () => { friends.splice(place - 1, 1); renderTeam(); });
            }
            return node;
        }));
        $('team-roles').replaceChildren(...ROLE_KEYS.map((key, index) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = `+ ${role(index)}`;
            button.classList.toggle('on', all.includes(index));
            button.disabled = all.length >= 7;
            button.addEventListener('click', () => {
                friends.push(index);
                track('kpop_position_team');
                renderTeam();
                $('team-roles').children[index].focus({ preventScroll: true });
            });
            return button;
        }));
        const open = ROLE_KEYS.map((key, index) => index).filter(index => !all.includes(index)).map(role);
        $('team-note').textContent = !friends.length ? '' : open.length ? i18n.t('v2.open').replace('{roles}', open.join(', ')) : i18n.t('v2.full');
    }

    // Share and picture
    async function share() {
        const data = { title: i18n.t('intro.title'), text: i18n.t('v2.share'), url: URL_NEUTRAL + '?lang=' + document.documentElement.lang };
        const copy = async () => { if (!await SaveShare.copy(`${data.text} ${data.url}`)) throw new DOMException("", "AbortError"); return 'share.copied'; };
        const native = async () => { await navigator.share(data); return ''; };
        for (const way of touch() ? [native, copy] : [copy, native]) {
            try {
                const message = await way();
                $('share-feedback').textContent = message ? i18n.t(message) : '';
                track('share');
                return;
            } catch (error) {
                if (error && error.name === 'AbortError') return;
            }
        }
        $('share-feedback').textContent = i18n.t('share.copyUnavailable');
    }
    function wrap(ctx, text, width) {
        // Chinese and Japanese break between characters, but not inside a Latin word or before a closing mark.
        const parts = /[\u3040-\u30ff\u4e00-\u9fff]/.test(text) ? text.match(/[「“（]*(?:[A-Za-z0-9]+|.)[、。，！？：；）」”…ーっゃゅょッャュョ]*/gu) : text.split(/(?<= )/);
        const lines = [''];
        parts.forEach(part => {
            const next = lines[lines.length - 1] + part;
            if (ctx.measureText(next.trimEnd()).width > width && lines[lines.length - 1]) lines.push(part);
            else lines[lines.length - 1] = next;
        });
        return lines.map(line => line.trim());
    }
    async function savePicture() {
        const result = verdict();
        const mine = titleRoles(result);
        const canvas = document.createElement('canvas');
        canvas.width = 1080;
        canvas.height = 1350;
        const x = canvas.getContext('2d');
        x.fillStyle = '#FF9EC4';
        x.fillRect(0, 0, 1080, 1350);
        x.fillStyle = 'rgba(17,17,17,.13)';
        for (let i = 0; i < 1080; i += 30) for (let j = 0; j < 1350; j += 30) { x.beginPath(); x.arc(i + 8, j + 8, 4, 0, 7); x.fill(); }
        x.fillStyle = '#111';
        x.fillRect(76, 76, 960, 1230);
        x.fillStyle = '#fff';
        x.fillRect(54, 54, 960, 1230);
        const image = new Image();
        image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(KPOP_STAGE.stage((friends.length ? [mine[0], ...friends] : mine).map(i => ROLE_KEYS[i])))}`;
        await image.decode();
        x.drawImage(image, 54, 54, 960, 552);
        x.lineWidth = 8;
        x.strokeStyle = '#111';
        x.strokeRect(54, 54, 960, 1230);
        x.strokeRect(54, 54, 960, 552);
        x.fillStyle = '#111';
        x.font = '700 36px system-ui, sans-serif';
        x.fillText(result.tie ? i18n.t('reading.co') : i18n.t('intro.title'), 104, 666, 860);
        let size = result.tie ? 76 : 100;
        const names = mine.map(role);
        do { x.font = `900 ${size}px system-ui, sans-serif`; size -= 6; } while (names.some(name => x.measureText(name).width > 860) && size > 40);
        let y = 682;
        names.forEach(name => { y += size + 16; x.fillText(name, 104, y, 860); });
        // The core sentence, as large as fits above the address.
        const text = headline(result);
        const top = y + 70;
        let lines;
        let font = 46;
        do {
            font -= 2;
            x.font = `500 ${font}px system-ui, sans-serif`;
            lines = text.flatMap(part => wrap(x, part, 860));
        } while (top + (lines.length - 1) * font * 1.36 > 1176 && font > 24);
        lines.forEach((part, i) => x.fillText(part, 104, top + i * font * 1.36, 860));
        x.font = '800 36px system-ui, sans-serif';
        x.fillText('dopabrain.com/kpop-position', 104, 1236);
        const url = canvas.toDataURL('image/png');
        track('save_image');
        if (!touch()) {
            const link = document.createElement('a');
            link.href = url;
            link.download = 'kpop-position.png';
            link.click();
            return;
        }
        $('card-image').src = url;
        $('card-image').alt = names.join(', ');
        $('card-dialog').showModal();
    }

    // Links
    const BOOKSHOPS = { en: 'www.amazon.com', ja: 'www.amazon.co.jp', es: 'www.amazon.es', fr: 'www.amazon.fr', de: 'www.amazon.de', pt: 'www.amazon.com.br' };
    function syncLinks() {
        const lang = i18n.getCurrentLanguage();
        document.querySelectorAll('.curated-resource-item').forEach(link => {
            link.href = lang === 'ko' ? `https://search.kyobobook.co.kr/search?keyword=${encodeURIComponent(link.dataset.koQuery)}` : `https://${BOOKSHOPS[lang] || 'www.amazon.com'}/dp/${link.dataset.asin}?tag=dopabrain-20`;
        });
    }
    document.querySelectorAll('[data-related]').forEach(link => link.addEventListener('click', () => track('content_cta_click', { cta_surface: 'kpop_position_related', target_url: link.href })));
    document.querySelectorAll('.curated-resource-item').forEach(link => link.addEventListener('click', () => track('curated_resource_click', { resource_id: link.dataset.resourceId })));

    // Theme and language
    function themeButton() {
        const light = document.documentElement.dataset.theme !== 'dark';
        const button = $('theme-toggle');
        button.textContent = light ? '🌙' : '☀️';
        button.dataset.i18nAriaLabel = light ? 'app.switchToDark' : 'app.switchToLight';
        button.setAttribute('aria-label', i18n.t(button.dataset.i18nAriaLabel));
    }
    $('theme-toggle').addEventListener('click', () => {
        const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
        document.documentElement.dataset.theme = next;
        try { localStorage.setItem('theme', next); } catch (_) {}
        themeButton();
    });
    const menu = $('lang-menu');
    const langToggle = $('lang-toggle');
    function openMenu(open) {
        menu.classList.toggle('hidden', !open);
        langToggle.setAttribute('aria-expanded', String(open));
    }
    langToggle.addEventListener('click', () => {
        const open = menu.classList.contains('hidden');
        openMenu(open);
        if (open) document.querySelector('.lang-option.active')?.focus();
    });
    document.addEventListener('click', event => { if (!event.target.closest('.language-selector')) openMenu(false); });
    menu.addEventListener('keydown', event => { if (event.key === 'Escape') { openMenu(false); langToggle.focus(); } });
    document.querySelectorAll('.lang-option').forEach(option => option.addEventListener('click', async () => {
        await i18n.setLanguage(option.dataset.lang);
        openMenu(false);
        langToggle.focus();
    }));
    window.addEventListener('dopabrain:languagechange', () => {
        themeButton();
        syncLinks();
        if ($('question-screen').classList.contains('active')) renderQuestion();
        if ($('result-screen').classList.contains('active')) renderResult();
    });

    $('btn-start').addEventListener('click', () => start('manual'));
    $('btn-back').addEventListener('click', () => { if (!locked) history.back(); });
    $('btn-retry').addEventListener('click', () => { track('test_retry'); start('retry'); });
    $('btn-share').addEventListener('click', share);
    $('btn-save-image').addEventListener('click', () => savePicture().catch(error => console.warn('card', error)));
    $('card-close').addEventListener('click', () => $('card-dialog').close());
    // Each question is one history entry, so the phone's back button goes to the previous question.
    window.addEventListener('popstate', event => {
        const step = event.state && event.state.step;
        const answered = Array.from({ length: TOTAL }, (_, i) => answers[i]).findIndex(value => value === undefined);
        if (step === 'result' && answered === -1) return openResult();
        if (typeof step === 'number' && (answered === -1 || step <= answered)) return openQuestion(step, false);
        show('intro-screen');
    });

    $('intro-lineup').innerHTML = ROLE_KEYS.map(key => KPOP_STAGE.member(key)).join('');
    i18n.initialize().catch(error => console.warn('i18n init failed:', error)).finally(() => {
        const loader = $('app-loader');
        if (loader) {
            loader.classList.add('hidden');
            setTimeout(() => loader.remove(), 300);
        }
        if (['1', 'true', 'yes'].includes((params.get('start') || '').toLowerCase())) start('auto_start');
    });
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
