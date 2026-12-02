/*
 * Takeback — undo for character cards, lorebooks and other editor fields in SillyTavern.
 * History lives in memory only (cleared on page reload). Nothing is written to chats.
 */

const MODULE = 'takeback';
const VERSION = '0.1.3';
const BASE_URL = new URL('.', import.meta.url).href;

const IDLE_COMMIT_MS = 2000;
const WI_COMMIT_MS = 2500;
const MAX_RECORDS = 300;
const STEP_CHOICES = [5, 10, 20, 30];
const SOURCES = ['card', 'lore', 'persona', 'note', 'preset'];

/* ------------------------------------------------------------------ */
/* Text                                                                */
/* ------------------------------------------------------------------ */

const TEXT = {
    en: {
        title: 'Takeback',
        open: 'Open Takeback',
        settings: 'Settings',
        quickSettings: 'Quick settings',
        close: 'Close',
        back: 'Back',
        all: 'All',
        tab_card: 'Cards',
        tab_lore: 'Lorebooks',
        tab_other: 'Persona & more',
        src_card: 'Card',
        src_lore: 'Lorebook',
        src_persona: 'Persona',
        src_note: 'Note',
        src_preset: 'Preset',
        steps: 'History: {n}',
        deletedEntry: '🗑 Entry deleted',
        footer: '💡 Tap an item to compare before undoing. History is cleared when the page reloads.',
        empty: 'Nothing yet. Edits to cards, lorebooks and other fields will show up here.',
        emptyFilter: 'Nothing in this group yet.',
        justNow: 'just now',
        minAgo: '{n} min ago',
        hourAgo: '{n} h ago',
        which: 'When?',
        stepN: '{n} back',
        now: 'Now',
        nowHint: 'Red parts will go away',
        target: 'Undo to',
        targetHint: 'Green parts come back',
        deletedNow: '(This entry is deleted)',
        emptyText: '(empty)',
        notOpen: 'Open this editor to undo it here: {where}',
        where_card: 'the character card of {name}',
        where_persona: 'the persona {name}',
        where_note: 'Author\'s Note',
        where_preset: 'the prompt editor for {name}',
        bookMissing: 'The lorebook "{name}" no longer exists.',
        entryMissing: 'This entry no longer exists in the lorebook.',
        showAll: 'Show all',
        showChanges: 'Changes only',
        hiddenLines: '⋯ {n} lines hidden',
        sameText: 'This version is the same as now.',
        keepNote: 'After undoing, the current text stays in the list, so you can come back to it.',
        cancel: 'Cancel',
        undo: 'Undo',
        restoreEntry: 'Restore entry',
        undone: 'Undone.',
        undoneDelayed: 'Undone. SillyTavern saves it about a second later, so wait a moment before switching characters or closing the page.',
        delayedHint: '⏳ SillyTavern saves this about a second after undoing. Don\'t switch characters right away.',
        waiting: 'Saving…',
        notSaved: 'the server did not keep the change. Nothing was undone; your history is kept.',
        notReached: 'could not reach the server. Nothing was undone; your history is kept.',
        unknownSave: 'the connection dropped, so it is not clear whether the lorebook was saved. Reload the page before editing this lorebook; your history is kept.',
        presetHint: 'Prompts change in the edit form only. Press Save in the prompt editor to keep it.',
        undonePreset: 'Undone in the edit form. Press Save in the prompt editor to keep it.',
        restored: 'Entry restored.',
        stoppedTitle: 'Not undone',
        stoppedBody: 'This item changed after the preview opened, or another character or lorebook is open now. Open it again from the list.',
        failed: 'Takeback could not undo this: {msg}',
        field_content: 'Content',
        field_comment: 'Title/Memo',
        field_key: 'Keywords',
        field_keysecondary: 'Secondary keywords',
        field_description: 'Description',
        field_personality: 'Personality',
        field_scenario: 'Scenario',
        field_first_mes: 'First message',
        field_mes_example: 'Examples of dialogue',
        field_creator_notes: 'Creator\'s notes',
        field_system_prompt: 'Main prompt',
        field_post_history: 'Post-history instructions',
        field_depth_prompt: 'Character\'s note',
        field_tags: 'Tags',
        field_creator: 'Creator',
        field_version: 'Version',
        field_persona: 'Description',
        field_note_chara: 'Character Author\'s Note',
        field_note_default: 'Default Author\'s Note',
        field_prompt: 'Prompt',
        defaultNoteOwner: 'Default',
        entryUid: 'Entry {n}',
        set_language: 'Language',
        lang_auto: 'Auto (SillyTavern)',
        set_steps: 'Steps to keep per field',
        set_steps_desc: 'The oldest step is dropped when this is full.',
        set_float: 'Floating button',
        set_float_desc: 'When off, open Takeback from the wand menu.',
        set_float_reset: 'Reset button position',
        set_float_pos: 'Phone and PC remember the button position separately.',
        set_sources: 'What to track',
        set_memory: '💡 History lives only in this tab and is cleared on reload. On iPhone, Safari may reload a tab in the background.',
        set_full: 'All settings are in the Extensions panel.',
        version: 'Version {v}',
        limits: 'Not tracked: chat messages, the chat\'s own Author\'s Note, and keywords typed in the tag-style key box are tracked only after they are saved.',
    },
    ko: {
        title: 'Takeback',
        open: 'Takeback 열기',
        settings: '설정',
        quickSettings: '빠른 설정',
        close: '닫기',
        back: '뒤로',
        all: '전체',
        tab_card: '카드',
        tab_lore: '로어북',
        tab_other: '페르소나·기타',
        src_card: '카드',
        src_lore: '로어북',
        src_persona: '페르소나',
        src_note: '노트',
        src_preset: '프리셋',
        steps: '기록 {n}단계',
        deletedEntry: '🗑 항목 삭제됨',
        footer: '💡 항목을 누르면 비교 화면이 떠요. 새로고침하면 기록이 사라져요.',
        empty: '아직 기록이 없어요. 캐릭터 카드나 로어북 등을 고치면 여기에 모여요.',
        emptyFilter: '이 묶음에는 아직 기록이 없어요.',
        justNow: '방금',
        minAgo: '{n}분 전',
        hourAgo: '{n}시간 전',
        which: '어느 때로?',
        stepN: '{n}번 전',
        now: '지금',
        nowHint: '빨간 부분이 사라져요',
        target: '되돌릴 내용',
        targetHint: '초록 부분이 돌아와요',
        deletedNow: '(지금은 삭제된 항목이에요)',
        emptyText: '(비어 있음)',
        notOpen: '여기서 되돌리려면 먼저 열어 주세요: {where}',
        where_card: '{name}의 캐릭터 카드',
        where_persona: '페르소나 {name}',
        where_note: '작가 노트',
        where_preset: '{name} 프롬프트 편집 창',
        bookMissing: '로어북 "{name}"이(가) 더 이상 없어요.',
        entryMissing: '로어북에 이 항목이 더 이상 없어요.',
        showAll: '전체 보기',
        showChanges: '바뀐 곳만',
        hiddenLines: '⋯ {n}줄 생략',
        sameText: '이 기록은 지금 내용과 같아요.',
        keepNote: '되돌린 다음에도 지금 내용이 목록에 남아서, 다시 돌아올 수 있어요.',
        cancel: '취소',
        undo: '되돌리기',
        restoreEntry: '항목 복구',
        undone: '되돌렸어요.',
        undoneDelayed: '되돌렸어요. 실리태번이 약 1초 뒤에 저장하니, 잠깐 기다렸다가 다른 캐릭터로 넘어가거나 창을 닫아 주세요.',
        delayedHint: '⏳ 되돌린 뒤 약 1초 뒤에 저장돼요. 바로 다른 캐릭터로 넘어가지 마세요.',
        waiting: '저장 중…',
        notSaved: '서버에 저장되지 않았어요. 되돌리지 않았고 기록은 그대로 남아 있어요.',
        notReached: '서버에 연결하지 못했어요. 되돌리지 않았고 기록은 그대로 남아 있어요.',
        unknownSave: '연결이 끊겨서 로어북이 저장됐는지 알 수 없어요. 이 로어북을 고치기 전에 페이지를 새로고침해 주세요. 기록은 그대로 남아 있어요.',
        presetHint: '프롬프트는 편집 창에서만 바뀌어요. 프롬프트 편집 창에서 저장을 눌러야 적용돼요.',
        undonePreset: '편집 창에서 되돌렸어요. 프롬프트 편집 창에서 저장을 눌러 주세요.',
        restored: '항목을 복구했어요.',
        stoppedTitle: '되돌리지 않았어요',
        stoppedBody: '미리보기를 연 뒤에 이 항목이 또 바뀌었거나, 다른 캐릭터·로어북이 열려 있어요. 목록에서 다시 열어 주세요.',
        failed: 'Takeback이 되돌리지 못했어요: {msg}',
        field_content: '내용',
        field_comment: '제목/메모',
        field_key: '키워드',
        field_keysecondary: '보조 키워드',
        field_description: '설명',
        field_personality: '성격',
        field_scenario: '시나리오',
        field_first_mes: '첫 인사',
        field_mes_example: '대화 예시',
        field_creator_notes: '제작자 노트',
        field_system_prompt: '메인 프롬프트',
        field_post_history: '기록 후 지시',
        field_depth_prompt: '캐릭터 노트',
        field_tags: '태그',
        field_creator: '제작자',
        field_version: '버전',
        field_persona: '설명',
        field_note_chara: '캐릭터 작가 노트',
        field_note_default: '기본 작가 노트',
        field_prompt: '프롬프트',
        defaultNoteOwner: '기본',
        entryUid: '항목 {n}',
        set_language: '언어',
        lang_auto: '자동 (실리태번 따라가기)',
        set_steps: '칸마다 기억할 횟수',
        set_steps_desc: '넘으면 가장 오래된 것부터 지워요.',
        set_float: '떠 있는 버튼',
        set_float_desc: '끄면 마법봉 메뉴에서만 열어요.',
        set_float_reset: '버튼 위치 처음으로',
        set_float_pos: '폰과 PC는 버튼 위치를 따로 기억해요.',
        set_sources: '기록할 곳',
        set_memory: '💡 기록은 이 탭에만 있고 새로고침하면 사라져요. 아이폰은 사파리가 탭을 저절로 새로고침할 때도 있어요.',
        set_full: '전체 설정은 확장 설정에서 볼 수 있어요.',
        version: '버전 {v}',
        limits: '기록하지 않는 것: 채팅 메시지, 채팅방별 작가 노트. 태그 모양 키워드 칸은 저장된 뒤에 기록돼요.',
    },
};

