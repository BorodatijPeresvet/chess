# Приложение для Android

Папка `android/`: оболочка, которая открывает сайт игры на весь экран (Trusted Web Activity). Обновления сайта приходят в приложение сами, новая сборка для этого не нужна.
Нужен Android 7 или новее. Имя пакета: `io.github.borodatijperesvet.chess`; после первой загрузки в Google Play сменить его нельзя.

## Сборка

GitHub собирает приложение при изменении `android/` (Actions → Android → архив `kletka-android`):

- `kletka-proba.apk`: пробная версия, её можно поставить на телефон;
- `kletka-play.aab`: пакет для Google Play. Пока нет ключа, он не подписан, и магазин его не примет.

## Ключ подписи

Ключ и пароль в репозиторий не кладём: он открытый. Владелец создаёт ключ у себя и хранит копию:

    keytool -genkeypair -keystore upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000

В GitHub: Settings → Secrets and variables → Actions, секреты `ANDROID_KEYSTORE` (файл в base64) и `ANDROID_KEYSTORE_PASSWORD`.

## Подтверждение сайта

Без него сверху видна строка с адресом. Нужен файл `https://borodatijperesvet.github.io/.well-known/assetlinks.json`, то есть отдельный открытый репозиторий `BorodatijPeresvet.github.io` с этим файлом и пустым файлом `.nojekyll`. Отпечаток берём в Play Console, в разделе подписи приложения (сертификат ключа подписи приложения):

    [{"relation":["delegate_permission/common.handle_all_urls"],"target":{"namespace":"android_app","package_name":"io.github.borodatijperesvet.chess","sha256_cert_fingerprints":["ОТПЕЧАТОК"]}}]
