/*
 * Takeback — undo for character cards, lorebooks and other editor fields in SillyTavern.
 * History lives in memory only (cleared on page reload). Nothing is written to chats.
 * Chat backups are read-only; importing one always makes a new chat file.
 */

const MODULE = 'takeback';
const VERSION = '0.3.3';
const BASE_URL = new URL('.', import.meta.url).href;

const IDLE_COMMIT_MS = 2000;
const WI_COMMIT_MS = 2500;
const MAX_RECORDS = 300;
const STEP_CHOICES = [5, 10, 20, 30];
const SOURCES = ['card', 'lore', 'persona', 'note', 'preset', 'ext'];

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
        src_ext: 'Extension',
        steps: 'History: {n}',
        deletedEntry: '🗑 Entry deleted',
        footer: '💡 Tap an item to compare before undoing. History is cleared when the page reloads. 🔒 Fields that look like API keys or passwords are skipped.',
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
        where_ext: 'the {name} settings in the Extensions tab',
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
        extHint: 'Each extension saves in its own way. After undoing, check that the setting took effect.',
        extSecret: '🔒 This field looks like it holds an API key or password, so Takeback does not keep or show it. Keys cannot be undone here; keep your own copy.',
        extMoved: 'This field now shows different text (the extension may have switched chat, character or set). Takeback will not undo it here to avoid writing into the wrong place.',
        extKeyNote: '🔒 History is never saved to a file or the server, and it is cleared when the page reloads. Fields that look like API keys or passwords are skipped, but detection is not perfect, so such text may rarely show in the compare screen. Take care when sharing your screen or taking screenshots.',
        undonePreset: 'Undone in the edit form. Press Save in the prompt editor to keep it.',
        undoneExt: 'Undone. Each extension saves in its own way, so check that the setting took effect.',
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
        field_ext: 'Text field',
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
        seg_edits: 'Edit history',
        seg_backups: 'Chat backups',
        today: 'Today',
        yesterday: 'Yesterday',
        bk_chatSub: '{n} backups of this chat · {m} messages now',
        bk_checking: 'Checking {n} backups of this character…',
        bk_loading: 'Reading backups… {i}/{n}',
        bk_stop: 'Stop',
        bk_resume: 'Read the rest',
        bk_stopped: 'Stopped. Read {i} of {n}.',
        bk_reload: 'Compare again',
        bk_stale: 'The chat changed after these backups were compared.',
        bk_search: 'Search text (find a deleted message)',
        bk_footer: '💡 Backups that SillyTavern keeps on the server when it saves. By default only the latest 50 per character are kept. Viewing never changes the current chat.',
        bk_noChat: 'Open a character chat first.',
        bk_group: 'Group chats are not supported yet.',
        bk_none: 'No backups of this chat yet. SillyTavern makes one when the chat is saved.',
        bk_noMatch: 'No backup has "{q}" in a message that is gone or different now.',
        bk_searching: 'Searching the backups read so far…',
        bk_listFail: 'Could not read the backup list from SillyTavern: {msg}',
        bk_msgs: '{n} messages',
        bk_msgs1: '1 message',
        bk_same: 'Same as now',
        bk_gone: '🗑 {n} gone now',
        bk_changed: '✎ {n} differ',
        bk_unknownRoom: 'Chat unknown',
        bk_unknownHint: 'Some backups have no chat ID, so they may belong to another chat of this character.',
        bk_readError: 'Could not read',
        bk_pending: 'Not read yet',
        bk_title: '{time} backup',
        bk_titleSub: '{n} messages · {m} now',
        bk_onlyDiff: 'Differences · {n}',
        bk_all: 'Whole backup',
        bk_found: 'Found · {n}',
        tag_gone: '🗑 Gone now',
        tag_changed: '✎ Different',
        tag_same: 'Same',
        bk_nowLabel: 'Now',
        bk_bkLabel: 'Backup',
        bk_copy: 'Copy',
        bk_copied: 'Copied.',
        bk_copyFail: 'Could not copy. Select the text and copy it yourself.',
        bk_newer: 'Messages written after this backup are not compared ({n} now).',
        bk_noDiff: 'This backup has the same messages as now.',
        bk_more: 'Show more',
        bk_viewNote: 'Viewing only. The current chat does not change. To fix the chat, check the backup here and edit the chat yourself.',
        bk_import: 'Import as new chat',
        bk_importTitle: 'Import as a new chat?',
        bk_importL1: '📦 This loads the backup as a new chat. {time} backup · {n} messages',
        bk_importL2: '💬 The current chat stays as it is. One more chat appears in the chat list.',
        bk_importL3: '✏️ To change the current chat, check the backup and edit the chat yourself. (Each message has a Copy button.)',
        bk_imported: 'New chat created: {name}. The current chat is unchanged.',
        bk_importFail: 'Could not import the backup: {msg}',
        bk_chatMoved: 'Another chat is open now. Open the backup again from the list.',
        bk_otherRoom: 'This backup belongs to another chat of this character, so it is not shown here.',
        bk_loadingOne: 'Reading the backup…',
        bk_foundNone: 'No message in this backup has "{q}".',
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
        src_ext: '확장',
        steps: '기록 {n}단계',
        deletedEntry: '🗑 항목 삭제됨',
        footer: '💡 항목을 누르면 비교 화면이 떠요. 새로고침하면 기록이 사라져요. 🔒 API 키·비밀번호로 보이는 칸은 건너뛰어요.',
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
        where_ext: '확장 탭의 {name} 설정',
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
        extHint: '확장마다 저장 방식이 달라요. 되돌린 뒤 설정에 잘 들어갔는지 한번 확인해 주세요.',
        extSecret: '🔒 API 키나 비밀번호가 들어 있는 칸 같아서 기록하지도, 보여 주지도 않아요. 키는 여기서 되돌릴 수 없으니 따로 보관해 주세요.',
        extMoved: '이 칸 내용이 다른 곳에서 바뀌었어요(확장이 채팅방·캐릭터·세트를 바꿨을 수 있어요). 엉뚱한 곳에 쓰지 않도록 여기서는 되돌리지 않아요.',
        extKeyNote: '🔒 기록은 파일이나 서버에 저장하지 않고, 새로고침하면 사라져요. API 키·비밀번호로 보이는 칸은 건너뛰지만 완벽하지는 않아서, 드물게 비교 화면에 보일 수 있어요. 화면을 공유하거나 캡처할 때는 주의해 주세요.',
        undonePreset: '편집 창에서 되돌렸어요. 프롬프트 편집 창에서 저장을 눌러 주세요.',
        undoneExt: '되돌렸어요. 확장마다 저장 방식이 달라서, 설정에 잘 들어갔는지 확인해 주세요.',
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
        field_ext: '글 칸',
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
        seg_edits: '수정 기록',
        seg_backups: '채팅 백업',
        today: '오늘',
        yesterday: '어제',
        bk_chatSub: '이 채팅방 백업 {n}개 · 지금 메시지 {m}개',
        bk_checking: '이 캐릭터의 백업 {n}개를 확인하는 중…',
        bk_loading: '백업 읽는 중… {i}/{n}',
        bk_stop: '멈추기',
        bk_resume: '나머지 읽기',
        bk_stopped: '멈췄어요. {n}개 중 {i}개 읽음.',
        bk_reload: '다시 비교',
        bk_stale: '비교한 뒤에 채팅이 바뀌었어요.',
        bk_search: '글로 찾기 (지운 메시지 찾기)',
        bk_footer: '💡 실리태번이 저장할 때 서버에 남긴 백업이에요. 기본으로 캐릭터마다 최근 50개만 남아요. 보기만 해서 지금 채팅은 바뀌지 않아요.',
        bk_noChat: '먼저 캐릭터 채팅방을 열어 주세요.',
        bk_group: '그룹 채팅은 아직 안 돼요.',
        bk_none: '이 채팅방 백업이 아직 없어요. 채팅이 저장될 때 실리태번이 만들어요.',
        bk_noMatch: '지금 없거나 달라진 메시지 중에 "{q}"이(가) 들어 있는 백업이 없어요.',
        bk_searching: '지금까지 읽은 백업에서 찾는 중…',
        bk_listFail: '실리태번에서 백업 목록을 읽지 못했어요: {msg}',
        bk_msgs: '메시지 {n}개',
        bk_msgs1: '메시지 1개',
        bk_same: '지금과 같음',
        bk_gone: '🗑 사라진 메시지 {n}개',
        bk_changed: '✎ 글이 다른 메시지 {n}개',
        bk_unknownRoom: '방 구분 안 됨',
        bk_unknownHint: '채팅방 번호가 없는 백업이 있어서, 이 캐릭터의 다른 채팅방 백업이 섞여 있을 수 있어요.',
        bk_readError: '읽지 못함',
        bk_pending: '아직 안 읽음',
        bk_title: '{time} 백업',
        bk_titleSub: '메시지 {n}개 · 지금 {m}개',
        bk_onlyDiff: '다른 것만 · {n}',
        bk_all: '백업 전체',
        bk_found: '찾은 것 · {n}',
        tag_gone: '🗑 지금은 없음',
        tag_changed: '✎ 글이 다름',
        tag_same: '같음',
        bk_nowLabel: '지금',
        bk_bkLabel: '백업',
        bk_copy: '복사',
        bk_copied: '복사했어요.',
        bk_copyFail: '복사하지 못했어요. 글을 직접 골라서 복사해 주세요.',
        bk_newer: '지금 채팅에는 이 백업 뒤에 쓴 메시지가 {n}개 더 있어요. 그건 비교하지 않아요.',
        bk_noDiff: '이 백업은 지금 채팅과 메시지가 같아요.',
        bk_more: '더 보기',
        bk_viewNote: '여기서는 보기만 해요. 지금 채팅은 바뀌지 않아요. 내용을 고치고 싶으면 확인한 뒤 채팅에서 직접 고쳐 주세요.',
        bk_import: '새 채팅으로 가져오기',
        bk_importTitle: '새 채팅으로 가져올까요?',
        bk_importL1: '📦 백업본을 새 채팅으로 불러오는 거예요. {time} 백업 · 메시지 {n}개',
        bk_importL2: '💬 지금 채팅은 그대로예요. 채팅 목록에 새 채팅이 하나 더 생겨요.',
        bk_importL3: '✏️ 지금 채팅의 내용을 고치고 싶으면, 백업을 확인한 뒤 채팅에서 직접 고쳐 주세요. (메시지마다 복사 버튼이 있어요)',
        bk_imported: '새 채팅을 만들었어요: {name}. 지금 채팅은 그대로예요.',
        bk_importFail: '백업을 가져오지 못했어요: {msg}',
        bk_chatMoved: '다른 채팅방이 열려 있어요. 목록에서 다시 열어 주세요.',
        bk_otherRoom: '이 캐릭터의 다른 채팅방 백업이라서 여기서는 보여 주지 않아요.',
        bk_loadingOne: '백업 읽는 중…',
        bk_foundNone: '이 백업에는 "{q}"이(가) 들어 있는 메시지가 없어요.',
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