function lang() {
    const s = settings();
    if (s.lang === 'en' || s.lang === 'ko') return s.lang;
    try {
        const loc = String(ST.getCurrentLocale?.() || localStorage.getItem('language') || '');
        return loc.toLowerCase().startsWith('ko') ? 'ko' : 'en';
    } catch {
        return 'en';
    }
}

function t(key, vars) {
    const table = TEXT[lang()] || TEXT.en;
    let s = table[key] ?? TEXT.en[key] ?? key;
    if (vars) {
        // Single pass so values are never re-translated or re-substituted.
        s = s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
    }
    return s;
}

function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' }[c]));
}

/* ------------------------------------------------------------------ */
/* SillyTavern access                                                  */
/* ------------------------------------------------------------------ */

const ST = {
    getCurrentLocale: null,
    personas: null,   // module: user_avatar (live binding)
    worldNames: null, // module: world_names (live binding)
};

function ctx() {
    try {
        return window.SillyTavern?.getContext?.() ?? null;
    } catch {
        return null;
    }
}

async function loadStModules() {
    const tryImport = async (path) => {
        try {
            return await import(path);
        } catch (err) {
            console.warn(`[${MODULE}] could not load ${path}`, err);
            return null;
        }
    };
    const i18n = await tryImport('../../../i18n.js');
    ST.getCurrentLocale = i18n?.getCurrentLocale ?? null;
    ST.personas = await tryImport('../../../personas.js');
    ST.worldNames = await tryImport('../../../world-info.js');
}

/* ------------------------------------------------------------------ */
/* Settings                                                            */
/* ------------------------------------------------------------------ */

function defaultSettings() {
    return {
        v: 1,
        lang: 'auto',
        maxSteps: 10,
        floatBtn: true,
        spots: { v: 1, narrow: null, wide: null },
        sources: Object.fromEntries(SOURCES.map(s => [s, true])),
    };
}

let fallbackSettings = null;
function settings() {
    const c = ctx();
    const store = c?.extensionSettings;
    if (!store) {
        fallbackSettings ??= defaultSettings();
        return fallbackSettings;
    }
    if (!store[MODULE] || typeof store[MODULE] !== 'object') {
        store[MODULE] = defaultSettings();
    }
    const s = store[MODULE];
    const d = defaultSettings();
    for (const k of Object.keys(d)) {
        if (s[k] === undefined) s[k] = d[k];
    }
    if (!s.sources || typeof s.sources !== 'object') s.sources = d.sources;
    for (const src of SOURCES) if (typeof s.sources[src] !== 'boolean') s.sources[src] = true;
    if (!s.spots || typeof s.spots !== 'object') s.spots = d.spots;
    if (!STEP_CHOICES.includes(Number(s.maxSteps))) s.maxSteps = 10;
    return s;
}

function saveSettings() {
    try {
        ctx()?.saveSettingsDebounced?.();
    } catch (err) {
        console.warn(`[${MODULE}] settings save failed`, err);
    }
}

/* ------------------------------------------------------------------ */
/* History store                                                       */
/* ------------------------------------------------------------------ */

/** @type {Map<string, any>} */
const records = new Map();

function touchRecord(rec) {
    records.delete(rec.id);
    records.set(rec.id, rec); // newest last
    while (records.size > MAX_RECORDS) {
        records.delete(records.keys().next().value);
    }
}

function addStep(meta, value) {
    let rec = records.get(meta.id);
    if (!rec) {
        rec = { ...meta, steps: [] };
    } else {
        Object.assign(rec, meta, { steps: rec.steps });
    }
    rec.steps.unshift({ value, time: Date.now() });
    const max = Number(settings().maxSteps) || 10;
    if (rec.steps.length > max) rec.steps.length = max;
    rec.time = Date.now();
    touchRecord(rec);
    onHistoryChanged();
}

function trimAllSteps() {
    const max = Number(settings().maxSteps) || 10;
    for (const rec of records.values()) {
        if (rec.steps.length > max) rec.steps.length = max;
    }
}

/* ------------------------------------------------------------------ */
/* Field adapters (DOM-tracked editors)                                */
/* ------------------------------------------------------------------ */

const CARD_FIELDS = {
    description_textarea: 'field_description',
    personality_textarea: 'field_personality',
    scenario_pole: 'field_scenario',
    firstmessage_textarea: 'field_first_mes',
    mes_example_textarea: 'field_mes_example',
    creator_notes_textarea: 'field_creator_notes',
    system_prompt_textarea: 'field_system_prompt',
    post_history_instructions_textarea: 'field_post_history',
    depth_prompt_prompt: 'field_depth_prompt',
    tags_textarea: 'field_tags',
    creator_textarea: 'field_creator',
    character_version_textarea: 'field_version',
};

function currentCharacter() {
    const c = ctx();
    if (!c || c.characterId === undefined || c.characterId === null) return null;
    const ch = c.characters?.[c.characterId];
    return ch?.avatar ? ch : null;
}

/** While switching characters the selected id changes before the edit form is refilled. */
function formOwnedBy(ch) {
    const pole = document.getElementById('avatar_url_pole');
    return !!pole && pole.value === ch.avatar;
}

function currentPresetName() {
    const sel = document.getElementById('settings_preset_openai');
    return sel && sel.selectedIndex >= 0 ? (sel.options[sel.selectedIndex]?.textContent || '').trim() : '';
}

function isVisible(el) {
    return !!el && el.isConnected && !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
}

const ADAPTERS = [
    {
        key: 'card',
        source: 'card',
        selector: Object.keys(CARD_FIELDS).map(id => `#${id}`).join(','),
        identify(el) {
            if (document.getElementById('form_create')?.getAttribute('actiontype') !== 'editcharacter') return null;
            const ch = currentCharacter();
            if (!ch || !formOwnedBy(ch)) return null;
            return {
                id: `card|${ch.avatar}|${el.id}`,
                ownerKey: ch.avatar,
                ownerName: ch.name,
                fieldKey: el.id,
                fieldLabel: CARD_FIELDS[el.id],
            };
        },
        find(rec) {
            if (document.getElementById('form_create')?.getAttribute('actiontype') !== 'editcharacter') return null;
            const ch = currentCharacter();
            if (!ch || ch.avatar !== rec.ownerKey || !formOwnedBy(ch)) return null;
            return document.getElementById(rec.fieldKey);
        },
        where: rec => t('where_card', { name: rec.ownerName }),
    },
    {
        key: 'persona',
        source: 'persona',
        selector: '#persona_description',
        identify() {
            const avatar = ST.personas?.user_avatar;
            if (!avatar) return null;
            const name = ctx()?.powerUserSettings?.personas?.[avatar] || avatar;
            return { id: `persona|${avatar}`, ownerKey: avatar, ownerName: name, fieldKey: 'persona_description', fieldLabel: 'field_persona' };
        },
        find(rec) {
            if (ST.personas?.user_avatar !== rec.ownerKey) return null;
            return document.getElementById('persona_description');
        },
        where: rec => t('where_persona', { name: rec.ownerName }),
    },
    {
        key: 'noteChara',
        source: 'note',
        selector: '#extension_floating_chara',
        identify(el) {
            if (el.disabled) return null;
            const ch = currentCharacter();
            if (!ch) return null;
            return { id: `note|chara|${ch.avatar}`, ownerKey: ch.avatar, ownerName: ch.name, fieldKey: 'extension_floating_chara', fieldLabel: 'field_note_chara' };
        },
        find(rec) {
            const ch = currentCharacter();
            const el = document.getElementById('extension_floating_chara');
            if (!ch || ch.avatar !== rec.ownerKey || !el || el.disabled) return null;
            return el;
        },
        where: () => t('where_note'),
    },
    {
        key: 'noteDefault',
        source: 'note',
        selector: '#extension_floating_default',
        identify() {
            return { id: 'note|default', ownerKey: 'default', ownerName: t('defaultNoteOwner'), fieldKey: 'extension_floating_default', fieldLabel: 'field_note_default' };
        },
        find() {
            return document.getElementById('extension_floating_default');
        },
        where: () => t('where_note'),
    },
    {
        key: 'preset',
        source: 'preset',
        selector: '#completion_prompt_manager_popup_entry_form_prompt',
        identify() {
            const pid = document.getElementById('completion_prompt_manager_popup_entry_form_save')?.dataset?.pmPrompt;
            if (!pid) return null;
            const name = document.getElementById('completion_prompt_manager_popup_entry_form_name')?.value || pid;
            const preset = currentPresetName();
            return { id: `preset|${preset}|${pid}`, ownerKey: pid, presetName: preset, ownerName: name, fieldKey: 'prompt', fieldLabel: 'field_prompt' };
        },
        find(rec) {
            const el = document.getElementById('completion_prompt_manager_popup_entry_form_prompt');
            const pid = document.getElementById('completion_prompt_manager_popup_entry_form_save')?.dataset?.pmPrompt;
            if (!el || pid !== rec.ownerKey || currentPresetName() !== rec.presetName || !isVisible(el)) return null;
            return el;
        },
        where: rec => t('where_preset', { name: `${rec.presetName} · ${rec.ownerName}` }),
    },
];

