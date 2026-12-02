# Takeback

Undo for character cards, lorebooks and other editor fields in SillyTavern, plus a viewer for SillyTavern's chat backups.

SillyTavern saves character cards and lorebooks as you type, so a mistaken edit is permanent the moment you make it. Takeback quietly remembers what each field looked like before you changed it, shows the old and new text side by side, and puts the old version back when you ask.

[한국어 설명은 아래에 있어요](#한국어)

## Features

- **Recent changes list** — open it from the floating ↶ button or the wand menu. Filter by cards, lorebooks, or persona & more.
- **Compare before undoing** — "Now" and "Undo to" are shown together (stacked on phones, side by side on PC). Removed text is red with a strike-through, returning text is green. Only the changed part and a couple of lines around it are shown; tap **Show all** for the whole text.
- **Several steps per field** — pick "1 back", "2 back", and so on (5–30 steps, default 10).
- **Undo is reversible** — the text you are replacing is added to the list, so you can go back to it.
- **Deleted lorebook entries** can be restored.
- **Safety check** — right before undoing, Takeback checks that the same character / lorebook entry is still open and that the text has not changed since the preview. If anything differs it stops and tells you.
- **Chat backups** — the **Chat backups** tab lists the backups SillyTavern already keeps for the open chat, newest first, with what differs from the chat now (messages that are gone, messages whose text is different).
  - Open a backup to compare it with the chat. Each message has a **Copy** button.
  - **Search text** finds the backups that still have a deleted or changed message.
  - **Import as new chat** loads the backup as a separate new chat. The current chat is never changed. To fix the current chat, check the backup and edit the chat yourself.

## Chat backups

SillyTavern writes a backup of a chat to the server when it saves the chat. Takeback only reads these backups.

- Only backups of the open chat are shown. Backups are matched by the chat's ID; backups without an ID (older chats) are marked **Chat unknown** and may belong to another chat of the same character.
- Messages are matched by speaker and send time, so deleted messages in the middle do not shift the comparison. Only the selected swipe of each message is compared.
- **Import as new chat** sends a copy of the backup to SillyTavern's chat import, which creates a new chat file (`… imported`). The copy gets a new chat ID so it is not mistaken for the original chat.
- By default SillyTavern keeps the latest 50 backups per character, shared by all chats of that character, and makes at most one backup every few seconds. Older states may already be gone. The number can be changed in SillyTavern's `config.yaml` (`backups.common.numberOfBackups`).
- Group chats are not supported yet.

### What is tracked

| Where | Fields |
| --- | --- |
| Character card | Description, Personality, Scenario, First message, Examples of dialogue, Creator's notes, Main prompt, Post-history instructions, Character's note, Tags, Creator, Version |
| Lorebook | Entry content, Title/Memo, Keywords, Secondary keywords, deleted entries |
| Persona | Description |
| Author's Note | Character Author's Note, Default Author's Note |
| Preset | Prompts in the prompt manager edit form (press **Save** in the prompt editor afterwards) |
| Extensions tab | Text fields in other extensions' settings (fields that look like API keys or passwords are skipped) |

### Not tracked

- Chat messages and the per-chat Author's Note. Takeback never calls chat saving itself. (Use the **Chat backups** tab to look at earlier versions of a chat.)
- Regex scripts and Quick Replies (their editors are modal popups).
- Alternate greetings.
- Checkboxes, dropdowns and sliders in extension settings, and windows that extensions open on their own.

## How it saves

- History is kept **in memory only**. It is never written to a file, the server or SillyTavern's settings. Reloading the page clears it. On iPhone, Safari may reload a tab in the background, which also clears it.
- Undoing a character card, persona or Author's Note field puts the old text back into the field and lets SillyTavern save it the same way it does when you type.
- Undoing a lorebook change waits until nothing is waiting to be saved for that lorebook, writes it straight to the server (SillyTavern's own pending saves are left alone), and refreshes the editor. The lorebook editor is locked for that moment. If the server refuses, nothing is changed and the history stays.
- Takeback stores only its own settings (language, steps, button position, what to track).

## Install

In SillyTavern open **Extensions → Install extension** and paste:

```
https://github.com/Near7707/Takeback
```

## Settings

The ⚙ button inside the Takeback window has quick settings. Everything is also in the Extensions panel under **Takeback**.

- Language: Auto (follows SillyTavern) / English / 한국어
- Steps to keep per field
- Floating button on/off, reset position (phone and PC remember positions separately)
- What to track

## Known limits

- Lorebook entries restored after deletion keep their content and settings, but extra card-format data kept for lorebooks embedded in a character card is not restored.
- After a lorebook undo the editor is refreshed, so open entries collapse.
- If keywords are edited in the tag-style key box, the change is recorded once the lorebook has been saved (about a second later).
- Card, persona and Author's Note undos are saved by SillyTavern about a second later, like normal typing. Switching characters or closing the page right after undoing can drop that save. Takeback shows a reminder when you undo.
- When an entry is deleted, its earlier edit history is cleared (the entry number can be reused by a new entry). The deleted entry itself can still be restored.
- Prompt history is kept per preset; switch back to the same preset to undo it.
- Each extension saves its settings in its own way. Takeback puts the old text back and tells the extension the field changed; a few extensions may not pick that up, so check the setting after undoing.
- Fields that look like API keys or passwords (by name, or because the text contains something key-like) are skipped, so they cannot be undone. Keep your own copy of keys. Detection is not perfect (for example a short password in a plain text field with no hint), so such text may rarely show in the compare screen until the page reloads. Take care when sharing your screen or taking screenshots, or turn off **Extension** under "Track" in Takeback's settings. A field whose example text looks like a key may be skipped too.
- If an extension field now shows different text than Takeback last saw (for example the extension switched chat, character or set), Takeback will not undo it, and its older history for that field is dropped once you edit it there. Fields that change with the open chat or character (Summarize's current summary, Image Generation's character prompts, Character Expressions' folder override, the per-character voice instructions of OpenAI TTS) and Quick Reply sets are not tracked.
- If an extension fills a field by itself without you typing in it, Takeback records that as an edit. If an extension uses one field for several chats or characters and switches it this way, an undo can go to the wrong chat or character. The compare screen always shows what will be written, so check it before undoing.
- Some extensions tidy a field after you leave it (for example removing spaces at the end). Takeback then sees different text and drops that field's history the next time you edit it.
- Extension fields without an id are remembered by the field itself. If the extension redraws its settings, Takeback picks up the new field only when it is in the same place, has the same label and still shows the same text. Fields that share a label with another field in the same extension are not picked up.
- If another extension saves the same lorebook at the exact moment Takeback writes it, one of the two saves can win. SillyTavern itself has the same limit.
- A lorebook undo waits until SillyTavern's copy matches the file on the server, but it cannot see a save request that is still travelling over the network. If an older save from SillyTavern arrives after the undo, it can overwrite it. SillyTavern's own saves have the same limit.
- While an undo is saving, the lorebook editor is locked, but the enlarged text editor (opened with the expand button) is a separate window and is not locked. Avoid typing in it until the undo finishes.
- If the connection drops while saving, Takeback checks the server again. If it still cannot tell whether the save went through, it asks you to reload the page before editing that lorebook.
- Reading many backups of a long chat takes time and data on a phone. Backups are read one at a time, newest first, and you can stop.
- A chat imported from a backup also carries the data other extensions had stored in that chat (translations, summaries and so on). SillyTavern's own backup restore does the same.
- Chats that were imported before (for example with SillyTavern's own backup restore) may share the original chat's ID, so their backups can show up together.
- The backup compare pairs messages by speaker and send time. If you delete a message and then continue the next one from the same speaker, the compare can pair them the wrong way round (one shown as changed, the other as missing). Both texts are still shown and can be copied.

Tested with SillyTavern 1.19.1.

---

## 한국어

실리태번에서 캐릭터 카드·로어북 등을 고친 것을 되돌리고, 실리태번의 채팅 백업을 찾아보는 확장이에요.

실리태번은 카드와 로어북을 입력하는 즉시 저장해서, 잘못 고치면 바로 그대로 남아요. Takeback은 고치기 전 내용을 조용히 기억해 두었다가, 옛 글과 지금 글을 나란히 보여 주고 원하면 되돌려 줘요.

### 기능

- **최근 바뀐 것 목록** — 떠 있는 ↶ 버튼이나 마법봉 메뉴에서 열어요. 카드 / 로어북 / 페르소나·기타로 나눠 볼 수 있어요.
- **되돌리기 전 비교** — "지금"과 "되돌릴 내용"을 함께 보여 줘요(폰은 위아래, PC는 좌우). 사라질 글은 빨간 취소선, 돌아올 글은 초록이에요. 바뀐 곳과 앞뒤 몇 줄만 보여 주고, **전체 보기**로 다 펼칠 수 있어요.
- **칸마다 여러 단계** — "1번 전", "2번 전"… 중에 골라요(5~30단계, 기본 10).
- **되돌린 것도 다시 되돌리기** — 되돌리기 전 내용도 목록에 남아요.
- **지운 로어북 항목 복구**
- **안전 확인** — 되돌리기 직전에 같은 캐릭터·같은 로어북 항목인지, 미리보기 뒤에 내용이 또 바뀌지 않았는지 확인하고, 다르면 멈추고 알려 줘요.
- **채팅 백업** — **채팅 백업** 탭에서 실리태번이 이미 남겨 둔 지금 채팅방의 백업을 최신순으로 보여 주고, 지금 채팅과 다른 점(사라진 메시지, 글이 다른 메시지)을 알려 줘요.
  - 백업을 누르면 지금 채팅과 비교해요. 메시지마다 **복사** 버튼이 있어요.
  - **글로 찾기**로 지운 메시지·고친 메시지가 남아 있는 백업을 찾아요.
  - **새 채팅으로 가져오기**는 백업본을 새 채팅으로 따로 불러와요. 지금 채팅은 절대 바뀌지 않아요. 지금 채팅을 고치고 싶으면 백업을 확인한 뒤 채팅에서 직접 고쳐 주세요.

### 채팅 백업

실리태번은 채팅을 저장할 때 서버에 백업을 남겨요. Takeback은 이 백업을 읽기만 해요.

- 지금 열린 채팅방의 백업만 보여 줘요. 채팅방 번호로 구분하고, 번호가 없는 옛 백업은 **방 구분 안 됨**으로 표시해요(같은 캐릭터의 다른 채팅방 백업일 수 있어요).
- 메시지는 말한 사람과 보낸 시각으로 짝을 맞춰서, 중간 메시지를 지워도 비교가 밀리지 않아요. 스와이프는 지금 고른 답만 비교해요.
- **새 채팅으로 가져오기**는 백업 사본을 실리태번의 채팅 가져오기로 보내서 새 채팅 파일(`… imported`)을 만들어요. 원래 채팅방과 헷갈리지 않게 사본에는 새 채팅방 번호를 넣어요.
- 실리태번은 기본으로 캐릭터마다 최근 백업 50개만 남기고(그 캐릭터의 모든 채팅방이 같이 씀), 몇 초에 한 번까지만 백업을 만들어요. 오래된 상태는 이미 지워졌을 수 있어요. 개수는 실리태번 `config.yaml`의 `backups.common.numberOfBackups`에서 바꿀 수 있어요.
- 그룹 채팅은 아직 지원하지 않아요.

### 기록하는 곳

| 어디 | 칸 |
| --- | --- |
| 캐릭터 카드 | 설명, 성격, 시나리오, 첫 인사, 대화 예시, 제작자 노트, 메인 프롬프트, 기록 후 지시, 캐릭터 노트, 태그, 제작자, 버전 |
| 로어북 | 항목 내용, 제목/메모, 키워드, 보조 키워드, 삭제된 항목 |
| 페르소나 | 설명 |
| 작가 노트 | 캐릭터 작가 노트, 기본 작가 노트 |
| 프리셋 | 프롬프트 관리자 편집 창의 프롬프트 (되돌린 뒤 편집 창에서 **저장**을 눌러야 적용돼요) |
| 확장 탭 | 다른 확장 설정의 글 칸 (API 키·비밀번호처럼 보이는 칸은 기록하지 않아요) |

### 기록하지 않는 것

- 채팅 메시지, 채팅방별 작가 노트 (Takeback은 채팅 저장을 직접 부르지 않아요. 채팅의 예전 모습은 **채팅 백업** 탭에서 볼 수 있어요)
- 정규식, 퀵 리플라이 (편집 창이 다른 화면을 막는 팝업이라서)
- 추가 첫 인사(Alternate greetings)
- 확장 설정의 체크칸·드롭다운·슬라이더, 확장이 따로 띄우는 창

### 저장 방식

- 기록은 **메모리에만** 있어요. 파일·서버·실리태번 설정에는 저장하지 않아요. 새로고침하면 사라져요. 아이폰은 사파리가 탭을 저절로 새로고침할 때도 있어요.
- 카드·페르소나·작가 노트는 옛 글을 칸에 다시 넣고, 저장은 실리태번이 입력할 때와 똑같이 해요.
- 로어북은 그 로어북에 저장 대기 중인 것이 없어질 때까지 기다린 뒤 서버에 직접 저장하고(실리태번이 예약해 둔 다른 저장은 건드리지 않아요) 편집 화면을 새로 그려요. 저장하는 순간에는 로어북 편집 화면을 잠깐 잠가요. 서버가 거절하면 아무것도 바뀌지 않고 기록도 그대로 남아요.
- Takeback이 따로 저장하는 건 자기 설정(언어, 단계 수, 버튼 위치, 기록할 곳)뿐이에요.

### 설치

실리태번 **확장 → 확장 설치**에 아래 주소를 넣어요.

```
https://github.com/Near7707/Takeback
```

### 알려진 한계

- 삭제 뒤 복구한 로어북 항목은 내용과 설정은 돌아오지만, 캐릭터 카드에 들어 있는 로어북의 카드 형식 추가 정보는 돌아오지 않아요.
- 로어북을 되돌리면 편집 화면을 새로 그려서 펼쳐 둔 항목이 접혀요.
- 태그 모양 키워드 칸에서 고친 키워드는 로어북이 저장된 뒤(약 1초 뒤)에 기록돼요.
- 카드·페르소나·작가 노트를 되돌리면 실리태번이 평소 입력처럼 약 1초 뒤에 저장해요. 되돌린 직후 바로 다른 캐릭터로 넘어가거나 창을 닫으면 저장이 빠질 수 있어서, 되돌릴 때 안내를 띄워요.
- 로어북 항목을 지우면 그 항목의 이전 수정 기록은 지워져요(새 항목이 같은 번호를 다시 쓸 수 있어서). 지운 항목 자체는 복구할 수 있어요.
- 프롬프트 기록은 프리셋마다 따로예요. 되돌리려면 같은 프리셋으로 돌아가야 해요.
- 확장마다 설정을 저장하는 방식이 달라요. Takeback은 옛 글을 칸에 넣고 "바뀌었다"고 알려 주는데, 일부 확장은 이걸 받지 못할 수 있어요. 되돌린 뒤 설정에 잘 들어갔는지 확인해 주세요.
- API 키·비밀번호처럼 보이는 칸(칸 이름이나 글 내용으로 판단)은 건너뛰어서 되돌릴 수 없어요. 키는 따로 보관해 주세요. 완벽하게 가려내지는 못해서(힌트 없는 칸의 짧은 비밀번호 등) 새로고침 전까지 비교 화면에 드물게 보일 수 있어요. 화면을 공유하거나 캡처할 때는 주의해 주세요. 원하면 Takeback 설정의 "기록할 곳"에서 **확장**을 끌 수 있어요. 예시 글이 키처럼 생긴 칸도 빠질 수 있어요.
- 확장 칸의 글이 Takeback이 마지막으로 본 글과 다르면(확장이 채팅방·캐릭터·세트를 바꿨을 때 등) 되돌리지 않고, 그 칸을 다시 고치면 옛 기록은 버려요. 채팅방·캐릭터마다 바뀌는 칸(채팅 요약의 현재 요약, 이미지 생성의 캐릭터 프롬프트, 감정 표현의 폴더 덮어쓰기, OpenAI TTS의 캐릭터별 목소리 지시)과 빠른 답장 세트는 기록하지 않아요.
- 확장이 사용자가 입력하지 않았는데 칸을 스스로 채우면, Takeback은 그것도 수정으로 기록해요. 한 칸을 여러 채팅방·캐릭터에 같이 쓰는 확장이 이렇게 칸을 바꾸면, 되돌리기가 다른 채팅방·캐릭터에 들어갈 수 있어요. 비교 화면에 들어갈 글이 그대로 보이니 되돌리기 전에 확인해 주세요.
- 칸을 떠난 뒤 글을 다듬는 확장(끝 공백 지우기 등)은 Takeback이 다른 글로 보게 돼서, 그 칸을 다시 고치면 옛 기록을 버려요.
- 이름표(id)가 없는 확장 칸은 그 칸 자체로 기억해요. 확장이 설정 화면을 새로 그리면, 같은 자리·같은 칸 이름에 글도 같을 때만 이어서 되돌려요. 같은 확장 안에 이름이 같은 칸이 또 있으면 이어받지 않아요.
- 다른 확장이 Takeback과 정확히 같은 순간에 같은 로어북을 저장하면 둘 중 하나만 남을 수 있어요. 실리태번 자체도 같은 한계가 있어요.
- 로어북을 되돌릴 때 실리태번이 들고 있는 내용과 서버 파일이 같아질 때까지 기다리지만, 아직 네트워크를 지나가는 중인 저장 요청은 알 수 없어요. 실리태번의 예전 저장 요청이 되돌린 뒤에 늦게 도착하면 되돌린 내용을 덮을 수 있어요. 실리태번 자체 저장도 같은 한계가 있어요.
- 되돌리기를 저장하는 동안 로어북 편집 화면은 잠기지만, 확대 버튼으로 연 큰 편집 창은 따로 떠 있는 창이라 잠기지 않아요. 저장이 끝날 때까지 그 창에는 입력하지 마세요.
- 저장 중에 연결이 끊기면 서버를 한 번 더 확인해요. 그래도 저장됐는지 알 수 없으면, 그 로어북을 고치기 전에 페이지를 새로고침하라고 안내해요.
- 긴 채팅의 백업을 많이 읽으면 폰에서 시간과 데이터가 들어요. 최신 것부터 하나씩 읽고, 중간에 멈출 수 있어요.
- 백업에서 가져온 채팅에는 다른 확장이 그 채팅에 저장해 둔 데이터(번역·요약 등)도 같이 들어가요. 실리태번의 백업 복구도 같아요.
- 예전에 가져온 채팅(실리태번 백업 복구 등)은 원래 채팅방과 번호가 같을 수 있어서, 백업이 같이 보일 수 있어요.
- 백업 비교는 말한 사람과 보낸 시각으로 메시지 짝을 맞춰요. 같은 캐릭터 답이 연달아 있을 때 앞 메시지를 지우고 뒤 메시지를 이어쓰면, 짝이 바뀌어 보일 수 있어요(하나는 "글이 다름", 하나는 "사라짐"). 두 글은 모두 보이고 복사할 수 있어요.

실리태번 1.19.1에서 시험했어요.
