import { loadPrefs, savePrefs } from './storage.js';

// ── Constants ─────────────────────────────────────────────────────────────────
export const THEMES = [
    { name: 'Red / Green',   off: { mid:'#c84645', deep:'#b74042', light:'#df4646' }, on: { mid:'#68cd44', deep:'#4db72d', light:'#75e644' } },
    { name: 'Blue / Orange', off: { mid:'#3b82f6', deep:'#2563eb', light:'#60a5fa' }, on: { mid:'#f97316', deep:'#ea580c', light:'#fb923c' } },
    { name: 'Purple / Cyan', off: { mid:'#8b5cf6', deep:'#7c3aed', light:'#a78bfa' }, on: { mid:'#06b6d4', deep:'#0891b2', light:'#22d3ee' } },
    { name: 'Pink / Yellow', off: { mid:'#ec4899', deep:'#db2777', light:'#f472b6' }, on: { mid:'#eab308', deep:'#ca8a04', light:'#facc15' } },
];

const COUNTS = [1, 2, 3, 4];

// ── DOM ───────────────────────────────────────────────────────────────────────
const root        = document.documentElement;
const switchesEl  = document.getElementById('switchesContainer');

// ── State ─────────────────────────────────────────────────────────────────────
const prefs = loadPrefs();
const state = {
    theme:  THEMES[Number(prefs.theme) || 0],
    count:  Number(prefs.count)  || 1,
    scale:  Number(prefs.scale)  || 1,
    dark:   prefs.dark !== false,
};

// ── Switches builder ──────────────────────────────────────────────────────────
function buildSwitches(n) {
    const cols = n === 1 ? 1 : n === 3 ? 3 : 2;
    root.style.setProperty('--switch-cols', cols);

    let html = '';
    for (let i = 0; i < n; i++) {
        html += `
        <div class="switch-card">
            <div class="switch">
                <input type="checkbox" class="switch__checkbox" id="sw${i}" aria-label="Toggle switch ${i + 1}">
                <div class="switch__left switch__common"></div>
                <div class="switch__right switch__common"></div>
                <div class="switch__status" aria-hidden="true">
                    <span class="switch__status--off">Off</span>
                    <span class="switch__status--on">On</span>
                </div>
            </div>
        </div>`;
    }
    switchesEl.innerHTML = html;

    document.querySelectorAll('.count-btn').forEach(btn =>
        btn.classList.toggle('count-btn--active', Number(btn.dataset.count) === n));
}

// ── Apply functions ───────────────────────────────────────────────────────────
export function applyTheme(theme) {
    state.theme = theme;
    root.style.setProperty('--off-mid',   theme.off.mid);
    root.style.setProperty('--off-deep',  theme.off.deep);
    root.style.setProperty('--off-light', theme.off.light);
    root.style.setProperty('--on-mid',    theme.on.mid);
    root.style.setProperty('--on-deep',   theme.on.deep);
    root.style.setProperty('--on-light',  theme.on.light);
    savePrefs({ theme: THEMES.indexOf(theme) });
    document.querySelectorAll('.theme-swatch').forEach(btn =>
        btn.classList.toggle('theme-swatch--active', btn.dataset.theme === theme.name));
}

export function applyCount(n) {
    state.count = n;
    savePrefs({ count: n });
    buildSwitches(n);
}

export function applyScale(s) {
    state.scale = s;
    root.style.setProperty('--switch-scale', s);
    savePrefs({ scale: s });
}

export function applyDark(dark) {
    state.dark = dark;
    document.body.classList.toggle('dark',  dark);
    document.body.classList.toggle('light', !dark);
    savePrefs({ dark });
    const btn = document.getElementById('modeBtn');
    if (btn) btn.textContent = dark ? 'Light' : 'Dark';
}

export function toggleAll() {
    document.querySelectorAll('.switch__checkbox').forEach(cb => {
        cb.checked = !cb.checked;
    });
}

// ── Keyboard ──────────────────────────────────────────────────────────────────
function bindKeyboard() {
    document.addEventListener('keydown', e => {
        if (e.target.matches('input[type=range], input[type=text], textarea')) return;
        switch (e.key) {
            case ' ':
                e.preventDefault();
                toggleAll();
                break;
            case '1': case '2': case '3': case '4':
                applyTheme(THEMES[Number(e.key) - 1]);
                break;
            case 't': case 'T':
                applyDark(!state.dark);
                break;
            case 'r': case 'R':
                document.querySelectorAll('.switch__checkbox').forEach(cb => { cb.checked = false; });
                break;
            case '?':
                toggleHelp();
                break;
            case 'Escape':
                closeHelp();
                break;
        }
    });
}