const ALL_FIELD_SELECTOR = ADAPTERS.map(a => a.selector).join(',');

function adapterFor(el) {
    if (!(el instanceof HTMLElement)) return null;
    return ADAPTERS.find(a => el.matches(a.selector)) || null;
}

function sourceEnabled(src) {
    return settings().sources?.[src] !== false;
}

/** id -> value seen before the current edit burst */
const baselines = new Map();
/** id -> { meta, before, after, timer } */
const pendings = new Map();
let restoring = false;

function identifyField(el) {
    const adapter = adapterFor(el);
    if (!adapter || !sourceEnabled(adapter.source)) return null;
    let ident = null;
    try {
        ident = adapter.identify(el);
    } catch (err) {
        console.warn(`[${MODULE}] identify failed`, err);
    }
    if (!ident) return null;
    return { adapter, meta: { ...ident, kind: 'field', adapterKey: adapter.key, source: adapter.source } };
}

function onFieldFocus(el) {
    const found = identifyField(el);
    if (!found) return;
    if (!pendings.has(found.meta.id)) baselines.set(found.meta.id, el.value);
}

function onFieldInput(el, extra) {
    if (restoring) return;
    const found = identifyField(el);
    if (!found) return;
    const id = found.meta.id;
    // SillyTavern fills some fields with trigger('input', { noSave: true }) while rendering.
    if (extra && typeof extra === 'object' && (extra.noSave || extra.skipCount || extra.skipReset)) {
        if (!pendings.has(id)) baselines.set(id, el.value);
        return;
    }
    let p = pendings.get(id);
    if (!p) {
        if (!baselines.has(id)) {
            // We never saw the value before this change; start from here.
            baselines.set(id, el.value);
            return;
        }
        p = { meta: found.meta, before: baselines.get(id), after: el.value, timer: null };
        pendings.set(id, p);
    }
    p.after = el.value;
    p.meta = found.meta;
    clearTimeout(p.timer);
    p.timer = setTimeout(() => commitPending(id), IDLE_COMMIT_MS);
}

function commitPending(id) {
    const p = pendings.get(id);
    if (!p) return;
    clearTimeout(p.timer);
    pendings.delete(id);
    baselines.set(id, p.after);
    if (p.before !== p.after) addStep(p.meta, p.before);
}

function commitAllPending() {
    for (const id of [...pendings.keys()]) commitPending(id);
}

function onFieldBlur(el) {
    const found = identifyField(el);
    if (found) commitPending(found.meta.id);
}

/* ------------------------------------------------------------------ */
/* Lorebook tracking (compares saved data)                             */
/* ------------------------------------------------------------------ */

const WI_FIELDS = ['content', 'comment', 'key', 'keysecondary'];
const WI_QUIET_MS = 1400;
const WI_QUIET_MAX_MS = 8000;
/** A lorebook write that gets no answer in this time is treated as "result unknown". */
const WI_WRITE_MAX_MS = 15000;
/** Time limit for reading the lorebook back after a write whose answer was lost. */
const WI_CHECK_MAX_MS = 5000;
/** book name -> { [uid]: entry clone } */
const wiSnapshots = new Map();
/** id -> { meta, before, after, timer }  (before/after are raw values: string or array) */
const wiPendings = new Map();
/** Books whose next WORLDINFO_UPDATED comes from Takeback's own save. */
const wiOwnSaves = new Map();
/** Last time anything in the lorebook editor was touched (SillyTavern saves it ~1 s later, shared timer). */
let wiLastActivity = 0;

function cloneEntry(e) {
    try {
        return structuredClone(e);
    } catch {
        return JSON.parse(JSON.stringify(e));
    }
}

/** Raw value kept in history: keyword lists stay arrays (regex keys may contain commas). */
function wiRaw(entry, field) {
    const v = entry?.[field];
    if (Array.isArray(v)) return v.map(x => String(x));
    if (field === 'key' || field === 'keysecondary') return [];
    return v == null ? '' : String(v);
}

function rawText(v) {
    if (Array.isArray(v)) return v.join(', ');
    return v == null ? '' : String(v);
}

function rawKey(v) {
    return JSON.stringify(v ?? '');
}

function cloneRaw(v) {
    return Array.isArray(v) ? [...v] : v;
}

function entryLabel(entry, uid) {
    const c = String(entry?.comment || '').trim();
    if (c) return c;
    const k = Array.isArray(entry?.key) ? entry.key.join(', ') : '';
    if (k) return k;
    return t('entryUid', { n: uid });
}

function snapshotBook(name, data) {
    if (!name || !data?.entries) return;
    const snap = {};
    for (const [uid, entry] of Object.entries(data.entries)) snap[uid] = cloneEntry(entry);
    wiSnapshots.set(name, snap);
}

async function ensureBookSnapshot(name) {
    if (!name || wiSnapshots.has(name)) return;
    try {
        const data = await ctx()?.loadWorldInfo?.(name);
        if (data && !wiSnapshots.has(name)) snapshotBook(name, data);
    } catch (err) {
        console.warn(`[${MODULE}] lorebook snapshot failed`, err);
    }
}

function selectedBookName() {
    const sel = document.getElementById('world_editor_select');
    if (!sel || sel.selectedIndex < 0) return null;
    const opt = sel.options[sel.selectedIndex];
    if (!opt || opt.value === '') return null;
    const idx = Number(opt.value);
    const names = ST.worldNames?.world_names;
    if (Array.isArray(names) && Number.isInteger(idx) && names[idx]) return names[idx];
    return opt.textContent?.trim() || null;
}

/** Drop edit history of one entry (its uid can be reused by a new entry). */
function forgetEntry(name, uid) {
    const prefix = `wi|${name}|${uid}|`;
    for (const id of [...wiPendings.keys()]) {
        if (!id.startsWith(prefix)) continue;
        clearTimeout(wiPendings.get(id).timer);
        wiPendings.delete(id);
    }
    let removed = false;
    for (const id of [...records.keys()]) {
        if (id.startsWith(prefix)) { records.delete(id); removed = true; }
    }
    if (removed) onHistoryChanged();
}

function onWorldInfoUpdated(name, data) {
    if (!name || !data?.entries) return;
    const snap = wiSnapshots.get(name);
    const own = wiOwnSaves.get(name) || 0;
    if (!snap || own > 0 || !sourceEnabled('lore')) {
        snapshotBook(name, data);
        return;
    }
    const entries = data.entries;
    for (const uid of Object.keys(snap)) {
        const old = snap[uid];
        const cur = entries[uid];
        if (!cur) {
            forgetEntry(name, uid);
            addStep({
                id: `wiDel|${name}|${uid}|${Date.now()}`,
                kind: 'wiDel',
                source: 'lore',
                ownerKey: name,
                ownerName: name,
                uid: Number(uid),
                entryName: entryLabel(old, uid),
            }, cloneEntry(old));
            delete snap[uid];
            continue;
        }
        for (const field of WI_FIELDS) {
            const before = wiRaw(old, field);
            const after = wiRaw(cur, field);
            if (rawKey(before) === rawKey(after)) continue;
            const id = `wi|${name}|${uid}|${field}`;
            const meta = {
                id, kind: 'wi', source: 'lore', ownerKey: name, ownerName: name,
                uid: Number(uid), fieldKey: field, fieldLabel: `field_${field}`, entryName: entryLabel(cur, uid),
            };
            let p = wiPendings.get(id);
            if (!p) {
                p = { meta, before, after, timer: null };
                wiPendings.set(id, p);
            }
            p.after = after;
            p.meta = meta;
            clearTimeout(p.timer);
            p.timer = setTimeout(() => commitWiPending(id), WI_COMMIT_MS);
        }
        // Keep the whole entry current (enabled, order, probability...) for delete-restore.
        snap[uid] = cloneEntry(cur);
    }
    for (const uid of Object.keys(entries)) {
        if (!snap[uid]) snap[uid] = cloneEntry(entries[uid]);
    }
}

/**
 * Delete button pressed: keep the newest copy aside (not in the edit snapshot, so a cancelled
 * delete does not hide the last edit), then watch the cache until SillyTavern confirms or the
 * confirm popup closes.
 */
