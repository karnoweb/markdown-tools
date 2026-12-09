# نصب Markdown Tools در Cursor

پیش‌نمایش فقط‌خواندنی مارک‌داون داخل Cursor. سند نشان داده می‌شود، با راست‌به‌چپ / چپ‌به‌راست، روشن/تیره، و تنظیمات ظاهر (فونت، اندازه، تم).

اکستنشن باید کنار خودِ برنامه بماند. فایل‌های `index.html` و `app` و `assets` را از پوشهٔ پروژه می‌خواند. کپی کردنِ تنها پوشهٔ `cursor-extension` کافی نیست.

شناسه: `karnoweb.rtlmd`  
نسخه: `1.24.0` (همان `"version"` داخل `cursor-extension/package.json`)

## ۱. پیش‌نیاز

- Cursor نصب باشد.
- کل این پروژه روی دیسک باشد. داخلش `index.html` و پوشهٔ `cursor-extension` باید دیده شوند.

از اینجا به بعد به‌جای `C:\path\to\rtlmd` مسیر واقعی پروژه را بگذار. مثال: `C:\laragon\www\rtlmd`.

## ۲. اگر قبلاً نصب شده، اتصال قدیمی را بردار

این کار فایل‌های پروژه را پاک نمی‌کند. فقط اتصال داخل Cursor را برمی‌دارد.

Windows، در PowerShell:

```powershell
cmd /c rmdir "%USERPROFILE%\.cursor\extensions\karnoweb.rtlmd-1.24.0"
```

macOS / Linux:

```bash
rm "$HOME/.cursor/extensions/karnoweb.rtlmd-1.24.0"
```

اگر گفت مسیر پیدا نشد، برو مرحلهٔ بعد. اگر نسخهٔ پوشه با `package.json` یکی نیست، همان نامی را بردار که الان داخل `.cursor/extensions` هست و با `karnoweb.rtlmd-` شروع می‌شود.

## ۳. وصل کردن به Cursor

نام پوشه باید دقیقاً `karnoweb.rtlmd-` به‌علاوهٔ نسخه باشد. برای این نسخه: `karnoweb.rtlmd-1.24.0`.

Windows، در PowerShell:

```powershell
New-Item -ItemType Junction -Path "$env:USERPROFILE\.cursor\extensions\karnoweb.rtlmd-1.24.0" -Target "C:\path\to\rtlmd\cursor-extension"
```

macOS / Linux:

```bash
ln -s "/path/to/rtlmd/cursor-extension" "$HOME/.cursor/extensions/karnoweb.rtlmd-1.24.0"
```

باید اتصال ساخته شود و داخلش `package.json` باشد.

## ۴. ری‌لود

1. Cursor را باز کن.
2. `Ctrl+Shift+P` (در مک `Cmd+Shift+P`)
3. `Developer: Reload Window`

بدون این مرحله دستورهای اکستنشن در همین پنجره دیده نمی‌شوند.

## ۵. چک نصب

`Ctrl+Shift+P` → `Extensions: Show Installed Extensions` → **Markdown Tools**.

یا در ترمینال:

```powershell
cursor --list-extensions
```

باید `karnoweb.rtlmd` در لیست باشد.

## ۶. پیش‌فرض کردن

این کار را هر نفر یک‌بار روی Cursor خودش انجام می‌دهد. بعد از آن فایل مارک‌داون با پیش‌نمایش Markdown Tools باز می‌شود، نه با پیش‌نمایش معمولی Cursor.

1. `Ctrl+Shift+P`
2. `Preferences: Open User Settings (JSON)`
3. این بلوک را داخل همان فایل تنظیمات بگذار. اگر `workbench.editorAssociations` از قبل هست، فقط کلیدهای زیر را به همان شیء اضافه کن و شیء را دوباره نساز.

```json
"workbench.editorAssociations": {
  "*.md": "rtlmd.markdown",
  "*.markdown": "rtlmd.markdown",
  "*.mdown": "rtlmd.markdown",
  "*.mkd": "rtlmd.markdown",
  "*.mkdn": "rtlmd.markdown"
}
```

4. فایل تنظیمات را ذخیره کن.
5. دوباره `Developer: Reload Window`.
6. یک فایل `.md` را از نو باز کن. باید خود سند بیاید، با دکمهٔ راست‌به‌چپ / چپ‌به‌راست، دکمهٔ روشن/تیره، و تنظیمات (فونت، اندازه، تم). این صفحه فقط نمایش است و متن را عوض نمی‌کند.

اگر خواستی برای یک فایل به پیش‌نمایش خود Cursor برگردی: `Ctrl+Shift+P` → **Markdown Tools: Toggle Full Preview**. همان دستور دوباره تمام‌صفحه را برمی‌گرداند.

برای برگرداندن پیش‌فرض Cursor برای همهٔ فایل‌ها، همان بلوک `workbench.editorAssociations` را از تنظیمات پاک کن و پنجره را ری‌لود کن.

## ۷. اگر پوشهٔ پروژه جابه‌جا شد

1. `Ctrl+,`
2. `rtlmd.appRoot` را پیدا کن.
3. مسیر پوشه‌ای را بگذار که `index.html` داخلش است.
4. `Developer: Reload Window`

اگر این مقدار خالی باشد، پوشهٔ بالاسریِ `cursor-extension` استفاده می‌شود. اتصال مرحلهٔ ۳ را هم باید با مسیر جدید دوباره بسازی.

## ۸. برداشتن

Windows:

```powershell
cmd /c rmdir "%USERPROFILE%\.cursor\extensions\karnoweb.rtlmd-1.24.0"
```

macOS / Linux:

```bash
rm "$HOME/.cursor/extensions/karnoweb.rtlmd-1.24.0"
```

بلوک `workbench.editorAssociations` را از تنظیمات کاربر پاک کن. بعد `Developer: Reload Window`.
