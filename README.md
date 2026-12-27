# chess

Играть: https://borodatijperesvet.github.io/chess/

«Бой за клетку»: шахматы, где взятие решает бой на арене в реальном времени.
Игра в `index.html`, картинки фигур в `pieces/`, сборка не нужна: откройте `index.html` в браузере.

Параметры фигур лежат в таблице `U`, сложность в `SKILL` (начало скрипта в `index.html`).
Приёмы фигур в `SK`, награды и цены прокачки в `E`, достижения в `ACH`.

Все проверки: `npm install && npx playwright install chromium && npm test`. На GitHub они запускаются при каждом пуше.

По отдельности:

- `node tools/smoke.js`: ходы, бой с клавиатуры, экран телефона
- `node tools/games.js`: партии компьютера с самим собой
- `node tools/difficulty.js`: победы слабого игрока на каждой сложности
- `node tools/odds.js`: таблица шансов; с аргументом `write` обновляет её в `index.html`
- `node tools/economy.js 0|1|2`: доход за партию и польза прокачки на выбранной сложности
- `node tools/cabinet.js`: личный кабинет, покупки и сохранение профиля
- `node tools/campaign.js`: проходимость уровней кампании
- `node tools/board.js`: точки силы, заклинания, задания дня, тренировка
- `node tools/bot.js 2 0`: турнир бота на доске, уровни 0–2 или `r` (случайные ходы)

Новые фигуры с зелёного фона вырезает `tools/cut.py`, облики перекрашивает `tools/skins.py`.
Уровни кампании лежат в `CAMP`, арены в `arenaOf`, вторые приёмы в `SK2`.
Игра по сети: `net.js`, правила базы `firebase/database.rules.json`, подключение `docs/firebase.md`.