async function onWiDeleteClick(btn) {
    try {
        const name = selectedBookName();
        const uid = btn.closest('.world_entry')?.getAttribute('uid');
        if (!name || uid == null) return;
        const data = await ctx()?.loadWorldInfo?.(name);
        const entry = data?.entries?.[uid];
        if (!entry) return;
        const copy = cloneEntry(entry);
        const started = Date.now();
        let sawPopup = false;
        while (Date.now() - started < 120000) {
            await sleep(150);
            const cur = await ctx()?.loadWorldInfo?.(name);
            if (cur?.entries && !cur.entries[uid]) {
                confirmEntryDeleted(name, uid, copy);
                return;
            }
            const popupOpen = !!document.querySelector('dialog.popup[open]');
            if (popupOpen) sawPopup = true;
            else if (sawPopup || Date.now() - started > 3000) return; // cancelled
        }
    } catch (err) {
        console.warn(`[${MODULE}] delete watch failed`, err);
    }
}

/** A delete is confirmed: clear the entry's history now (its uid may be reused before the save lands). */
function confirmEntryDeleted(name, uid, copy) {
    const snap = wiSnapshots.get(name);
    if (snap && !snap[uid]) return; // already handled by a save event
    forgetEntry(name, uid);
    if (snap) delete snap[uid];
    if (!sourceEnabled('lore')) return;
    addStep({
        id: `wiDel|${name}|${uid}|${Date.now()}`,
        kind: 'wiDel',
        source: 'lore',
        ownerKey: name,
        ownerName: name,
        uid: Number(uid),
        entryName: entryLabel(copy, uid),
    }, copy);
}

function commitWiPending(id) {
    const p = wiPendings.get(id);
    if (!p) return;
    clearTimeout(p.timer);
    wiPendings.delete(id);
    if (rawKey(p.before) !== rawKey(p.after)) addStep(p.meta, cloneRaw(p.before));
}

function commitAllWiPending() {
    for (const id of [...wiPendings.keys()]) commitWiPending(id);
}

function freeUid(entries) {
    for (let uid = 0; uid < 1_000_000; uid++) {
        if (!(uid in entries)) return uid;
    }
    return null;
}

function bookExists(name) {
    const names = ST.worldNames?.world_names;
    return Array.isArray(names) ? names.includes(name) : true;
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

/** fetch() that gives up after `ms` (a request that never answers would otherwise hold the lock). */
async function fetchWithin(url, opts, ms) {
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), Math.max(1, ms));
    try {
        return await fetch(url, { ...opts, signal: ac.signal });
    } finally {
        clearTimeout(timer);
    }
}

async function fetchBookFromServer(name, ms = WI_CHECK_MAX_MS) {
    const res = await fetchWithin('/api/worldinfo/get', {
        method: 'POST',
        headers: ctx().getRequestHeaders(),
        body: JSON.stringify({ name }),
        cache: 'no-cache',
    }, ms);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
}

function canon(v) {
    if (Array.isArray(v)) return `[${v.map(canon).join(',')}]`;
    if (v && typeof v === 'object') return `{${Object.keys(v).sort().map(k => `${JSON.stringify(k)}:${canon(v[k])}`).join(',')}}`;
    return JSON.stringify(v ?? null);
}

/**
 * Waits until nothing is waiting to be saved for this book: the editor is idle and
 * SillyTavern's in-memory copy equals the file on the server (any pending save, from the
 * editor, a slash command or another extension, shows up as a difference).
 * Returns the server copy to build the undo on, or null.
 */
async function settledBook(name) {
    const start = Date.now();
    while (Date.now() - start < WI_QUIET_MAX_MS) {
        if (Date.now() - wiLastActivity >= WI_QUIET_MS) {
            const left = Math.max(1000, WI_QUIET_MAX_MS - (Date.now() - start));
            const [cache, server] = await Promise.all([ctx()?.loadWorldInfo?.(name), fetchBookFromServer(name, left)]);
            if (cache?.entries && server?.entries && canon(cache.entries) === canon(server.entries)) return server;
        }
        await sleep(250);
    }
    return null;
}

/** Blocks the lorebook editor while Takeback writes, so no edit is sent in between. */
function lockWiEditor(on) {
    document.getElementById('WorldInfo')?.classList.toggle('tb-wi-locked', on);
}

/* ------------------------------------------------------------------ */
/* Current value / restore                                             */
/* ------------------------------------------------------------------ */

/** Returns { ok, text, raw, el?, data?, msg? } describing what is there now. */
async function readCurrent(rec) {
    if (rec.kind === 'field') {
        const adapter = ADAPTERS.find(a => a.key === rec.adapterKey);
        const el = adapter?.find(rec);
        if (!el) return { ok: false, msg: t('notOpen', { where: adapter ? adapter.where(rec) : '' }) };
        return { ok: true, text: el.value, raw: el.value, el };
    }
    if (!bookExists(rec.ownerKey)) return { ok: false, msg: t('bookMissing', { name: rec.ownerKey }) };
    const data = await ctx()?.loadWorldInfo?.(rec.ownerKey);
    if (!data?.entries) return { ok: false, msg: t('bookMissing', { name: rec.ownerKey }) };
    if (rec.kind === 'wiDel') return { ok: true, text: null, raw: null, data };
    const entry = data.entries[rec.uid];
    if (!entry) return { ok: false, msg: t('entryMissing') };
    const raw = wiRaw(entry, rec.fieldKey);
    return { ok: true, text: rawText(raw), raw, data };
}

function currentFromData(rec, data) {
    if (!data?.entries) return { ok: false, msg: t('bookMissing', { name: rec.ownerKey }) };
    if (rec.kind === 'wiDel') return { ok: true, text: null, raw: null, data };
    const entry = data.entries[rec.uid];
    if (!entry) return { ok: false, msg: t('entryMissing') };
    const raw = wiRaw(entry, rec.fieldKey);
    return { ok: true, text: rawText(raw), raw, data };
}

/**
 * @param {any} rec
 * @param {any} step  the exact step object shown in the preview
 * @param {string|null} expectedKey  rawKey() of the value shown as "Now"
 */
async function restore(rec, step, expectedKey) {
    if (!step || !rec.steps.includes(step)) return { ok: false, stopped: true };

    let server = null;
    if (rec.kind !== 'field') {
        if (!bookExists(rec.ownerKey)) return { ok: false, stopped: true };
        try {
            server = await settledBook(rec.ownerKey);
        } catch (err) {
            return { ok: false, msg: t('notReached') };
        }
        if (!server) return { ok: false, stopped: true };
        if (records.get(rec.id) !== rec || !rec.steps.includes(step)) return { ok: false, stopped: true };
    }

    const now = server ? currentFromData(rec, server) : await readCurrent(rec);
    if (!now.ok) return { ok: false, stopped: true };

    if (rec.kind === 'field') {
        if (rawKey(now.raw) !== expectedKey) return { ok: false, stopped: true };
        commitPending(rec.id);
        if (!rec.steps.includes(step)) return { ok: false, stopped: true };
        const target = String(step.value);
        addStep(rec, now.text);
        restoring = true;
        try {
            now.el.value = target;
            now.el.dispatchEvent(new Event('input', { bubbles: true }));
        } finally {
            restoring = false;
        }
        baselines.set(rec.id, target);
        return { ok: true };
    }

    if (rec.kind === 'wi') {
        if (rawKey(now.raw) !== expectedKey) return { ok: false, stopped: true };
        commitWiPending(rec.id);
        if (!rec.steps.includes(step)) return { ok: false, stopped: true };
        const data = now.data;
        data.entries[rec.uid][rec.fieldKey] = cloneRaw(step.value);
        const saved = await saveBook(rec.ownerKey, data);
        if (!saved.ok) return { ok: false, msg: saved.msg };
        addStep(rec, cloneRaw(now.raw));
        return { ok: true };
    }

    if (rec.kind === 'wiDel') {
        const data = now.data;
        const entry = cloneEntry(step.value);
        let uid = Number(rec.uid);
        if (uid in data.entries) uid = freeUid(data.entries);
        if (uid === null) return { ok: false, msg: 'no free uid' };
        entry.uid = uid;
        data.entries[uid] = entry;
        const saved = await saveBook(rec.ownerKey, data);
        if (!saved.ok) return { ok: false, msg: saved.msg };
        records.delete(rec.id);
        onHistoryChanged();
        return { ok: true, restoredEntry: true };
    }
    return { ok: false };
}

function reloadEditor(name) {
    try {
        ctx()?.reloadWorldInfoEditor?.(name);
    } catch (err) {
        console.warn(`[${MODULE}] editor reload failed`, err);
    }
}

/**
 * Writes the book straight to the server. This does not touch SillyTavern's shared delayed
 * save, so pending saves of other books are not cancelled. Only after the server says OK is
 * SillyTavern's in-memory copy updated; on failure nothing has changed anywhere.
 */
async function saveBook(name, data) {
    const c = ctx();
    const cache = ST.worldNames?.worldInfoCache;
    if (!cache?.set) return { ok: false, msg: 'lorebook cache not available' };
    lockWiEditor(true);
    try {
        let res = null;
        try {
            res = await fetchWithin('/api/worldinfo/edit', {
                method: 'POST',
                headers: c.getRequestHeaders(),
                body: JSON.stringify({ name, data }),
            }, WI_WRITE_MAX_MS);
        } catch (err) {
            // No answer does not mean nothing was written: the server writes the file before it answers.
            const check = await checkWritten(name, data);
            if (check === 'no') return { ok: false, msg: t('notReached') };
            if (check === 'unknown') return { ok: false, msg: t('unknownSave') };
        }
        if (res && !res.ok) return { ok: false, msg: t('notSaved') };
        cache.set(name, data);
        snapshotBook(name, data);
        wiOwnSaves.set(name, (wiOwnSaves.get(name) || 0) + 1);
        try {
            const ev = c.eventTypes || c.event_types;
            if (ev?.WORLDINFO_UPDATED) await c.eventSource?.emit?.(ev.WORLDINFO_UPDATED, name, data);
        } catch (err) {
            console.warn(`[${MODULE}] update event failed`, err);
        } finally {
            const n = (wiOwnSaves.get(name) || 1) - 1;
            if (n > 0) wiOwnSaves.set(name, n); else wiOwnSaves.delete(name);
        }
        reloadEditor(name);
        return { ok: true };
    } finally {
        lockWiEditor(false);
    }
}