/* Other extensions' settings: text fields only (checkboxes, lists and sliders are quick to redo by hand). */
const EXT_HOSTS = ['#extensions_settings', '#extensions_settings2'];
const EXT_ROOT_SELECTOR = EXT_HOSTS.map(h => `${h} > *`).join(',');
const TEXT_FIELD_KINDS = ['textarea', 'input[type="text"]', 'input:not([type])'];
const EXT_FIELD_SELECTOR = EXT_HOSTS.flatMap(h => TEXT_FIELD_KINDS.map(k => `${h} ${k}`)).join(',');
// Never record anything that looks like a key or password (the compare view would show it).
// Checked against the full field name/label text (never the shortened one).
const SECRET_HINT_RE = /api.?key|apikey|secret|(^|[^a-z])(access|auth|bearer|refresh|session|api)?[ _-]?token(?![a-z])|passw|passphrase|bearer|authoriz|authentic|credential|cookie|(^|[^a-z])key([^a-z]|$)|api\s*키|비밀\s*번호|비번|인증/i;
// Key-like text anywhere in a value: known key prefixes, JWTs, URLs with user:password@, "api_key": "...".
const SECRET_IN_TEXT_RE = new RegExp([
    '(^|[^A-Za-z0-9])(sk-|sk_|pk-|rk-|nai-|pst-|AIza|ghp_|gho_|ghu_|ghs_|github_pat_|xox[abpr]-|hf_|gsk_|r8_)[A-Za-z0-9_\\-]{8,}',
    'eyJ[A-Za-z0-9_\\-]{8,}\\.[A-Za-z0-9_\\-]{8,}',
    '[a-z][a-z0-9+.\\-]*://[^\\s/@:]+:[^\\s/@]+@',
    '(api[_\\- ]?key|secret|token|bearer|authorization)["\'\\s]*[:=]\\s*["\']?[^\\s"\']{6,}',
    '(^|[^A-Za-z])bearer\\s+[A-Za-z0-9._~+/\\-]{8,}',
    '(passw(or)?d|passwd|pwd|passphrase|비밀번호)["\'\\s]*[:=]\\s*["\']?[^\\s"\',}]+',
].join('|'), 'i');
// A whole value that is one long random-looking string.
const SECRET_WHOLE_RE = /^\s*[A-Za-z0-9_\-.=+/]{32,}\s*$/;
// Built-in fields whose text changes with the open chat, character or set: never tracked.
const EXT_SKIP_SELECTOR = '#memory_contents, #openai-character-instructions textarea, #sd_character_prompt, #sd_character_negative_prompt, #expression_override, #qr--settings *, [id^="qr--"]';

function looksSecret(v) {
    const s = typeof v === 'string' ? v : '';
    return !!s && (SECRET_IN_TEXT_RE.test(s) || SECRET_WHOLE_RE.test(s));
}

function oneLine(s) {
    return String(s || '').replace(/\s+/g, ' ').trim();
}

function cleanLabel(s) {
    const v = oneLine(s);
    return v.length > 40 ? `${v.slice(0, 39)}…` : v;
}

function extRoots() {
    return [...document.querySelectorAll(EXT_ROOT_SELECTOR)].filter(r => r.id !== 'takeback_settings');
}

function extRoot(el) {
    const root = el.closest(EXT_ROOT_SELECTOR);
    return root && root.id !== 'takeback_settings' ? root : null;
}

/** Display name only. Two extensions can share a title, so it is never used to find a field. */
function extName(root) {
    const head = root.querySelector('.inline-drawer-header');
    const title = (head?.querySelector('b') || head)?.cloneNode(true);
    title?.querySelectorAll('.fa-solid, .fa-regular, .fa-question-circle, .note-link-span, a').forEach(n => n.remove());
    const name = cleanLabel(title?.textContent);
    return name || root.id || cleanLabel(root.className) || '?';
}

function extFields(root) {
    return [...root.querySelectorAll(TEXT_FIELD_KINDS.join(','))];
}

/** Stable key for one extension block: its id, or a per-node token (a re-rendered block gets a new one). */
const rootTokens = new WeakMap();
let rootSeq = 0;
function extRootKey(root) {
    if (root.id) return `#${root.id}`;
    if (!rootTokens.has(root)) rootTokens.set(root, `~${++rootSeq}`);
    return rootTokens.get(root);
}

