# Подключение Firebase

1. Откройте https://console.firebase.google.com и создайте проект. Google Analytics не нужен, тариф Spark бесплатный.
2. **Authentication** → Get started → Sign-in method → **Anonymous** → включить.
3. **Realtime Database** → Create database → регион europe-west1 → **locked mode**.
4. Вкладка **Rules**: вставьте содержимое `firebase/database.rules.json` и нажмите Publish.
5. Шестерёнка → Project settings → Your apps → значок `</>` → любое имя, Hosting не включать.
   Появится блок `firebaseConfig`. Нужны две строки: `apiKey` и `databaseURL`.
6. Впишите их в `net-config.js`.

Эти два значения не секретные: они видны в любой веб-игре на Firebase. Доступ ограничивают правила базы.
Никогда не публикуйте файл сервисного аккаунта (service account, private key): игре он не нужен.

В базе хранятся только код комнаты, случайные номера игроков и ходы. Имён и чата нет.
Старые комнаты можно удалять вручную в консоли, узел `rooms`.