/** After a lost answer: 'yes' if the server file is exactly what was sent, 'no' if not, 'unknown' if it cannot be read. */
async function checkWritten(name, data) {
    try {
        const server = await fetchBookFromServer(name);
        return canon(server?.entries) === canon(data?.entries) ? 'yes' : 'no';
    } catch {
        return 'unknown';
    }
}

/* ------------------------------------------------------------------ */
/* Diff                                                                */
/* ------------------------------------------------------------------ */

function lcsOps(a, b, eq = (x, y) => x === y) {
    const n = a.length, m = b.length;
    let pre = 0;
    while (pre < n && pre < m && eq(a[pre], b[pre])) pre++;
    let suf = 0;
    while (suf < n - pre && suf < m - pre && eq(a[n - 1 - suf], b[m - 1 - suf])) suf++;
    const A = a.slice(pre, n - suf), B = b.slice(pre, m - suf);
    const ops = [];
    for (let i = 0; i < pre; i++) ops.push({ t: 'eq', a: a[i], b: b[i] });
    if (A.length * B.length > 2_000_000) {
        A.forEach(x => ops.push({ t: 'del', a: x }));
        B.forEach(y => ops.push({ t: 'ins', b: y }));
    } else {
        const N = A.length, M = B.length;
        const dp = Array.from({ length: N + 1 }, () => new Uint32Array(M + 1));
        for (let i = N - 1; i >= 0; i--) {
            for (let j = M - 1; j >= 0; j--) {
                dp[i][j] = eq(A[i], B[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
            }
        }
        let i = 0, j = 0;
        while (i < N && j < M) {
            if (eq(A[i], B[j])) { ops.push({ t: 'eq', a: A[i], b: B[j] }); i++; j++; }
            else if (dp[i + 1][j] >= dp[i][j + 1]) { ops.push({ t: 'del', a: A[i] }); i++; }
            else { ops.push({ t: 'ins', b: B[j] }); j++; }
        }
        while (i < N) ops.push({ t: 'del', a: A[i++] });
        while (j < M) ops.push({ t: 'ins', b: B[j++] });
    }
    for (let i = n - suf; i < n; i++) ops.push({ t: 'eq', a: a[i], b: b[i - n + m] });
    return ops;
}

function tokens(s) {
    return s.match(/\s+|[\p{L}\p{N}_]+|[^\s\p{L}\p{N}_]/gu) || [];
}

function wordDiff(oldText, newText) {
    const ops = lcsOps(tokens(oldText), tokens(newText));
    let cur = '', tgt = '';
    for (const o of ops) {
        if (o.t === 'eq') { cur += esc(o.a); tgt += esc(o.b); }
        else if (o.t === 'del') cur += `<del class="tb-del">${esc(o.a)}</del>`;
        else tgt += `<ins class="tb-ins">${esc(o.b)}</ins>`;
    }
    return { cur, tgt };
}

/**
 * Builds the two panes. Rows are aligned so context folding matches on both sides.
 * @returns {{cur: string, tgt: string, same: boolean}}
 */
function buildDiff(curText, tgtText, showAll) {
    const a = String(curText ?? '').split('\n');
    const b = String(tgtText ?? '').split('\n');
    const ops = lcsOps(a, b);
    const rows = [];
    for (let i = 0; i < ops.length; i++) {
        const o = ops[i];
        if (o.t === 'eq') { rows.push({ eq: true, cur: esc(o.a) || '&nbsp;', tgt: esc(o.b) || '&nbsp;' }); continue; }
        const dels = [], ins = [];
        while (i < ops.length && ops[i].t !== 'eq') {
            if (ops[i].t === 'del') dels.push(ops[i].a); else ins.push(ops[i].b);
            i++;
        }
        i--;
        if (dels.length && ins.length) {
            const w = wordDiff(dels.join('\n'), ins.join('\n'));
            rows.push({ eq: false, cur: w.cur.replace(/\n/g, '<br>'), tgt: w.tgt.replace(/\n/g, '<br>') });
        } else if (dels.length) {
            rows.push({ eq: false, cur: dels.map(x => `<del class="tb-del">${esc(x) || '&nbsp;'}</del>`).join('<br>'), tgt: null });
        } else {
            rows.push({ eq: false, cur: null, tgt: ins.map(x => `<ins class="tb-ins">${esc(x) || '&nbsp;'}</ins>`).join('<br>') });
        }
    }
    const same = rows.every(r => r.eq);
    const CONTEXT = 2;
    const keep = rows.map(() => showAll || same);
    if (!showAll && !same) {
        rows.forEach((r, i) => {
            if (r.eq) return;
            for (let k = Math.max(0, i - CONTEXT); k <= Math.min(rows.length - 1, i + CONTEXT); k++) keep[k] = true;
        });
    }
    const out = { cur: '', tgt: '', same };
    let hidden = 0;
    const flush = () => {
        if (!hidden) return;
        const line = `<div class="tb-fold">${esc(t('hiddenLines', { n: hidden }))}</div>`;
        out.cur += line; out.tgt += line; hidden = 0;
    };
    rows.forEach((r, i) => {
        if (!keep[i]) { hidden++; return; }
        flush();
        if (r.cur !== null) out.cur += `<div class="tb-line">${r.cur}</div>`;
        if (r.tgt !== null) out.tgt += `<div class="tb-line">${r.tgt}</div>`;
    });
    flush();
    if (!String(curText ?? '').length) out.cur = `<div class="tb-muted">${esc(t('emptyText'))}</div>`;
    if (!String(tgtText ?? '').length) out.tgt = `<div class="tb-muted">${esc(t('emptyText'))}</div>`;
    return out;
}

/* ------------------------------------------------------------------ */
/* Panel UI                                                            */
/* ------------------------------------------------------------------ */

const ICON_UNDO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/></svg>';
const ICON_GEAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
const ICON_CLOSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
const ICON_BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>';
const ICON_NEXT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
const ICON_DOWN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>';
const ICON_WARN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>';

const ui = {
    panel: null,
    body: null,
    view: 'list',
    prevView: 'list',
    filter: 'all',
    recId: null,
    stepIndex: 0,
    showAll: false,
    preview: null, // { recId, stepIndex, curText, ok, msg }
    warn: false,
    busy: false,
    renderToken: 0,
};

function isWide() {
    return window.innerWidth >= 600 && Math.min(screen.width, screen.height) >= 600;
}

function visibleBox() {
    const vv = window.visualViewport;
    return {
        top: vv ? vv.offsetTop : 0,
        height: vv ? vv.height : window.innerHeight,
    };
}

function placePanel() {
    const p = ui.panel;
    if (!p || p.hidden) return;
    const wide = isWide();
    const box = visibleBox();
    const width = wide ? Math.min(720, window.innerWidth - 32) : window.innerWidth - 16;
    let height = wide ? Math.min(620, box.height - 80) : Math.min(640, box.height - 32);
    if (height < 240) height = Math.max(160, box.height - 16);
    const left = Math.round((window.innerWidth - width) / 2);
    const top = Math.round(box.top + Math.max(8, (box.height - height) / 2));
    p.style.setProperty('left', `${left}px`, 'important');
    p.style.setProperty('top', `${top}px`, 'important');
    p.style.setProperty('width', `${Math.round(width)}px`, 'important');
    p.style.setProperty('height', `${Math.round(height)}px`, 'important');
    p.classList.toggle('tb-wide', wide);
}

function ensurePanel() {
    if (ui.panel) return ui.panel;
    const p = document.createElement('div');
    p.id = 'takeback_panel';
    p.className = 'tb-panel';
    p.hidden = true;
    p.setAttribute('role', 'dialog');
    p.innerHTML = '<div class="tb-head"></div><div class="tb-body"></div><div class="tb-foot"></div>';
    document.body.appendChild(p);
    ui.panel = p;
    ui.body = p.querySelector('.tb-body');
    p.addEventListener('click', onPanelClick);
    p.addEventListener('change', onPanelChange);
    shieldFromDrawerClose(p);
    return p;
}

/** SillyTavern closes open side drawers on any outside mousedown; keep them open while using Takeback. */
function shieldFromDrawerClose(el) {
    const stop = e => e.stopPropagation();
    el.addEventListener('mousedown', stop);
    el.addEventListener('touchstart', stop, { passive: true });
}

function openPanel() {
    commitAllPending();
    commitAllWiPending();
    const p = ensurePanel();
    p.hidden = false;
    ui.view = 'list';
    ui.warn = false;
    renderPanel();
    placePanel();
    setTimeout(placePanel, 700);
}

function closePanel() {
    if (!ui.panel) return;
    ui.panel.hidden = true;
    ui.preview = null;
}

function isPanelOpen() {
    return !!ui.panel && !ui.panel.hidden;
}

function onHistoryChanged() {
    if (isPanelOpen() && ui.view === 'list') renderPanel();
}

function srcTag(src) {
    return `<span class="tb-tag tb-tag-${esc(src)}">${esc(t(`src_${src}`))}</span>`;
}

function timeAgo(ts) {
    const d = Math.max(0, Date.now() - ts);
    const min = Math.floor(d / 60000);
    if (min < 1) return t('justNow');
    if (min < 60) return t('minAgo', { n: min });
    return t('hourAgo', { n: Math.floor(min / 60) });
}

function recTitle(rec) {
    if (rec.kind === 'wiDel') return `${rec.ownerName} · ${rec.entryName}`;
    if (rec.kind === 'wi') return `${rec.ownerName} · ${rec.entryName}`;
    return `${rec.ownerName} · ${t(rec.fieldLabel)}`;
}

function recSub(rec) {
    if (rec.kind === 'wiDel') return t('deletedEntry');
    const steps = t('steps', { n: rec.steps.length });
    return rec.kind === 'wi' ? `${t(rec.fieldLabel)} · ${steps}` : steps;
}

function filteredRecords() {
    const list = [...records.values()].filter(r => r.steps.length).reverse();
    if (ui.filter === 'card') return list.filter(r => r.source === 'card');
    if (ui.filter === 'lore') return list.filter(r => r.source === 'lore');
    if (ui.filter === 'other') return list.filter(r => r.source !== 'card' && r.source !== 'lore');
    return list;
}

function headHtml(title, sub, { back = false, gear = true } = {}) {
    return `${back ? `<button type="button" class="tb-icon" data-act="back" aria-label="${esc(t('back'))}" title="${esc(t('back'))}">${ICON_BACK}</button>` : `<span class="tb-logo">${ICON_UNDO}</span>`}
        <div class="tb-titles"><div class="tb-title">${esc(title)}</div>${sub ? `<div class="tb-sub">${esc(sub)}</div>` : ''}</div>
        ${gear ? `<button type="button" class="tb-icon" data-act="settings" aria-label="${esc(t('settings'))}" title="${esc(t('settings'))}">${ICON_GEAR}</button>` : ''}
        <button type="button" class="tb-icon" data-act="close" aria-label="${esc(t('close'))}" title="${esc(t('close'))}">${ICON_CLOSE}</button>`;
}

function renderPanel() {
    const p = ensurePanel();
    const head = p.querySelector('.tb-head');
    const foot = p.querySelector('.tb-foot');
    const token = ++ui.renderToken;
    p.dataset.view = ui.view;

    if (ui.view === 'settings') {
        head.innerHTML = headHtml(t('quickSettings'), '', { back: true, gear: false });
        ui.body.innerHTML = settingsHtml('panel');
        foot.innerHTML = `<div class="tb-note">${esc(t('set_full'))}</div>`;
        return;
    }

    if (ui.view === 'preview') {
        renderPreview(token);
        return;
    }

    head.innerHTML = headHtml(t('title'), '');
    const chips = [['all', 'all'], ['card', 'tab_card'], ['lore', 'tab_lore'], ['other', 'tab_other']]
        .map(([k, label]) => `<button type="button" class="tb-chip${ui.filter === k ? ' tb-on' : ''}" data-act="filter" data-k="${k}">${esc(t(label))}</button>`).join('');
    const list = filteredRecords();
    let items;
    if (!list.length) {
        items = `<div class="tb-empty">${esc(records.size ? t('emptyFilter') : t('empty'))}</div>`;
    } else {
        items = list.map(r => `<button type="button" class="tb-item" data-act="open" data-id="${esc(r.id)}">
            ${srcTag(r.source)}
            <span class="tb-item-main"><span class="tb-item-title">${esc(recTitle(r))}</span><span class="tb-item-sub">${esc(recSub(r))}</span></span>
            <span class="tb-item-time">${esc(timeAgo(r.time))}</span>
            <span class="tb-chev">${ICON_NEXT}</span></button>`).join('');
    }
    ui.body.innerHTML = `<div class="tb-chips">${chips}</div><div class="tb-list">${items}</div>`;
    foot.innerHTML = `<div class="tb-note">${esc(t('footer'))}</div>`;
}

async function renderPreview(token) {
    const p = ui.panel;
    const head = p.querySelector('.tb-head');
    const foot = p.querySelector('.tb-foot');
    const rec = records.get(ui.recId);
    if (!rec || !rec.steps.length) {
        ui.view = 'list';
        renderPanel();
        return;
    }
    if (ui.stepIndex >= rec.steps.length) ui.stepIndex = 0;
    const sub = rec.kind === 'field' ? t(`src_${rec.source}`) : `${t('src_lore')} · ${rec.kind === 'wi' ? t(rec.fieldLabel) : t('deletedEntry')}`;
    head.innerHTML = headHtml(rec.kind === 'field' ? recTitle(rec) : `${rec.ownerName} · ${rec.entryName}`, sub, { back: true, gear: false });

    let now;
    try {
        now = await readCurrent(rec);
    } catch (err) {
        now = { ok: false, msg: String(err?.message || err) };
    }
    if (token !== ui.renderToken) return;
    const step = rec.steps[ui.stepIndex];

    let chips = '';
    if (rec.kind !== 'wiDel') {
        chips = `<div class="tb-chips"><span class="tb-label">${esc(t('which'))}</span>${rec.steps.map((s, i) =>
            `<button type="button" class="tb-chip${i === ui.stepIndex ? ' tb-on' : ''}" data-act="step" data-i="${i}">${esc(t('stepN', { n: i + 1 }))}${i === ui.stepIndex ? ` · ${esc(timeAgo(s.time))}` : ''}</button>`).join('')}</div>`;
    }

    let curHtml, tgtHtml, same = false;
    if (rec.kind === 'wiDel') {
        const e = step.value || {};
        curHtml = `<div class="tb-muted">${esc(t('deletedNow'))}</div>`;
        const keys = Array.isArray(e.key) ? e.key.join(', ') : '';
        tgtHtml = `<div class="tb-line"><b>${esc(t('field_comment'))}:</b> ${esc(e.comment || '')}</div>
            <div class="tb-line"><b>${esc(t('field_key'))}:</b> ${esc(keys)}</div>
            <div class="tb-line tb-pre">${esc(e.content || '')}</div>`;
    } else if (now.ok) {
        const d = buildDiff(now.text, rawText(step.value), ui.showAll);
        curHtml = d.cur; tgtHtml = d.tgt; same = d.same;
    } else {
        curHtml = `<div class="tb-muted">${esc(now.msg)}</div>`;
        tgtHtml = buildDiff(rawText(step.value), rawText(step.value), true).tgt;
    }

    ui.preview = { recId: rec.id, step, curKey: now.ok ? rawKey(now.raw) : null, ok: now.ok };

    const warn = ui.warn ? `<div class="tb-warn">${ICON_WARN}<div><div class="tb-warn-title">${esc(t('stoppedTitle'))}</div><div class="tb-warn-body">${esc(t('stoppedBody'))}</div></div></div>` : '';
    ui.body.innerHTML = `${chips}${warn}
        <div class="tb-compare">
            <div class="tb-pane"><div class="tb-pane-head"><span class="tb-pane-title">${esc(t('now'))}</span><span class="tb-pane-hint">${rec.kind === 'wiDel' ? '' : esc(t('nowHint'))}</span></div><div class="tb-box">${curHtml}</div></div>
            <div class="tb-arrow">${ICON_DOWN}</div>
            <div class="tb-pane"><div class="tb-pane-head"><span class="tb-pane-title">${esc(t('target'))}</span><span class="tb-pane-hint">${rec.kind === 'wiDel' ? '' : esc(t('targetHint'))}</span></div><div class="tb-box">${tgtHtml}</div></div>
        </div>
        ${same ? `<div class="tb-note">${esc(t('sameText'))}</div>` : ''}`;

    const canUndo = now.ok && !same;
    const toggle = rec.kind === 'wiDel' || !now.ok ? '' : `<button type="button" class="tb-btn tb-small" data-act="toggleAll">${esc(ui.showAll ? t('showChanges') : t('showAll'))}</button>`;
    const hint = rec.source === 'preset' ? t('presetHint')
        : rec.kind === 'wiDel' ? ''
        : rec.kind === 'field' ? `${t('keepNote')} ${t('delayedHint')}`
        : t('keepNote');
    foot.innerHTML = `${hint ? `<div class="tb-note">${esc(hint)}</div>` : ''}
        <div class="tb-actions">${toggle}<span class="tb-grow"></span>
        <button type="button" class="tb-btn" data-act="back">${esc(t('cancel'))}</button>
        <button type="button" class="tb-btn tb-primary" data-act="restore"${canUndo ? '' : ' disabled'}>${esc(rec.kind === 'wiDel' ? t('restoreEntry') : t('undo'))}</button></div>`;
}

async function onPanelClick(e) {
    const btn = e.target.closest('[data-act]');
    if (!btn || !ui.panel.contains(btn)) return;
    const act = btn.dataset.act;
    // An undo cannot be cancelled half-way, but the panel can still be closed (it finishes in the background).
    if (act === 'close') return closePanel();
    if (ui.busy) return;
    if (act === 'settings') { ui.prevView = ui.view; ui.view = 'settings'; return renderPanel(); }
    if (act === 'back') {
        ui.view = ui.view === 'settings' ? (ui.prevView === 'settings' ? 'list' : ui.prevView) : 'list';
        ui.warn = false;
        return renderPanel();
    }
    if (act === 'filter') { ui.filter = btn.dataset.k; return renderPanel(); }
    if (act === 'open') {
        ui.recId = btn.dataset.id; ui.stepIndex = 0; ui.showAll = false; ui.warn = false; ui.view = 'preview';
        return renderPanel();
    }
    if (act === 'step') { ui.stepIndex = Number(btn.dataset.i) || 0; ui.warn = false; return renderPanel(); }
    if (act === 'toggleAll') { ui.showAll = !ui.showAll; return renderPanel(); }
    if (act === 'resetPos') { resetButtonSpot(); return; }
    if (act === 'restore') {
        if (ui.busy || !ui.preview) return;
        const rec = records.get(ui.preview.recId);
        if (!rec) return;
        ui.busy = true;
        ui.panel.classList.add('tb-busy');
        btn.disabled = true;
        if (rec.kind !== 'field') btn.textContent = t('waiting');
        try {
            const res = await restore(rec, ui.preview.step, ui.preview.curKey);
            if (res.ok) {
                toast('success', res.restoredEntry ? t('restored') : doneText(rec));
                ui.view = 'list';
                ui.warn = false;
            } else if (res.stopped) {
                ui.warn = true;
            } else {
                toast('error', t('failed', { msg: res.msg || '?' }));
            }
        } catch (err) {
            console.error(`[${MODULE}] restore failed`, err);
            toast('error', t('failed', { msg: err?.message || String(err) }));
        } finally {
            ui.busy = false;
            ui.panel.classList.remove('tb-busy');
            if (isPanelOpen()) renderPanel();
        }
    }
}

function doneText(rec) {
    if (rec.source === 'preset') return t('undonePreset');
    if (rec.kind === 'field') return t('undoneDelayed');
    return t('undone');
}

function toast(kind, msg) {
    try {
        window.toastr?.[kind]?.(msg, 'Takeback');
    } catch { /* ignore */ }
}

/* ------------------------------------------------------------------ */
/* Settings UI (panel + extensions drawer share the same values)       */
/* ------------------------------------------------------------------ */

function settingsHtml(where) {
    const s = settings();
    const inPanel = where === 'panel';
    const sel = (name, options, value) => `<select class="${inPanel ? 'tb-select' : 'text_pole'}" data-set="${name}">${options.map(([v, l]) => `<option value="${esc(v)}"${String(v) === String(value) ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
    const row = (name, desc, control) => `<div class="tb-row"><div class="tb-row-text"><div class="tb-row-name">${esc(name)}</div>${desc ? `<div class="tb-row-desc">${esc(desc)}</div>` : ''}</div>${control}</div>`;
    const check = (name, checked, extra = '') => `<input type="checkbox" data-set="${name}"${extra}${checked ? ' checked' : ''}>`;
    const langSel = sel('lang', [['auto', t('lang_auto')], ['en', 'English'], ['ko', '한국어']], s.lang);
    const stepSel = sel('maxSteps', STEP_CHOICES.map(n => [n, String(n)]), s.maxSteps);
    const sources = SOURCES.map(src => `<label class="${inPanel ? 'tb-check' : 'checkbox_label'}">${check('source', s.sources[src], ` data-src="${src}"`)}<span>${esc(t(`src_${src}`))}</span></label>`).join('');
    const resetBtn = `<button type="button" class="${inPanel ? 'tb-btn tb-small' : 'menu_button tb-menu-btn'}" data-act="resetPos">${esc(t('set_float_reset'))}</button>`;
    return `<div class="tb-settings tb-settings-${inPanel ? 'panel' : 'ext'}">
        ${row(t('set_language'), '', langSel)}
        ${row(t('set_steps'), t('set_steps_desc'), stepSel)}
        ${row(t('set_float'), t('set_float_desc'), inPanel ? `<label class="tb-switch">${check('floatBtn', s.floatBtn)}<span></span></label>` : `<label class="checkbox_label">${check('floatBtn', s.floatBtn)}</label>`)}
        <div class="tb-row tb-row-wrap"><div class="tb-row-desc">${esc(t('set_float_pos'))}</div>${resetBtn}</div>
        <div class="tb-row tb-row-col"><div class="tb-row-name">${esc(t('set_sources'))}</div><div class="tb-checks">${sources}</div></div>
        <div class="tb-note">${esc(t('set_memory'))}</div>
        <div class="tb-note">${esc(t('limits'))}</div>
        <div class="tb-note tb-version">${esc(t('version', { v: VERSION }))}</div>
    </div>`;
}

function applySettingChange(target) {
    const name = target.dataset.set;
    if (!name) return false;
    const s = settings();
    if (name === 'lang') s.lang = target.value;
    else if (name === 'maxSteps') { s.maxSteps = Number(target.value) || 10; trimAllSteps(); }
    else if (name === 'floatBtn') { s.floatBtn = !!target.checked; updateFloatButton(); }
    else if (name === 'source') { s.sources[target.dataset.src] = !!target.checked; }
    else return false;
    saveSettings();
    refreshTexts();
    if (isPanelOpen() && name === 'lang') renderPanel();
    return true;
}

function onPanelChange(e) {
    if (applySettingChange(e.target) && isPanelOpen()) renderPanel();
}

function renderExtSettings() {
    const box = document.getElementById('takeback_settings_inner');
    if (!box) return;
    box.innerHTML = settingsHtml('ext');
    const title = document.querySelector('#takeback_settings .tb-ext-title');
    if (title) title.textContent = 'Takeback';
}

function refreshTexts() {
    renderExtSettings();
    const wand = document.getElementById('takeback_wand_item');
    if (wand) wand.querySelector('span').textContent = t('open');
    if (floatBtn) floatBtn.title = t('open');
    if (floatBtn) floatBtn.setAttribute('aria-label', t('open'));
}

function mountSettingsShell() {
    if (document.getElementById('takeback_settings')) return;
    const host = document.getElementById('extensions_settings2') || document.getElementById('extensions_settings');
    if (!host) return;
    const wrap = document.createElement('div');
    wrap.id = 'takeback_settings';
    wrap.className = 'tb-ext';
    wrap.innerHTML = `<div class="inline-drawer">
        <div class="inline-drawer-toggle inline-drawer-header"><b class="tb-ext-title">Takeback</b><div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div></div>
        <div class="inline-drawer-content"><div id="takeback_settings_inner" class="tb-ext-inner"></div></div>
    </div>`;
    host.appendChild(wrap);
    wrap.addEventListener('change', e => { if (applySettingChange(e.target) && isPanelOpen() && ui.view === 'settings') renderPanel(); });
    wrap.addEventListener('click', e => {
        if (e.target.closest('[data-act="resetPos"]')) resetButtonSpot();
    });
}

function mountWandItem() {
    if (document.getElementById('takeback_wand_item')) return;
    const menu = document.getElementById('extensionsMenu');
    if (!menu) return;
    const item = document.createElement('div');
    item.id = 'takeback_wand_item';
    item.className = 'list-group-item flex-container flexGap5 interactable';
    item.tabIndex = 0;
    item.innerHTML = `<div class="fa-solid fa-rotate-left extensionsMenuExtensionButton"></div><span></span>`;
    item.querySelector('span').textContent = t('open');
    item.addEventListener('click', () => {
        openPanel();
        try { $('#extensionsMenu').hide?.(); } catch { /* ignore */ }
    });
    menu.appendChild(item);
}

/* ------------------------------------------------------------------ */
/* Floating button (Tavvy-style placement against #send_form)          */
/* ------------------------------------------------------------------ */

const BTN = 32;
let floatBtn = null;
let probe = null;
let placeQueued = false;
let drag = null;
let frozen = false;

function probeOffset() {
    if (!probe) return 0;
    return -probe.getBoundingClientRect().top;
}

function barRect() {
    const el = document.getElementById('send_form');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return r.width || r.height ? r : null;
}

function spotKey() {
    return isWide() ? 'wide' : 'narrow';
}

function defaultSpot() {
    return { x: 1 - 28 / Math.max(320, window.innerWidth), above: 14 + BTN / 2 };
}

function currentSpot() {
    const s = settings();
    return s.spots?.[spotKey()] || defaultSpot();
}

function computeCenter(spot) {
    const bar = barRect();
    const w = window.innerWidth;
    const cx = Math.min(w - BTN / 2 - 4, Math.max(BTN / 2 + 4, spot.x * w));
    let cy;
    const barTop = bar ? bar.top : window.innerHeight - 60;
    const barBottom = bar ? bar.bottom : window.innerHeight - 10;
    if (typeof spot.barTop === 'number') cy = barTop + spot.barTop;
    else if (typeof spot.above === 'number') cy = barTop - spot.above;
    else cy = Number(spot.top) || 120;
    const maxCy = typeof spot.barTop === 'number' ? barBottom - BTN / 2 : barTop - BTN / 2 - 6;
    cy = Math.min(cy, maxCy);
    cy = Math.max(cy, BTN / 2 + 2);
    return { cx, cy };
}

function placeButton() {
    placeQueued = false;
    if (!floatBtn || floatBtn.hidden || drag || frozen) return;
    const { cx, cy } = computeCenter(currentSpot());
    const off = probeOffset();
    floatBtn.style.left = `${Math.round(cx - BTN / 2)}px`;
    floatBtn.style.top = `${Math.round(cy - BTN / 2 + off)}px`;
}

function queuePlace() {
    if (placeQueued) return;
    placeQueued = true;
    requestAnimationFrame(placeButton);
    if (isPanelOpen()) requestAnimationFrame(placePanel);
}

function saveSpotFromCenter(cx, cy) {
    const bar = barRect();
    const barTop = bar ? bar.top : window.innerHeight - 60;
    const barBottom = bar ? bar.bottom : window.innerHeight - 10;
    const x = cx / Math.max(1, window.innerWidth);
    let spot;
    if (cy >= barTop && cy <= barBottom) spot = { x, barTop: Math.round(cy - barTop) };
    else if (cy > barTop / 2) spot = { x, above: Math.round(barTop - cy) };
    else spot = { x, top: Math.round(cy) };
    const s = settings();
    s.spots = s.spots || { v: 1, narrow: null, wide: null };
    s.spots[spotKey()] = spot;
    saveSettings();
}

function resetButtonSpot() {
    const s = settings();
    if (s.spots) s.spots[spotKey()] = null;
    saveSettings();
    queuePlace();
}

function updateFloatButton() {
    if (!floatBtn) return;
    floatBtn.hidden = !settings().floatBtn;
    if (!floatBtn.hidden) queuePlace();
}

function isOtherTextField(el) {
    if (!(el instanceof HTMLElement)) return false;
    if (el.id === 'send_textarea') return false;
    if (ui.panel?.contains(el)) return false;
    if (el.isContentEditable) return true;
    if (el.tagName === 'TEXTAREA') return true;
    if (el.tagName === 'INPUT') {
        const type = (el.getAttribute('type') || 'text').toLowerCase();
        return ['text', 'search', 'url', 'email', 'number', 'tel', 'password'].includes(type);
    }
    return false;
}

function mountFloatButton() {
    if (document.getElementById('takeback_float')) return;
    probe = document.createElement('div');
    probe.id = 'takeback_probe';
    document.body.appendChild(probe);

    floatBtn = document.createElement('button');
    floatBtn.type = 'button';
    floatBtn.id = 'takeback_float';
    floatBtn.className = 'tb-float';
    floatBtn.innerHTML = ICON_UNDO;
    floatBtn.title = t('open');
    floatBtn.setAttribute('aria-label', t('open'));
    document.body.appendChild(floatBtn);
    shieldFromDrawerClose(floatBtn);

    floatBtn.addEventListener('pointerdown', e => {
        if (e.button !== undefined && e.button !== 0) return;
        const r = floatBtn.getBoundingClientRect();
        drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, dx: e.clientX - (r.left + BTN / 2), dy: e.clientY - (r.top + BTN / 2), moved: false };
        try { floatBtn.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    });
    floatBtn.addEventListener('pointermove', e => {
        if (!drag || e.pointerId !== drag.id) return;
        if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 6) return;
        drag.moved = true;
        floatBtn.classList.add('tb-dragging');
        const bar = barRect();
        const cx = Math.min(window.innerWidth - BTN / 2 - 4, Math.max(BTN / 2 + 4, e.clientX - drag.dx));
        let cy = Math.max(BTN / 2 + 2, e.clientY - drag.dy);
        if (bar) cy = Math.min(cy, bar.bottom - BTN / 2);
        const off = probeOffset();
        floatBtn.style.left = `${Math.round(cx - BTN / 2)}px`;
        floatBtn.style.top = `${Math.round(cy - BTN / 2 + off)}px`;
    });
    const end = (e, cancelled) => {
        if (!drag || (e && e.pointerId !== undefined && e.pointerId !== drag.id)) return;
        const wasMoved = drag.moved;
        drag = null;
        floatBtn.classList.remove('tb-dragging');
        if (wasMoved) {
            const r = floatBtn.getBoundingClientRect();
            saveSpotFromCenter(r.left + BTN / 2, r.top + BTN / 2);
            queuePlace();
        } else if (!cancelled) {
            if (!ui.busy) { isPanelOpen() ? closePanel() : openPanel(); }
        }
    };
    floatBtn.addEventListener('pointerup', e => end(e, false));
    floatBtn.addEventListener('pointercancel', e => end(e, true));
    floatBtn.addEventListener('lostpointercapture', e => { if (drag) end(e, true); });
    floatBtn.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openPanel(); } });
    const drop = () => { if (drag) { drag = null; floatBtn.classList.remove('tb-dragging'); queuePlace(); } };
    window.addEventListener('blur', drop);
    window.addEventListener('pagehide', drop);
    document.addEventListener('visibilitychange', () => { if (document.hidden) drop(); });

    window.addEventListener('resize', queuePlace);
    window.addEventListener('scroll', queuePlace, { passive: true });
    window.visualViewport?.addEventListener('resize', queuePlace);
    window.visualViewport?.addEventListener('scroll', queuePlace);
    if (window.ResizeObserver) {
        const ro = new ResizeObserver(queuePlace);
        for (const id of ['send_form', 'form_sheld']) {
            const el = document.getElementById(id);
            if (el) ro.observe(el);
        }
    }
    // While another text field is being typed in, keep the button still (no keyboard chasing).
    document.addEventListener('focusin', e => {
        if (isOtherTextField(e.target)) frozen = true;
    });
    document.addEventListener('focusout', () => {
        setTimeout(() => {
            const stillTyping = isOtherTextField(document.activeElement);
            if (!stillTyping && frozen) {
                frozen = false;
                setTimeout(queuePlace, 700);
            }
        }, 0);
    });
    updateFloatButton();
}