/** Fields without an id are remembered by the node itself; a removed or replaced node is never written. */
const fieldTokens = new WeakMap();
const fieldNodes = new Map();
let fieldSeq = 0;
function fieldToken(el) {
    if (!fieldTokens.has(el)) {
        const tok = `@${++fieldSeq}`;
        fieldTokens.set(el, tok);
        fieldNodes.set(tok, new WeakRef(el));
    }
    return fieldTokens.get(el);
}

/** Text near a field without the field's own contents (full text, not shortened). */
function textWithoutFields(node) {
    const copy = node.cloneNode(true);
    copy.querySelectorAll('textarea, input, select, option, button').forEach(n => n.remove());
    return oneLine(copy.textContent);
}

function extFieldLabelFull(el, root) {
    if (el.id) {
        const lab = root.querySelector(`label[for="${CSS.escape(el.id)}"]`);
        const v = lab && textWithoutFields(lab);
        if (v) return v;
    }
    const wrap = el.closest('label');
    if (wrap && root.contains(wrap)) {
        const v = textWithoutFields(wrap);
        if (v) return v;
    }
    for (const start of [el, el.parentElement]) {
        let sib = start?.previousElementSibling;
        for (let i = 0; sib && i < 3; i++, sib = sib.previousElementSibling) {
            if (sib.matches('textarea, input, select')) break;
            const v = textWithoutFields(sib);
            if (v) return v;
        }
        if (start === root) break;
    }
    return oneLine(el.getAttribute('title') || el.getAttribute('placeholder') || el.getAttribute('name') || el.id);
}

function extFieldLabel(el, root) {
    return cleanLabel(extFieldLabelFull(el, root)) || t('field_ext');
}

/** Inputs that were a password field at any time (show/hide toggles turn them into text). */
const everPassword = new WeakSet();
/** Fields found to hold a key; excluded for the rest of the session. */
const secretFields = new WeakSet();

/** True when the field is in an extension block but must never be recorded or shown. */
function extFieldSecret(el, root) {
    if (el instanceof HTMLInputElement && el.type === 'password') {
        everPassword.add(el);
        return true;
    }
    if (secretFields.has(el) || everPassword.has(el)) return true;
    const label = extFieldLabelFull(el, root);
    const hints = [el.id, el.name, el.className, el.getAttribute('placeholder'), el.getAttribute('title'),
        el.getAttribute('aria-label'), el.getAttribute('autocomplete'), label].join(' ');
    if (SECRET_HINT_RE.test(hints)) return true;
    if (looksSecret(label) || looksSecret(el.value || '')) return true;
    return false;
}

function extFieldAllowed(el) {
    if (!(el instanceof HTMLTextAreaElement || el instanceof HTMLInputElement)) return false;
    if (el instanceof HTMLInputElement && el.type !== 'text') return false;
    if (el.disabled || el.readOnly) return false;
    if (el.matches(EXT_SKIP_SELECTOR)) return false;
    const root = extRoot(el);
    if (!root) return false;
    return !extFieldSecret(el, root);
}

function extIdentity(el) {
    const root = extRoot(el);
    if (!root) return null;
    const ownerKey = extRootKey(root);
    let fieldIdx = -1;
    let fieldKey;
    if (el.id) {
        fieldKey = `#${el.id}`;
    } else {
        fieldIdx = extFields(root).indexOf(el);
        if (!fieldTokens.has(el)) adoptRedrawnField(el, root, ownerKey, fieldIdx);
        fieldKey = fieldToken(el);
    }
    return { id: `ext|${ownerKey}|${fieldKey}`, ownerKey, fieldKey, fieldIdx, root };
}

/**
 * Some extensions redraw their settings, replacing id-less fields. A new node at the same place with the
 * same label takes over the old record. The lastValue check still refuses unless its text is the same.
 */
function adoptRedrawnField(el, root, ownerKey, idx) {
    const label = extFieldLabelFull(el, root);
    if (labelShared(el, root, label)) return;
    for (const rec of records.values()) {
        if (rec.source !== 'ext' || rec.ownerKey !== ownerKey || rec.fieldIdx !== idx || rec.fieldLabelFull !== label) continue;
        if (rec.fieldKey.startsWith('#')) continue;
        const old = fieldNodes.get(rec.fieldKey)?.deref();
        if (old && old.isConnected) continue;
        fieldTokens.set(el, rec.fieldKey);
        fieldNodes.set(rec.fieldKey, new WeakRef(el));
        return;
    }
}

/** Another id-less field in the block has the same label: rows could swap places, so never take over. */
function labelShared(el, root, label) {
    return extFields(root).some(f => f !== el && !f.id && extFieldLabelFull(f, root) === label);
}

/** Drops everything Takeback holds for a field once it looks secret. */
function markSecretFieldIfSecret(el, ident) {
    if (el instanceof HTMLTextAreaElement || el instanceof HTMLInputElement) {
        if (extFieldSecret(el, ident.root)) {
            secretFields.add(el);
            forgetExtField(ident.id);
        }
    }
}

function forgetExtField(id) {
    const p = pendings.get(id);
    if (p) clearTimeout(p.timer);
    pendings.delete(id);
    baselines.delete(id);
    const had = records.delete(id);
    if (closePreviewOf(id, 'extSecret')) return;
    if (had) onHistoryChanged();
}

/** A record shown in the open compare screen is gone: replace the screen with a note (no stale undo button). */
function closePreviewOf(id, msgKey) {
    if (!(ui.preview?.recId === id || (ui.view === 'preview' && ui.recId === id))) return false;
    ui.preview = null;
    ui.renderToken++;
    if (isPanelOpen() && ui.view === 'preview' && ui.body) {
        ui.body.innerHTML = `<div class="tb-warn">${ICON_WARN}<div><div class="tb-warn-body">${esc(t(msgKey))}</div></div></div>`;
        const foot = ui.panel?.querySelector('.tb-foot');
        if (foot) foot.innerHTML = `<div class="tb-actions"><span class="tb-grow"></span><button type="button" class="tb-btn" data-act="back">${esc(t('back'))}</button></div>`;
    }
    return true;
}

function markSecretField(el) {
    secretFields.add(el);
    const ident = extIdentity(el);
    if (ident) forgetExtField(ident.id);
}