// ── Help modal ────────────────────────────────────────────────────────────────
function buildHelpModal() {
    const modal = document.createElement('div');
    modal.id = 'helpModal';
    modal.className = 'help-modal hidden';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-label', 'Keyboard shortcuts');
    modal.innerHTML = `
        <div class="help-modal__box">
            <button class="help-modal__close" id="helpClose" aria-label="Close">&#x2715;</button>
            <h2>Keyboard Shortcuts</h2>
            <table>
                <tr><td><kbd>Space</kbd></td><td>Toggle all switches</td></tr>
                <tr><td><kbd>1</kbd>&#x2013;<kbd>4</kbd></td><td>Color theme</td></tr>
                <tr><td><kbd>T</kbd></td><td>Dark / Light mode</td></tr>
                <tr><td><kbd>R</kbd></td><td>Reset all to Off</td></tr>
                <tr><td><kbd>?</kbd></td><td>Toggle this help</td></tr>
                <tr><td><kbd>Esc</kbd></td><td>Close help</td></tr>
            </table>
        </div>
    `;
    document.body.appendChild(modal);
    modal.addEventListener('click', e => { if (e.target === modal) closeHelp(); });
    document.getElementById('helpClose').addEventListener('click', closeHelp);
}

function toggleHelp() { document.getElementById('helpModal')?.classList.toggle('hidden'); }
function closeHelp()   { document.getElementById('helpModal')?.classList.add('hidden');  }

// ── Controls builder ──────────────────────────────────────────────────────────
function buildControls() {
    const nav = document.getElementById('controls');
    if (!nav) return;

    const row = document.createElement('div');
    row.className = 'controls__row';

    // Brand
    const brand = document.createElement('div');
    brand.className = 'controls__brand';
    brand.innerHTML = `
        <a href="https://github.com/menarzullayev" target="_blank" rel="noopener noreferrer">menarzullayev</a>
        <strong>3D Switch Toggle</strong>
    `;

    // Count buttons
    const countGroup = document.createElement('div');
    countGroup.className = 'ctrl-group';
    countGroup.setAttribute('aria-label', 'Switch count');
    COUNTS.forEach(n => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn count-btn';
        btn.dataset.count = n;
        btn.textContent = n;
        btn.setAttribute('aria-label', `${n} switch${n > 1 ? 'es' : ''}`);
        btn.addEventListener('click', () => applyCount(n));
        countGroup.appendChild(btn);
    });

    // Theme swatches
    const themeGroup = document.createElement('div');
    themeGroup.className = 'ctrl-group';
    themeGroup.setAttribute('aria-label', 'Color theme');
    THEMES.forEach(theme => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'theme-swatch';
        btn.dataset.theme = theme.name;
        btn.setAttribute('aria-label', theme.name);
        btn.title = theme.name;
        btn.style.setProperty('--swatch-off', theme.off.mid);
        btn.style.setProperty('--swatch-on',  theme.on.mid);
        btn.addEventListener('click', () => applyTheme(theme));
        themeGroup.appendChild(btn);
    });

    // Right group: scale slider + mode toggle + help
    const rightGroup = document.createElement('div');
    rightGroup.className = 'ctrl-group ctrl-group--right';

    const sliderWrap = document.createElement('label');
    sliderWrap.className = 'slider-wrap';
    const sliderLabel = document.createElement('span');
    sliderLabel.textContent = 'Size';
    const slider = document.createElement('input');
    slider.type  = 'range';
    slider.min   = '0.5';
    slider.max   = '1.4';
    slider.step  = '0.1';
    slider.value = state.scale;
    slider.className = 'size-slider';
    slider.setAttribute('aria-label', 'Switch size');
    slider.addEventListener('input', () => applyScale(Number(slider.value)));
    sliderWrap.appendChild(sliderLabel);
    sliderWrap.appendChild(slider);

    const modeBtn = document.createElement('button');
    modeBtn.id = 'modeBtn';
    modeBtn.type = 'button';
    modeBtn.className = 'btn';
    modeBtn.textContent = state.dark ? 'Light' : 'Dark';
    modeBtn.title = 'Toggle dark/light mode (T)';
    modeBtn.addEventListener('click', () => applyDark(!state.dark));

    const helpBtn = document.createElement('button');
    helpBtn.type = 'button';
    helpBtn.className = 'btn btn--icon';
    helpBtn.title = 'Keyboard shortcuts (?)';
    helpBtn.setAttribute('aria-label', 'Keyboard shortcuts');
    helpBtn.textContent = '?';
    helpBtn.addEventListener('click', toggleHelp);

    rightGroup.appendChild(sliderWrap);
    rightGroup.appendChild(modeBtn);
    rightGroup.appendChild(helpBtn);

    row.appendChild(brand);
    row.appendChild(countGroup);
    row.appendChild(themeGroup);
    row.appendChild(rightGroup);
    nav.appendChild(row);
}

// ── Init ──────────────────────────────────────────────────────────────────────
function init() {
    applyDark(state.dark);
    buildSwitches(state.count);
    buildControls();
    buildHelpModal();
    applyTheme(state.theme);
    applyScale(state.scale);
    bindKeyboard();
}

init();
