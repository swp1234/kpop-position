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
    let orders = newOrders();

    function newOrders() {
        return QUIZ_SCORES.map(() => [0, 1, 2, 3].map(i => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map(pair => pair[1]));
    }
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
        orders = newOrders();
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
        $('q-options').replaceChildren(...orders[current].map(option => {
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
    // The highest total wins. A hash of the answers picks among exact ties, so the first label has no advantage.
    function best() {
        const sum = totals();
        const top = Math.max(...sum);
        const tied = sum.map((value, i) => value === top ? i : -1).filter(i => i >= 0);
        const signature = answers.map((option, q) => QUIZ_SCORES[q][option].join(',')).join('|');
        let hash = 2166136261;
        for (let i = 0; i < signature.length; i++) hash = Math.imul(hash ^ signature.charCodeAt(i), 16777619) >>> 0;
        return tied[hash % tied.length];
    }
    function openResult() {
        locked = false;
        renderResult();
        show('result-screen');
        track('kpop_position_result_view');
        $('result-title').focus({ preventScroll: true });
    }
    function renderResult() {
        const mine = best();
        const sum = totals();
        const top = Math.max(...sum);
        $('hero-picture').innerHTML = KPOP_STAGE.stage([ROLE_KEYS[mine]]);
        $('result-title').textContent = role(mine);
        $('result-desc').textContent = i18n.t(`roles.${mine}.text`);
        $('share-feedback').textContent = '';
        $('spectrum-bars').replaceChildren(...sum.map((value, i) => [value, i]).sort((a, b) => (b[0] - a[0]) || (b[1] === mine) - (a[1] === mine)).map(([value, i]) => {
            const row = document.createElement('div');
            row.className = i === mine ? 'bar mine' : 'bar';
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
        const data = { title: i18n.t('intro.title'), text: i18n.t('v2.share'), url: URL_NEUTRAL };
        const copy = async () => { await navigator.clipboard.writeText(`${data.text} ${data.url}`); return 'share.copied'; };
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
        const parts = /[\u3040-\u30ff\u4e00-\u9fff]/.test(text) ? [...text] : text.split(/(?<= )/);
        const lines = [''];
        parts.forEach(part => {
            const next = lines[lines.length - 1] + part;
            if (ctx.measureText(next.trimEnd()).width > width && lines[lines.length - 1]) lines.push(part);
            else lines[lines.length - 1] = next;
        });
        return lines.map(line => line.trim());
    }
    async function savePicture() {
        const mine = best();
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
        image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(KPOP_STAGE.stage([mine, ...friends].map(i => ROLE_KEYS[i])))}`;
        await image.decode();
        x.drawImage(image, 54, 54, 960, 552);
        x.lineWidth = 8;
        x.strokeStyle = '#111';
        x.strokeRect(54, 54, 960, 1230);
        x.strokeRect(54, 54, 960, 552);
        x.fillStyle = '#111';
        x.font = '700 36px system-ui, sans-serif';
        x.fillText(i18n.t('intro.title'), 104, 690, 860);
        let size = 100;
        do { x.font = `900 ${size}px system-ui, sans-serif`; size -= 6; } while (x.measureText(role(mine)).width > 860 && size > 48);
        x.fillText(role(mine), 104, 806, 860);
        x.font = '500 42px system-ui, sans-serif';
        let y = 890;
        wrap(x, i18n.t(`roles.${mine}.text`), 860).slice(0, 5).forEach(line => { x.fillText(line, 104, y); y += 60; });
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
        $('card-image').alt = role(mine);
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