/** Watches extension blocks for password fields, including ones that are switched to text later. */
function watchPasswordFields() {
    const markAll = () => {
        for (const h of EXT_HOSTS) document.querySelectorAll(`${h} input[type="password"]`).forEach(el => markSecretField(everPasswordAdd(el)));
    };
    const everPasswordAdd = el => { everPassword.add(el); return el; };
    markAll();
    const mo = new MutationObserver(list => {
        for (const m of list) {
            if (m.type === 'attributes' && m.target instanceof HTMLInputElement
                && ((m.oldValue || '').toLowerCase() === 'password' || m.target.type === 'password')) {
                markSecretField(everPasswordAdd(m.target));
            }
            if (m.type === 'childList' && m.addedNodes.length) {
                for (const n of m.addedNodes) {
                    if (!(n instanceof Element)) continue;
                    if (n.matches('input[type="password"]')) markSecretField(everPasswordAdd(n));
                    n.querySelectorAll?.('input[type="password"]').forEach(el => markSecretField(everPasswordAdd(el)));
                }
            }
        }
    });
    for (const h of EXT_HOSTS) {
        const host = document.querySelector(h);
        if (host) mo.observe(host, { subtree: true, childList: true, attributes: true, attributeFilter: ['type'], attributeOldValue: true });
    }
    document.addEventListener('focusin', e => {
        const el = e.target;
        if (el instanceof HTMLInputElement && el.type === 'password' && el.closest(EXT_HOSTS.join(','))) markSecretField(everPasswordAdd(el));
    }, true);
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
    {
        // Text fields in other extensions' settings (Extensions tab). Last, so the fields above win.
        key: 'ext',
        source: 'ext',
        selector: EXT_FIELD_SELECTOR,
        identify(el) {
            const ident = extIdentity(el);
            if (!ident) return null;
            if (!extFieldAllowed(el)) {
                // A field that turns out to hold a key loses its whole history.
                if (!el.matches(EXT_SKIP_SELECTOR)) markSecretFieldIfSecret(el, ident);
                return null;
            }
            return { id: ident.id, ownerKey: ident.ownerKey, ownerName: extName(ident.root), fieldKey: ident.fieldKey,
                fieldIdx: ident.fieldIdx, fieldLabelFull: extFieldLabelFull(el, ident.root), fieldText: extFieldLabel(el, ident.root) };
        },
        find(rec) {
            const el = extLocate(rec);
            return el && extFieldAllowed(el) ? el : null;
        },
        where: rec => t('where_ext', { name: rec.ownerName }),
    },
];

/** The recorded extension field, if it is still on the page (no safety checks). */
function extLocate(rec) {
            let el = null;
            if (rec.fieldKey.startsWith('#')) {
                const root = extRoots().find(r => extRootKey(r) === rec.ownerKey);
                el = root ? extFields(root).find(f => `#${f.id}` === rec.fieldKey) || null : null;
            } else {
                el = fieldNodes.get(rec.fieldKey)?.deref() || null;
                const root = el?.isConnected ? extRoot(el) : null;
                if (!root || extRootKey(root) !== rec.ownerKey) el = null;
                if (!el && rec.ownerKey.startsWith('#') && rec.fieldIdx >= 0) {
                    const r = extRoots().find(x => extRootKey(x) === rec.ownerKey);
                    const cand = r ? extFields(r)[rec.fieldIdx] : null;
                    if (cand && !cand.id && !fieldTokens.has(cand) && extFieldLabelFull(cand, r) === rec.fieldLabelFull
                        && !labelShared(cand, r, rec.fieldLabelFull)) {
                        fieldTokens.set(cand, rec.fieldKey);
                        fieldNodes.set(rec.fieldKey, new WeakRef(cand));
                        el = cand;
                    }
                }
            }
            return el;
}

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

/** The field holds text Takeback never saw (other chat/character/set): its old history must not apply here. */
function dropIfDrifted(id, seen) {
    const rec = records.get(id);
    if (!rec || rec.source !== 'ext' || pendings.has(id)) return;
    if (typeof rec.lastValue === 'string' && rec.lastValue !== seen) {
        records.delete(id);
        if (!closePreviewOf(id, 'extMoved')) onHistoryChanged();
    }
}

function onFieldFocus(el) {
    const found = identifyField(el);
    if (!found) return;
    if (found.meta.source === 'ext') dropIfDrifted(found.meta.id, el.value);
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
    if (!p && found.meta.source === 'ext' && baselines.has(id)) dropIfDrifted(id, baselines.get(id));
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
    if (p.meta.source === 'ext') {
        if (looksSecret(p.before) || looksSecret(p.after)) {
            forgetExtField(id);
            return;
        }
        p.meta.lastValue = p.after;
        const rec = records.get(id);
        if (rec) rec.lastValue = p.after;
    }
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
        if (!el) {
            if (rec.source === 'ext') {
                const raw = extLocate(rec);
                if (raw && raw.isConnected && !raw.matches(EXT_SKIP_SELECTOR) && extRoot(raw) && extFieldSecret(raw, extRoot(raw))) {
                    forgetExtField(rec.id);
                    return { ok: false, secret: true, msg: t('extSecret') };
                }
            }
            return { ok: false, msg: t('notOpen', { where: adapter ? adapter.where(rec) : '' }) };
        }
        if (rec.source === 'ext') {
            // The field shows other text than we last saw: the extension switched chat/character/set, or re-filled it.
            const expected = pendings.has(rec.id) ? pendings.get(rec.id).after : rec.lastValue;
            if (typeof expected === 'string' && el.value !== expected) return { ok: false, msg: t('extMoved') };
        }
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
            // Extensions save on input, change or blur; change covers most that skip input.
            if (rec.source === 'ext') now.el.dispatchEvent(new Event('change', { bubbles: true }));
        } finally {
            restoring = false;
        }
        baselines.set(rec.id, target);
        if (rec.source === 'ext') {
            // The extension may tidy the text on input (trim etc.); remember what is really there.
            const real = now.el.value;
            if (looksSecret(real)) {
                markSecretField(now.el);
                return { ok: true };
            }
            baselines.set(rec.id, real);
            rec.lastValue = real;
        }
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
/* Chat backups (read-only; import makes a new chat file)              */
/* ------------------------------------------------------------------ */

const BK_LIST_MAX_MS = 60000;
const BK_FILE_MAX_MS = 30000;
const BK_STORE_DIFFS = 500;
const BK_PAGE = 50;

/** Bumped by every chat message event, so stale comparisons can be noticed. */
let chatVersion = 0;

const bk = {
    token: 0,
    chatKey: null,
    ver: -1,
    loading: false,
    stopped: false,
    listError: null,
    items: [], // { file, time, count, status: 'pending'|'match'|'unknown'|'error', gone, changed, diffs }
    query: '',
};

function currentChatIdentity() {
    const c = ctx();
    if (!c) return { none: true };
    if (c.groupId !== undefined && c.groupId !== null && c.groupId !== '') return { group: true };
    const ch = currentCharacter();
    let chatId = '';
    try { chatId = String(c.getCurrentChatId?.() || ''); } catch { chatId = ''; }
    if (!ch || !chatId) return { none: true };
    const integrity = c.chatMetadata?.integrity ? String(c.chatMetadata.integrity) : '';
    return { avatar: ch.avatar, name: ch.name, chatId, integrity, key: `${ch.avatar}|${chatId}|${integrity}` };
}

/** Same rules as the sanitize-filename package SillyTavern uses for backup names. */
function sanitizeLikeServer(s) {
    let out = String(s)
        .replace(/[/?<>\\:*|"]/g, '')
        .replace(/[\x00-\x1f\x80-\x9f]/g, '')
        .replace(/^\.+$/, '')
        .replace(/^(con|prn|aux|nul|com[0-9]|lpt[0-9])(\..*)?$/i, '')
        .replace(/[. ]+$/, '');
    const bytes = new TextEncoder().encode(out);
    if (bytes.length > 255) out = new TextDecoder().decode(bytes.slice(0, 255)).replace(/�+$/, '');
    return out;
}

async function sha8(s) {
    try {
        if (!window.crypto?.subtle) return null;
        const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
        return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 8);
    } catch {
        return null;
    }
}

/** Matcher for this character's backup file names (chat_<key>_<YYYYMMDD-HHMMSS>.jsonl). */
async function backupNameMatcher(avatar) {
    const name = String(avatar).replace('.png', '');
    const base = sanitizeLikeServer(name).replace(/[^a-z0-9]/gi, '_').toLowerCase();
    let keyRe;
    if (/[^\x20-\x7E]/.test(name)) {
        const h = await sha8(name);
        keyRe = h ? escRe(`${base}_${h}`) : `${escRe(base)}_[0-9a-f]{8}`;
    } else {
        keyRe = escRe(base);
    }
    const re = new RegExp(`^chat_${keyRe}_(\\d{8}-\\d{6})\\.jsonl$`);
    return file => {
        const m = re.exec(String(file));
        return m ? m[1] : null;
    };
}

function escRe(s) {
    return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function stampToTime(stamp) {
    const m = /^(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})(\d{2})$/.exec(stamp || '');
    if (!m) return 0;
    return new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]).getTime();
}