/* ------------------------------------------------------------------ */
/* Wiring                                                              */
/* ------------------------------------------------------------------ */

function bindFieldEvents() {
    const $ = window.jQuery;
    if (!$) return;
    // jQuery delegation also sees inputs fired with .trigger('input') (expanded editor, slash commands).
    $(document).off('.takeback');
    $(document).on('focusin.takeback', ALL_FIELD_SELECTOR, function () { onFieldFocus(this); });
    $(document).on('input.takeback', ALL_FIELD_SELECTOR, function (e, extra) { onFieldInput(this, extra); });
    $(document).on('focusout.takeback', ALL_FIELD_SELECTOR, function () { onFieldBlur(this); });
    // Lorebook editor activity (SillyTavern saves it with one shared ~1 s delayed save).
    const markWi = e => {
        const target = e.target instanceof Element ? e.target : null;
        if (target?.closest('#WorldInfo, #world_popup')) wiLastActivity = Date.now();
    };
    for (const type of ['input', 'change', 'click', 'keydown', 'paste']) document.addEventListener(type, markWi, true);
    // While Takeback writes a lorebook, keep typing out of the editor (pointer clicks are blocked by CSS).
    const blockLocked = e => {
        const target = e.target instanceof Element ? e.target : null;
        if (target?.closest('#WorldInfo.tb-wi-locked')) { e.preventDefault(); e.stopPropagation(); }
    };
    for (const type of ['keydown', 'beforeinput', 'paste', 'drop']) document.addEventListener(type, blockLocked, true);
    document.addEventListener('click', e => {
        const btn = e.target instanceof Element ? e.target.closest('#world_popup .delete_entry_button') : null;
        if (btn) onWiDeleteClick(btn);
    }, true);
    // Expanded editor: remember the value before the popup starts editing the field.
    document.addEventListener('click', e => {
        const btn = e.target instanceof Element ? e.target.closest('.editor_maximize') : null;
        if (!btn) return;
        const el = document.getElementById(btn.getAttribute('data-for') || '');
        if (el && el.matches(ALL_FIELD_SELECTOR)) onFieldFocus(el);
    }, true);
}

