// Seven cut-out group members in the pop-art style of the start picture. No text inside.
window.KPOP_STAGE = (() => {
    'use strict';
    const O = 'stroke="#111" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
    const legs = '<path d="M44 122l-6 46h20l5-28 5 28h20l-6-46z" fill="#111"/><path d="M38 166h20v10H28zM68 166h20l10 10H68z" fill="#fff"/>';
    const jump = '<path d="M44 122l-30 22 8 16 34-18 10 26h20l-6-46z" fill="#111"/><path d="M14 142l8 18-10 4-8-16zM66 166h20l10 10H66z" fill="#fff"/>';
    const head = skin => `<path d="M28 54c0-24 14-36 35-36s36 12 36 36c0 20-15 31-36 31S28 74 28 54z" fill="${skin}"/>`;
    const eyes = '<circle cx="50" cy="56" r="4.5" fill="#111"/><circle cx="76" cy="56" r="4.5" fill="#111"/>';
    const smile = '<path d="M52 69c7 6 15 6 22 0" fill="none" stroke="#111" stroke-width="4" stroke-linecap="round"/>';
    const torso = c => `<path d="M42 84h42l6 42H36z" fill="${c}"/>`;
    const down = c => `<path d="M44 88L22 108l9 12 16-10z" fill="${c}"/>`;
    const up = c => `<path d="M82 90l20-32 14 8-22 42z" fill="${c}"/>`;
    const upLeft = c => `<path d="M44 90L24 58l-14 8 22 42z" fill="${c}"/>`;
    const hand = (x, y, c) => `<circle cx="${x}" cy="${y}" r="9" fill="${c}"/>`;
    const mic = (x, y) => `<path d="M${x} ${y}l15 20" stroke="#111" stroke-width="9"/><circle cx="${x - 2}" cy="${y - 3}" r="10" fill="#fff"/>`;
    const star = (x, y, r, c) => `<path d="M${x} ${y - r}Q${x + r * .2} ${y - r * .2} ${x + r} ${y}Q${x + r * .2} ${y + r * .2} ${x} ${y + r}Q${x - r * .2} ${y + r * .2} ${x - r} ${y}Q${x - r * .2} ${y - r * .2} ${x} ${y - r}z" fill="${c}" stroke="#111" stroke-width="3" stroke-linejoin="round"/>`;
    const members = {
        vocal: `<g ${O}>${legs}${torso('#FF4A1C')}${down('#FF4A1C')}${head('#8FD3FF')}<path d="M26 54C16 16 42 4 64 8c28-4 46 18 36 46-8-13-20-18-33-16 3 3 3 6 1 8-12-10-32-6-42 8z" fill="#FF7DB0"/>${mic(88, 77)}<path d="M82 90l14-10 10 12-14 16z" fill="#FF4A1C"/></g><path d="M45 57q5-5 10 0M71 57q5-5 10 0" fill="none" stroke="#111" stroke-width="4" stroke-linecap="round"/><ellipse cx="64" cy="71" rx="8" ry="7" fill="#111"/><path d="M112 34V14l12-4v18" fill="none" stroke="#111" stroke-width="4"/><circle cx="108" cy="35" r="5" fill="#111"/><circle cx="120" cy="29" r="5" fill="#111"/>`,
        leader: `<path d="M106 62V6" stroke="#111" stroke-width="6" stroke-linecap="round"/><g ${O}><path d="M106 8h-6l-26 4v0h32v18z" fill="none" stroke="none"/><path d="M106 8l24 8-24 12z" fill="#FF4A1C"/>${legs}${torso('#FFD21F')}${down('#FFD21F')}${up('#FFD21F')}${hand(106, 58, '#FFC9A3')}${head('#FFC9A3')}<path d="M26 50C24 20 42 10 64 10s40 12 36 40c-10-4-14-12-16-18-14 8-38 8-50 4-2 6-4 10-8 14z" fill="#1F5BFF"/></g>${eyes}${smile}<path d="M63 86v38" stroke="#111" stroke-width="4"/><path d="M50 100h8" stroke="#111" stroke-width="4"/>`,
        rapper: `<g ${O}>${legs}${torso('#22A35A')}${down('#22A35A')}${head('#FFD21F')}<path d="M26 46C26 18 44 8 64 8s38 12 38 38z" fill="#111"/><path d="M94 40h28q2 10-8 10H92z" fill="#FF4A1C"/><rect x="18" y="42" width="16" height="26" rx="7" fill="#1F5BFF"/><path d="M82 90l24-8 4 14-20 14z" fill="#22A35A"/>${hand(110, 86, '#FFD21F')}</g><path d="M42 50h20v12H44zM68 50h22l-3 12H68z" fill="#111"/><path d="M60 54h10" stroke="#111" stroke-width="4"/><path d="M54 73h18" stroke="#111" stroke-width="4" stroke-linecap="round"/><path d="M52 86q11 22 22 0" fill="none" stroke="#111" stroke-width="6"/><path d="M52 86q11 22 22 0" fill="none" stroke="#FFD21F" stroke-width="3"/>`,
        dancer: `<g ${O}>${jump}${torso('#7A3FE0')}${upLeft('#7A3FE0')}${up('#7A3FE0')}${hand(14, 58, '#F4A57A')}${hand(110, 58, '#F4A57A')}<circle cx="64" cy="8" r="12" fill="#111"/>${head('#F4A57A')}<path d="M26 52C22 24 42 12 64 12s42 14 36 40c-10-8-18-14-20-20-10 8-36 6-54 20z" fill="#111"/><path d="M34 34q30-10 60 0" fill="none" stroke="#FF4A1C" stroke-width="7"/></g>${eyes}<path d="M52 67c7 10 17 10 24 0z" fill="#fff" stroke="#111" stroke-width="4" stroke-linejoin="round"/><path d="M4 100l-8 6M122 100l8 6M126 84h8" stroke="#111" stroke-width="4" stroke-linecap="round"/>`,
        visual: `<g ${O}><path d="M24 50C16 6 48 2 64 6c30-4 44 24 38 56-2 14 2 24 6 32-14 4-24-2-28-10H44c-6 8-16 12-26 8 6-10 8-24 6-42z" fill="#FFD21F"/>${legs}${torso('#fff')}${down('#fff')}${head('#FFE0CC')}<path d="M28 52c2-20 16-30 40-32 16 0 28 12 32 30-14 0-26-8-32-18-6 10-22 18-40 20z" fill="#FFD21F"/><path d="M82 90l22-2 2 14-16 8z" fill="#fff"/></g><path d="M44 57h12" stroke="#111" stroke-width="4" stroke-linecap="round"/><circle cx="76" cy="56" r="5" fill="#111"/><path d="M80 50l6-3" stroke="#111" stroke-width="3" stroke-linecap="round"/>${smile}<path d="M56 86l8 14 8-14" fill="none" stroke="#111" stroke-width="4"/>${star(116, 26, 16, '#FF7DB0')}${star(10, 76, 11, '#8FD3FF')}`,
        maknae: `<g ${O}><circle cx="32" cy="18" r="14" fill="#FF4A1C"/><circle cx="96" cy="18" r="14" fill="#FF4A1C"/>${legs}${torso('#8FD3FF')}${down('#fff')}${up('#fff')}${hand(108, 58, '#FFC9A3')}${head('#FFC9A3')}<path d="M26 52C24 22 44 12 64 12s40 12 36 40c-8-4-12-10-14-16-12 6-34 6-44 0-4 6-8 12-16 16z" fill="#FF4A1C"/><path d="M50 84v18h28V84" fill="none"/><circle cx="112" cy="36" r="14" fill="#FFD21F"/><path d="M124 34l9 4-9 4z" fill="#FF4A1C" stroke-width="3"/></g>${eyes}<circle cx="42" cy="67" r="6" fill="#FF7DB0"/><circle cx="85" cy="67" r="6" fill="#FF7DB0"/><path d="M56 68q8 8 16 0" fill="none" stroke="#111" stroke-width="4" stroke-linecap="round"/><circle cx="115" cy="32" r="2.6" fill="#111"/>`,
        allrounder: `<g ${O}>${legs}${torso('#1F5BFF')}${upLeft('#1F5BFF')}${hand(14, 58, '#C98A5B')}${head('#C98A5B')}<path d="M64 10C38 8 20 24 26 54c8-10 16-16 38-20z" fill="#fff"/><path d="M64 10c28-2 44 16 36 44-6-10-16-16-36-20z" fill="#111"/>${mic(88, 77)}<path d="M82 90l14-10 10 12-14 16z" fill="#1F5BFF"/></g>${eyes}<path d="M52 67c7 9 16 9 23 0z" fill="#fff" stroke="#111" stroke-width="4" stroke-linejoin="round"/>${star(63, 105, 13, '#FFD21F')}${star(14, 32, 14, '#FF4A1C')}`
    };
    const member = role => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 -8 146 188" width="146" height="188">${members[role]}</svg>`;
    // The stage: a halftone wall, two spotlights and everyone in the group side by side.
    const stage = roles => {
        const n = roles.length, scale = Math.min(1.02, 392 / (n * 116));
        const step = 400 / (n + (n > 1 ? .15 : 0)), rows = roles.map((role, i) => {
            const x = 200 + (i - (n - 1) / 2) * Math.min(step, 124 * scale) - 63 * scale;
            return `<g transform="translate(${x.toFixed(1)} ${(206 - 176 * scale).toFixed(1)}) scale(${scale.toFixed(3)})">${members[role]}</g>`;
        }).join('');
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 230" width="400" height="230"><defs><pattern id="dots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="2.2" fill="#111" opacity=".22"/></pattern></defs><rect width="400" height="230" fill="#8FD3FF"/><rect width="400" height="196" fill="url(#dots)"/><path d="M30 -4h54l74 206H-8z" fill="#FFD21F" stroke="#111" stroke-width="5"/><path d="M370 -4h-54l-74 206h166z" fill="#fff" stroke="#111" stroke-width="5"/><path d="M-6 196h412v40H-6z" fill="#FF4A1C" stroke="#111" stroke-width="5"/>${rows}</svg>`;
    };
    return { member, stage };
})();