function fmtTime(ts) {
    if (!ts) return '?';
    const d = new Date(ts);
    const ko = lang() === 'ko';
    const loc = ko ? 'ko-KR' : 'en-US';
    const hm = d.toLocaleTimeString(loc, ko ? { hour: '2-digit', minute: '2-digit', hour12: false } : { hour: 'numeric', minute: '2-digit' });
    const day = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const diff = Math.round((day(new Date()) - day(d)) / 86400000);
    if (diff === 0) return `${t('today')} ${hm}`;
    if (diff === 1) return `${t('yesterday')} ${hm}`;
    return `${d.toLocaleDateString(loc, { month: 'short', day: 'numeric' })} ${hm}`;
}

async function downloadBackup(file) {
    const res = await fetchWithin('/api/backups/chat/download', {
        method: 'POST',
        headers: ctx().getRequestHeaders(),
        body: JSON.stringify({ name: file }),
        cache: 'no-cache',
    }, BK_FILE_MAX_MS);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
}

function parseChatJsonl(text) {
    let header = null;
    const msgs = [];
    for (const line of String(text).split('\n')) {
        if (!line.trim()) continue;
        let obj;
        try { obj = JSON.parse(line); } catch { continue; }
        if (!obj || typeof obj !== 'object') continue;
        if (!header && !msgs.length && !('mes' in obj)) { header = obj; continue; }
        msgs.push(obj);
    }
    return { header: header || {}, msgs };
}

const msgText = m => String(m?.mes ?? '');
const msgKey = m => `${m?.is_user ? 1 : 0}|${m?.name ?? ''}|${m?.send_date ?? ''}`;
const sameSpeaker = (a, b) => !!a?.is_user === !!b?.is_user && (a?.name ?? '') === (b?.name ?? '');

/**
 * Pairs backup messages with current ones by speaker + send time (message numbers shift after deletes).
 * A message whose send time changed (continue) is paired by position with the next unpaired current message.
 */
function diffBackup(bMsgs, cur) {
    const byKey = new Map();
    cur.forEach((m, i) => {
        const k = msgKey(m);
        if (!byKey.has(k)) byKey.set(k, []);
        byKey.get(k).push(i);
    });
    const bKeys = new Set(bMsgs.map(msgKey));
    const used = new Set();
    const entries = [];
    const status = new Array(bMsgs.length);
    let last = -1, gone = 0, changed = 0;
    bMsgs.forEach((b, j) => {
        let ci = -1;
        const list = byKey.get(msgKey(b));
        while (list && list.length && used.has(list[0])) list.shift();
        if (list && list.length) ci = list.shift();
        if (ci < 0) {
            const cand = last + 1;
            const cm = cur[cand];
            if (cm && !used.has(cand) && !bKeys.has(msgKey(cm)) && sameSpeaker(cm, b)) ci = cand;
        }
        if (ci < 0) {
            gone++;
            status[j] = 'gone';
            entries.push({ type: 'gone', bi: j, ci: -1, name: b.name ?? '', bText: msgText(b), cText: '' });
            return;
        }
        used.add(ci);
        last = ci;
        if (msgText(b) !== msgText(cur[ci])) {
            changed++;
            status[j] = 'changed';
            entries.push({ type: 'changed', bi: j, ci, name: b.name ?? '', bText: msgText(b), cText: msgText(cur[ci]) });
        } else {
            status[j] = 'same';
        }
    });
    return { entries, status, gone, changed, newer: cur.length - used.size };
}

function currentChatMessages() {
    const chat = ctx()?.chat;
    return Array.isArray(chat) ? chat : [];
}

function bkStale(token) {
    return token !== bk.token || currentChatIdentity().key !== bk.chatKey;
}

function bkReset() {
    bk.token++;
    bk.chatKey = null;
    bk.ver = -1;
    bk.loading = false;
    bk.stopped = false;
    bk.listError = null;
    bk.items = [];
}

/** True when both the backup and the open chat have a chat ID and they differ. */
function bkOtherRoom(header, id) {
    const integ = header?.chat_metadata?.integrity ? String(header.chat_metadata.integrity) : '';
    return !!(id.integrity && integ && integ !== id.integrity);
}

/** Compares one backup with the current chat. Integrity decides whether it belongs to this chat. */
function bkSummarize(item, parsed, id) {
    const integ = parsed.header?.chat_metadata?.integrity ? String(parsed.header.chat_metadata.integrity) : '';
    if (bkOtherRoom(parsed.header, id)) {
        item.status = 'other';
        return;
    }
    const d = diffBackup(parsed.msgs, currentChatMessages());
    item.status = id.integrity && integ ? 'match' : 'unknown';
    item.count = parsed.msgs.length;
    item.gone = d.gone;
    item.changed = d.changed;
    item.diffs = d.entries.slice(0, BK_STORE_DIFFS).map(e => ({ bi: e.bi, name: e.name, type: e.type, bText: e.bText }));
}

async function bkLoad({ resume = false } = {}) {
    const id = currentChatIdentity();
    if (!id.key) return;
    if (!resume) {
        bkReset();
        bk.chatKey = id.key;
    }
    const token = bk.token;
    bk.loading = true;
    bk.stopped = false;
    bk.ver = chatVersion;
    bkRefresh();
    try {
        if (!resume) {
            const res = await fetchWithin('/api/backups/chat/get', {
                method: 'POST',
                headers: ctx().getRequestHeaders(),
                cache: 'no-cache',
            }, BK_LIST_MAX_MS);
            if (bkStale(token)) return;
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const list = await res.json();
            if (bkStale(token)) return;
            const match = await backupNameMatcher(id.avatar);
            if (bkStale(token)) return;
            bk.items = (Array.isArray(list) ? list : [])
                .map(info => ({ info, stamp: match(info?.file_name) }))
                .filter(x => x.stamp)
                .map(x => ({
                    file: x.info.file_name,
                    time: stampToTime(x.stamp) || Number(x.info.last_mes) || 0,
                    count: Number(x.info.chat_items) || 0,
                    status: 'pending',
                    gone: 0,
                    changed: 0,
                    diffs: [],
                }))
                .sort((a, b) => b.time - a.time || (a.file < b.file ? 1 : -1));
            bkRefresh();
        }
        for (const item of bk.items) {
            if (item.status !== 'pending') continue;
            if (bkStale(token) || bk.stopped) break;
            try {
                const text = await downloadBackup(item.file);
                if (bkStale(token)) return;
                bkSummarize(item, parseChatJsonl(text), currentChatIdentity());
            } catch (err) {
                if (bkStale(token)) return;
                console.warn(`[${MODULE}] could not read backup ${item.file}`, err);
                item.status = 'error';
            }
            bkRefresh();
        }
    } catch (err) {
        if (bkStale(token)) return;
        console.warn(`[${MODULE}] backup list failed`, err);
        bk.listError = String(err?.name === 'AbortError' ? 'timeout' : (err?.message || err));
    } finally {
        if (token === bk.token) {
            bk.loading = false;
            bkRefresh();
        }
    }
}

function bkVisibleItems() {
    return bk.items.filter(i => i.status !== 'other');
}

function snippet(text, q) {
    const s = String(text).replace(/\s+/g, ' ');
    const i = s.toLowerCase().indexOf(q.toLowerCase());
    if (i < 0) return s.slice(0, 80);
    const start = Math.max(0, i - 30);
    return `${start ? '…' : ''}${s.slice(start, i + q.length + 50)}`;
}