function bindStEvents() {
    const c = ctx();
    const es = c?.eventSource;
    const ev = c?.eventTypes || c?.event_types;
    if (!es || !ev) return;
    if (ev.WORLDINFO_UPDATED) es.on(ev.WORLDINFO_UPDATED, (name, data) => {
        try { onWorldInfoUpdated(name, data); } catch (err) { console.warn(`[${MODULE}] lorebook diff failed`, err); }
    });
    if (ev.CHAT_CHANGED) es.on(ev.CHAT_CHANGED, () => { commitAllPending(); queuePlace(); });
    // Snapshot a lorebook as soon as it is opened in the editor, before any edit.
    const sel = document.getElementById('world_editor_select');
    if (sel && window.jQuery) {
        window.jQuery(sel).on('change.takeback', () => setTimeout(() => ensureBookSnapshot(selectedBookName()), 0));
    }
    ensureBookSnapshot(selectedBookName());
}

function reloadOwnCss() {
    try {
        const href = new URL('./style.css', BASE_URL).href;
        const base = href.split('?')[0];
        let link = [...document.querySelectorAll('link[rel="stylesheet"]')].find(l => (l.href || '').split('?')[0] === base);
        if (!link) {
            link = document.createElement('link');
            link.rel = 'stylesheet';
            document.head.appendChild(link);
        }
        link.href = `${base}?v=${VERSION}`;
    } catch { /* ignore */ }
}

async function init() {
    reloadOwnCss();
    await loadStModules();
    settings();
    renderExtSettings();
    mountWandItem();
    mountFloatButton();
    bindFieldEvents();
    bindStEvents();
    refreshTexts();
}

// Put the settings drawer in the list right away so loading_order decides its place.
mountSettingsShell();

(function start() {
    const c = ctx();
    const es = c?.eventSource;
    const ev = c?.eventTypes || c?.event_types;
    let started = false;
    const go = () => {
        if (started) return;
        started = true;
        init().catch(err => console.error(`[${MODULE}] init failed`, err));
    };
    if (es && ev?.APP_READY) es.on(ev.APP_READY, go);
    // APP_READY is replayed for late listeners in recent versions; fall back just in case.
    setTimeout(() => { if (document.getElementById('extensionsMenu')) go(); }, 4000);
})();