function newUuid() {
    try {
        const u = ctx()?.uuidv4?.();
        if (u) return u;
    } catch { /* ignore */ }
    try {
        if (crypto?.randomUUID) return crypto.randomUUID();
    } catch { /* ignore */ }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, ch => {
        const r = Math.random() * 16 | 0;
        return (ch === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
}

/**
 * Sends a copy of the backup to SillyTavern's chat import, which always writes a new
 * "<name> - <date> imported.jsonl" file. The copy gets a fresh chat ID so it is not mistaken for the original.
 */
async function bkImport(file, expectKey) {
    const id = currentChatIdentity();
    if (id.key !== expectKey) return { moved: true };
    const text = await downloadBackup(file);
    const now = currentChatIdentity();
    if (now.key !== expectKey) return { moved: true };
    const lines = text.split('\n');
    const hi = lines.findIndex(l => l.trim());
    let header = {};
    try { header = JSON.parse(lines[hi]); } catch { header = null; }
    if (!header || typeof header !== 'object' || 'mes' in header) throw new Error('not a chat file');
    if (bkOtherRoom(header, now)) return { other: true };
    header.chat_metadata = { ...(header.chat_metadata && typeof header.chat_metadata === 'object' ? header.chat_metadata : {}), integrity: newUuid() };
    lines[hi] = JSON.stringify(header);
    const c = ctx();
    const fd = new FormData();
    fd.set('file_type', 'jsonl');
    fd.set('avatar', new File([lines.join('\n')], 'takeback_backup.jsonl', { type: 'application/octet-stream' }));
    fd.set('avatar_url', now.avatar);
    fd.set('user_name', c.name1 || 'User');
    fd.set('character_name', c.name2 || now.name || 'Character');
    const res = await fetchWithin('/api/chats/import', {
        method: 'POST',
        body: fd,
        headers: c.getRequestHeaders({ omitContentType: true }),
        cache: 'no-cache',
    }, BK_FILE_MAX_MS);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!data?.res || !Array.isArray(data.fileNames) || !data.fileNames.length) throw new Error('import refused');
    return { ok: true, name: String(data.fileNames[0]).replace(/\.jsonl$/, '') };
}

async function copyText(s) {
    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(s);
            return true;
        }
    } catch { /* fall through */ }
    try {
        const ta = document.createElement('textarea');
        ta.value = s;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;font-size:16px';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, s.length);
        const ok = document.execCommand('copy');
        ta.remove();
        return ok;
    } catch {
        return false;
    }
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
    mode: 'edits', // 'edits' | 'backups'
    bkv: null, // backup compare: { file, time, key, tab, page, data, error }
};

const ICON_SEARCH = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/></svg>';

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

function panelFieldFocused() {
    const ae = document.activeElement;
    return !!ui.panel && !!ae && ui.panel.contains(ae) && ae.matches('input, textarea, select');
}

function placePanel() {
    const p = ui.panel;
    if (!p || p.hidden) return;
    // Keep size and place while typing in the panel; the iPhone keyboard reports wrong sizes mid-animation.
    if (panelFieldFocused()) return;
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
    p.addEventListener('input', onPanelInput);
    // The iPhone keyboard can still report a short screen when it has just closed; measure again a little later.
    p.addEventListener('focusout', () => {
        for (const ms of [350, 800, 1500]) setTimeout(() => { if (!panelFieldFocused()) placePanel(); }, ms);
    });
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
    ui.bkv = null;
}

function isPanelOpen() {
    return !!ui.panel && !ui.panel.hidden;
}

function onHistoryChanged() {
    if (isPanelOpen() && ui.view === 'list' && ui.mode === 'edits') renderPanel();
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
    return `${rec.ownerName} · ${rec.fieldText || t(rec.fieldLabel)}`;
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

    if (ui.view === 'bkCompare') {
        renderBkCompare(token);
        return;
    }
    if (ui.view === 'bkImport') {
        renderBkImport();
        return;
    }

    head.innerHTML = headHtml(t('title'), '');
    const seg = `<div class="tb-seg" role="tablist">${[['edits', 'seg_edits'], ['backups', 'seg_backups']]
        .map(([k, label]) => `<button type="button" role="tab" aria-selected="${ui.mode === k}" class="tb-seg-btn${ui.mode === k ? ' tb-on' : ''}" data-act="mode" data-k="${k}">${esc(t(label))}</button>`).join('')}</div>`;
    if (ui.mode === 'backups') {
        renderBkList(seg, foot);
        return;
    }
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
    ui.body.innerHTML = `${seg}<div class="tb-chips">${chips}</div><div class="tb-list">${items}</div>`;
    foot.innerHTML = `<div class="tb-note">${esc(t('footer'))}</div>`;
}

/* ---------- backup list ---------- */

function renderBkList(seg, foot) {
    const id = currentChatIdentity();
    let top = '';
    if (id.group) top = `<div class="tb-empty">${esc(t('bk_group'))}</div>`;
    else if (!id.key) top = `<div class="tb-empty">${esc(t('bk_noChat'))}</div>`;
    if (top) {
        ui.body.innerHTML = `${seg}${top}`;
        foot.innerHTML = `<div class="tb-note">${esc(t('bk_footer'))}</div>`;
        return;
    }
    const focused = panelFieldFocused();
    ui.body.innerHTML = `${seg}
        <div class="tb-bk-chat"><div class="tb-bk-chat-name">💬 ${esc(id.name)} · ${esc(id.chatId)}</div><div class="tb-bk-chat-sub"></div></div>
        <label class="tb-search">${ICON_SEARCH}<input type="text" class="tb-search-input" data-k="bkQuery" placeholder="${esc(t('bk_search'))}" aria-label="${esc(t('bk_search'))}" autocomplete="off" enterkeyhint="search" value="${esc(bk.query)}"></label>
        <div class="tb-bk-status"></div>
        <div class="tb-list tb-bk-list"></div>`;
    foot.innerHTML = `<div class="tb-note">${esc(t('bk_footer'))}</div>`;
    if (focused) ui.body.querySelector('.tb-search-input')?.focus({ preventScroll: true });
    if (bk.chatKey !== id.key) {
        bkLoad();
        return;
    }
    bkRefresh();
}

/** Updates only the parts of the backup list that change while loading, so the search field keeps focus. */
function bkRefresh() {
    if (!isPanelOpen() || ui.view !== 'list' || ui.mode !== 'backups' || !ui.body) return;
    const listEl = ui.body.querySelector('.tb-bk-list');
    const statusEl = ui.body.querySelector('.tb-bk-status');
    const subEl = ui.body.querySelector('.tb-bk-chat-sub');
    if (!listEl || !statusEl) return;
    const items = bkVisibleItems();
    const done = bk.items.filter(i => i.status !== 'pending').length;
    const total = bk.items.length;
    const q = bk.query.trim();

    if (subEl) {
        subEl.textContent = bk.loading && done < total
            ? t('bk_checking', { n: total })
            : t('bk_chatSub', { n: items.filter(i => i.status !== 'error').length, m: currentChatMessages().length });
    }

    let status = '';
    if (bk.listError) {
        status = `<div class="tb-warn">${ICON_WARN}<div class="tb-warn-body">${esc(t('bk_listFail', { msg: bk.listError }))}</div></div>`;
    } else if (bk.loading && total) {
        status = `<div class="tb-bk-progress"><span>${esc(t('bk_loading', { i: done, n: total }))}</span><button type="button" class="tb-btn tb-small" data-act="bkStop">${esc(t('bk_stop'))}</button></div>`;
    } else if (bk.loading) {
        status = `<div class="tb-bk-progress"><span>${esc(t('bk_loadingOne'))}</span></div>`;
    } else if (bk.stopped && done < total) {
        status = `<div class="tb-bk-progress"><span>${esc(t('bk_stopped', { i: done, n: total }))}</span><button type="button" class="tb-btn tb-small" data-act="bkResume">${esc(t('bk_resume'))}</button></div>`;
    } else if (bk.ver !== chatVersion && done) {
        status = `<div class="tb-bk-progress"><span>${esc(t('bk_stale'))}</span><button type="button" class="tb-btn tb-small" data-act="bkReload">${esc(t('bk_reload'))}</button></div>`;
    }
    if (items.some(i => i.status === 'unknown')) status += `<div class="tb-note">⚠️ ${esc(t('bk_unknownHint'))}</div>`;
    statusEl.innerHTML = status;

    let shown = items;
    const ql = q.toLowerCase();
    const hits = new Map();
    if (q) {
        shown = [];
        for (const it of items) {
            const hit = (it.diffs || []).find(d => d.bText.toLowerCase().includes(ql));
            if (hit) { shown.push(it); hits.set(it, hit); }
        }
    }

    if (!shown.length) {
        let msg = '';
        if (q) msg = bk.loading ? t('bk_searching') : t('bk_noMatch', { q });
        else if (!bk.loading && !bk.listError) msg = t('bk_none');
        listEl.innerHTML = msg ? `<div class="tb-empty">${esc(msg)}</div>` : '';
        return;
    }
    listEl.innerHTML = shown.map(it => {
        let sub, cls = '';
        if (it.status === 'pending') { sub = t('bk_pending'); cls = ' tb-dim'; }
        else if (it.status === 'error') { sub = t('bk_readError'); cls = ' tb-dim'; }
        else if (!it.gone && !it.changed) { sub = t('bk_same'); cls = ' tb-dim'; }
        else {
            sub = [it.gone ? t('bk_gone', { n: it.gone }) : '', it.changed ? t('bk_changed', { n: it.changed }) : ''].filter(Boolean).join(' · ');
            cls = it.gone ? ' tb-bk-gone' : ' tb-bk-changed';
        }
        const hit = hits.get(it);
        const unknown = it.status === 'unknown' ? `<span class="tb-tag tb-tag-unknown">${esc(t('bk_unknownRoom'))}</span>` : '';
        return `<button type="button" class="tb-item" data-act="bkOpen" data-file="${esc(it.file)}">
            <span class="tb-item-main">
                <span class="tb-item-title"><span class="tb-bk-time">${esc(fmtTime(it.time))}</span> <span class="tb-bk-count">${esc(t(it.count === 1 ? 'bk_msgs1' : 'bk_msgs', { n: it.count }))}</span> ${unknown}</span>
                <span class="tb-item-sub${cls}">${esc(sub)}</span>
                ${hit ? `<span class="tb-item-sub tb-bk-hit">🔎 #${hit.bi} ${esc(hit.name)}: ${esc(snippet(hit.bText, q))}</span>` : ''}
            </span>
            <span class="tb-chev">${ICON_NEXT}</span></button>`;
    }).join('');
}

/* ---------- backup compare ---------- */

async function openBkCompare(file) {
    const item = bk.items.find(i => i.file === file);
    ui.bkv = { file, time: item?.time || 0, key: bk.chatKey, tab: bk.query.trim() ? 'found' : 'diff', page: 1, data: null, error: null };
    ui.view = 'bkCompare';
    renderPanel();
    const v = ui.bkv;
    try {
        const text = await downloadBackup(file);
        if (ui.bkv !== v) return;
        if (currentChatIdentity().key !== v.key) { v.error = t('bk_chatMoved'); }
        else {
            const parsed = parseChatJsonl(text);
            if (bkOtherRoom(parsed.header, currentChatIdentity())) {
                v.error = t('bk_otherRoom');
                if (item) item.status = 'other';
            } else {
                const cur = currentChatMessages();
                v.data = { msgs: parsed.msgs, diff: diffBackup(parsed.msgs, cur), curLen: cur.length };
                if (item && item.status !== 'other') bkSummarize(item, parsed, currentChatIdentity());
            }
        }
    } catch (err) {
        if (ui.bkv !== v) return;
        v.error = t('bk_importFail', { msg: err?.name === 'AbortError' ? 'timeout' : (err?.message || String(err)) });
    }
    if (ui.bkv === v && isPanelOpen() && ui.view === 'bkCompare') renderPanel();
}

function msgCard(type, bi, name, bText, cText) {
    const tag = type === 'gone' ? `<span class="tb-tag tb-tag-gone">${esc(t('tag_gone'))}</span>`
        : type === 'changed' ? `<span class="tb-tag tb-tag-changed">${esc(t('tag_changed'))}</span>`
        : `<span class="tb-tag tb-tag-same">${esc(t('tag_same'))}</span>`;
    let body;
    if (type === 'changed') {
        const w = wordDiff(cText, bText);
        body = `<div class="tb-box tb-msg-box"><div class="tb-msg-label">${esc(t('bk_nowLabel'))}</div><div class="tb-msg-text">${w.cur}</div>`
            + `<div class="tb-msg-label tb-msg-label2">${esc(t('bk_bkLabel'))}</div><div class="tb-msg-text">${w.tgt}</div></div>`;
    } else if (type === 'gone') {
        body = `<div class="tb-box tb-msg-box"><div class="tb-msg-text"><ins class="tb-ins">${esc(bText) || '&nbsp;'}</ins></div></div>`;
    } else {
        body = `<div class="tb-box tb-msg-box"><div class="tb-msg-text">${esc(bText) || `<span class="tb-muted">${esc(t('emptyText'))}</span>`}</div></div>`;
    }
    return `<div class="tb-msg">
        <div class="tb-msg-head">${tag}<span class="tb-msg-name">#${bi} ${esc(name)}</span><span class="tb-grow"></span>
        <button type="button" class="tb-btn tb-small" data-act="bkCopy" data-bi="${bi}">${esc(t('bk_copy'))}</button></div>
        ${body}</div>`;
}

function renderBkCompare(token) {
    const p = ui.panel;
    const head = p.querySelector('.tb-head');
    const foot = p.querySelector('.tb-foot');
    const v = ui.bkv;
    if (!v) { ui.view = 'list'; renderPanel(); return; }
    const d = v.data;
    head.innerHTML = headHtml(t('bk_title', { time: fmtTime(v.time) }), d ? t('bk_titleSub', { n: d.msgs.length, m: d.curLen }) : '', { back: true, gear: false });
    foot.innerHTML = `<div class="tb-note">${esc(t('bk_viewNote'))}</div>
        <div class="tb-actions"><span class="tb-grow"></span>
        <button type="button" class="tb-btn" data-act="back">${esc(t('close'))}</button>
        <button type="button" class="tb-btn tb-primary" data-act="bkImportAsk"${d ? '' : ' disabled'}>${esc(t('bk_import'))}</button></div>`;
    if (v.error) { ui.body.innerHTML = `<div class="tb-warn">${ICON_WARN}<div class="tb-warn-body">${esc(v.error)}</div></div>`; return; }
    if (!d) { ui.body.innerHTML = `<div class="tb-empty">${esc(t('bk_loadingOne'))}</div>`; return; }

    const q = bk.query.trim();
    const ql = q.toLowerCase();
    const found = q ? d.msgs.map((m, i) => i).filter(i => msgText(d.msgs[i]).toLowerCase().includes(ql)) : [];
    if (v.tab === 'found' && !q) v.tab = 'diff';
    const chip = (k, label) => `<button type="button" class="tb-chip${v.tab === k ? ' tb-on' : ''}" data-act="bkTab" data-k="${k}">${esc(label)}</button>`;
    const chips = `<div class="tb-chips">${chip('diff', t('bk_onlyDiff', { n: d.diff.entries.length }))}${chip('all', t('bk_all'))}${q ? chip('found', t('bk_found', { n: found.length })) : ''}</div>`;

    let indices;
    if (v.tab === 'all') indices = d.msgs.map((m, i) => i);
    else if (v.tab === 'found') indices = found;
    else indices = d.diff.entries.map(e => e.bi);
    const byBi = new Map(d.diff.entries.map(e => [e.bi, e]));
    const shown = indices.slice(0, v.page * BK_PAGE);
    let html = shown.map(bi => {
        const e = byBi.get(bi);
        const m = d.msgs[bi];
        return msgCard(e ? e.type : 'same', bi, m?.name ?? '', msgText(m), e?.cText ?? '');
    }).join('');
    if (!indices.length) html = `<div class="tb-empty">${esc(v.tab === 'diff' ? t('bk_noDiff') : t('bk_foundNone', { q }))}</div>`;
    if (indices.length > shown.length) html += `<button type="button" class="tb-btn tb-small tb-more" data-act="bkMore">${esc(t('bk_more'))} (${shown.length}/${indices.length})</button>`;
    const newer = d.diff.newer > 0 && v.tab !== 'found' ? `<div class="tb-note">${esc(t('bk_newer', { n: d.diff.newer }))}</div>` : '';
    ui.body.innerHTML = `${chips}<div class="tb-msgs">${html}</div>${newer}`;
}

function renderBkImport() {
    const p = ui.panel;
    const head = p.querySelector('.tb-head');
    const foot = p.querySelector('.tb-foot');
    const v = ui.bkv;
    if (!v?.data) { ui.view = 'list'; renderPanel(); return; }
    head.innerHTML = headHtml(t('bk_importTitle'), '', { back: true, gear: false });
    ui.body.innerHTML = `<div class="tb-confirm">
        <div>${esc(t('bk_importL1', { time: fmtTime(v.time), n: v.data.msgs.length }))}</div>
        <div>${esc(t('bk_importL2'))}</div>
        <div>${esc(t('bk_importL3'))}</div></div>`;
    foot.innerHTML = `<div class="tb-actions"><span class="tb-grow"></span>
        <button type="button" class="tb-btn" data-act="bkImportCancel">${esc(t('cancel'))}</button>
        <button type="button" class="tb-btn tb-primary" data-act="bkImportGo">${esc(t('bk_import'))}</button></div>`;
}

function onPanelInput(e) {
    const el = e.target;
    if (!(el instanceof HTMLInputElement) || el.dataset.k !== 'bkQuery') return;
    bk.query = el.value;
    bkRefresh();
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
    if (rec.source === 'ext' && (now.secret || rec.steps.some(st => looksSecret(st.value)))) {
        // Never show a key, not even an older version of the field.
        forgetExtField(rec.id);
        ui.body.innerHTML = `<div class="tb-warn">${ICON_WARN}<div><div class="tb-warn-body">${esc(t('extSecret'))}</div></div></div>`;
        foot.innerHTML = `<div class="tb-actions"><span class="tb-grow"></span><button type="button" class="tb-btn" data-act="back">${esc(t('back'))}</button></div>`;
        return;
    }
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
        : rec.source === 'ext' ? `${t('keepNote')} ${t('extHint')}`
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
    if (act === 'bkCopy') {
        // Copy before any await so iPhone still counts it as part of the tap.
        const m = ui.bkv?.data?.msgs?.[Number(btn.dataset.bi)];
        if (m) copyText(msgText(m)).then(ok => toast(ok ? 'success' : 'warning', t(ok ? 'bk_copied' : 'bk_copyFail')));
        return;
    }
    if (ui.busy) return;
    if (act === 'settings') { ui.prevView = ui.view; ui.view = 'settings'; return renderPanel(); }
    if (act === 'back') {
        if (ui.view === 'settings') ui.view = ui.prevView === 'settings' ? 'list' : ui.prevView;
        else if (ui.view === 'bkImport') ui.view = 'bkCompare';
        else { ui.view = 'list'; ui.bkv = null; }
        ui.warn = false;
        return renderPanel();
    }
    if (act === 'mode') { ui.mode = btn.dataset.k === 'backups' ? 'backups' : 'edits'; return renderPanel(); }
    if (act === 'bkOpen') return openBkCompare(btn.dataset.file);
    if (act === 'bkStop') { bk.stopped = true; return bkRefresh(); }
    if (act === 'bkResume') return currentChatIdentity().key === bk.chatKey ? bkLoad({ resume: true }) : bkLoad();
    if (act === 'bkReload') return bkLoad();
    if (act === 'bkTab') { if (ui.bkv) { ui.bkv.tab = btn.dataset.k; ui.bkv.page = 1; } return renderPanel(); }
    if (act === 'bkMore') { if (ui.bkv) ui.bkv.page++; return renderPanel(); }
    if (act === 'bkImportAsk') { if (ui.bkv?.data) ui.view = 'bkImport'; return renderPanel(); }
    if (act === 'bkImportCancel') { ui.view = 'bkCompare'; return renderPanel(); }
    if (act === 'bkImportGo') {
        const v = ui.bkv;
        if (!v?.data) return;
        ui.busy = true;
        ui.panel.classList.add('tb-busy');
        btn.disabled = true;
        btn.textContent = t('waiting');
        try {
            const res = await bkImport(v.file, v.key);
            if (res.moved || res.other) {
                toast('warning', t(res.other ? 'bk_otherRoom' : 'bk_chatMoved'));
                ui.view = 'list';
                ui.bkv = null;
            } else {
                toast('success', t('bk_imported', { name: res.name }));
                ui.view = 'bkCompare';
            }
        } catch (err) {
            console.error(`[${MODULE}] backup import failed`, err);
            toast('error', t('bk_importFail', { msg: err?.name === 'AbortError' ? 'timeout' : (err?.message || String(err)) }));
            ui.view = 'bkCompare';
        } finally {
            ui.busy = false;
            ui.panel.classList.remove('tb-busy');
            if (isPanelOpen()) renderPanel();
        }
        return;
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
    if (rec.source === 'ext') return t('undoneExt');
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
        <div class="tb-row tb-row-col"><div class="tb-row-name">${esc(t('set_sources'))}</div><div class="tb-checks">${sources}</div><div class="tb-row-desc">${esc(t('extKeyNote'))}</div></div>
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
    if (ev.CHAT_CHANGED) es.on(ev.CHAT_CHANGED, () => {
        commitAllPending();
        queuePlace();
        chatVersion++;
        // Backups belong to one chat; drop them (and stop any reading) when another chat opens.
        bkReset();
        if (isPanelOpen() && (ui.view === 'bkCompare' || ui.view === 'bkImport')) { ui.view = 'list'; ui.bkv = null; }
        if (isPanelOpen() && ui.view === 'list' && ui.mode === 'backups') renderPanel();
    });
    const bump = () => {
        chatVersion++;
        bkRefresh();
    };
    for (const name of ['MESSAGE_SENT', 'MESSAGE_RECEIVED', 'MESSAGE_EDITED', 'MESSAGE_UPDATED', 'MESSAGE_DELETED', 'MESSAGE_SWIPED']) {
        if (ev[name]) es.on(ev[name], bump);
    }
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
    watchPasswordFields();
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
