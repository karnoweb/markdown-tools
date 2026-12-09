/* ── 10-i18n.js ──
   en/fa string packs, lang()/t(), window.rtlmdT hook, document templates. */
	var STR = {
		en: {
			files: 'Files', editor: 'Editor', preview: 'Preview', editTab: 'Edit',
			searchDocs: 'Search documents…', openFolder: 'Open folder', backupExport: 'Export backup',
			backupImport: 'Import backup', newFromTemplate: 'New from template', settings: 'Settings',
			find: 'Find', replace: 'Replace', findNext: 'Next', findPrev: 'Previous', replaceOne: 'Replace',
			replaceAll: 'Replace all', close: 'Close', toc: 'Contents', wordCount: 'words',
			allGroups: 'All', addGroup: 'New group', groupNamePrompt: 'Group name:',
			deleteGroup: 'Delete group', deleteGroupConfirm: 'Delete group "{name}"? Documents stay.',
			assignGroup: 'Move to group', assignGroupPrompt: 'Move to group (0 = none):',
			noGroup: 'No group', noGroups: 'Create a group first.',
			closeFolder: 'Close folder', closeFolderConfirm: 'Close folder "{name}"? Open documents stay.',
			folderScanning: 'Reading folder…', folderNoFiles: 'No Markdown files in this folder.',
			folderNeedsPermission: 'Folder permission expired. Open the folder again.',
			folderOpenFailed: 'Could not open that file.',
			readMark: 'Continue from here', readMarkClear: 'Clear continue mark',
			readMarkJump: 'Jump to continue mark', copyCode: 'Copy code',
			charCount: 'chars', readTime: 'min read', readTimeShort: 'm',
			unsavedDiskLeave: 'This file has unsaved changes on disk. Leave anyway?',
			saveHint: 'Save to disk (Ctrl+S). A restore point is saved automatically.',
			dirToRtl: 'Switch to right-to-left (RTL)', dirToLtr: 'Switch to left-to-right (LTR)',
			restoreSnapshot: 'Restore snapshot', spellcheck: 'Spellcheck',
			autosaveDisk: 'Autosave to disk (linked files)', lineNumbers: 'Line numbers', language: 'Language',
			langEn: 'English', langFa: 'Persian', templateBlank: 'Blank', templateNote: 'Note',
			templateMeeting: 'Meeting', templateReadme: 'README', templateReport: 'Report',
			noSnapshots: 'No snapshots yet.', snapshotSaved: 'Snapshot saved.',
			restoreHint: 'Roll back to a previous version (from save history). Pick from the list.',
			snapshotLocked: 'This document is locked — unlock it to take a snapshot.',
			duplicate: 'Duplicate', openFile: 'Open file', newDoc: 'New document', save: 'Save',
			more: 'More', export: 'Export', templates: 'Templates', templateNew: 'New template',
			templateNamePrompt: 'Template name:', scrollSync: 'Scroll sync',
			deleteUnlocked: 'Delete all except locked',
			deleteUnlockedConfirm: 'Delete {n} unlocked documents? Locked documents stay.',
			lockDoc: 'Lock', unlockDoc: 'Unlock', renameDoc: 'Rename', deleteDoc: 'Delete',
			exportDocx: 'Word (.docx)', frontMatter: 'Metadata',
			wordExportFailed: 'Word export failed. Please try again.',
			storageFullWarning: 'Browser storage is full — this change was NOT saved. Delete old documents or large pasted images, or export a backup, then try again.'
		},
		fa: {
			files: 'فایل‌ها', editor: 'ویرایشگر', preview: 'پیش‌نمایش', editTab: 'ویرایش',
			searchDocs: 'جستجو در اسناد…', openFolder: 'باز کردن پوشه', backupExport: 'خروجی پشتیبان',
			backupImport: 'ورود پشتیبان', newFromTemplate: 'سند از قالب', settings: 'تنظیمات',
			find: 'جستجو', replace: 'جایگزینی', findNext: 'بعدی', findPrev: 'قبلی', replaceOne: 'جایگزین',
			replaceAll: 'همه', close: 'بستن', toc: 'فهرست', wordCount: 'کلمه',
			allGroups: 'همه', addGroup: 'گروه جدید', groupNamePrompt: 'نام گروه:',
			deleteGroup: 'حذف گروه', deleteGroupConfirm: 'گروه «{name}» حذف شود؟ سندها می‌مانند.',
			assignGroup: 'انتقال به گروه', assignGroupPrompt: 'انتقال به گروه (۰ = بدون گروه):',
			noGroup: 'بدون گروه', noGroups: 'اول یک گروه بسازید.',
			closeFolder: 'بستن پوشه', closeFolderConfirm: 'پوشه «{name}» بسته شود؟ سندهای باز می‌مانند.',
			folderScanning: 'در حال خواندن پوشه…', folderNoFiles: 'فایل مارک‌داونی در این پوشه نیست.',
			folderNeedsPermission: 'اجازهٔ پوشه منقضی شده. پوشه را دوباره باز کنید.',
			folderOpenFailed: 'باز کردن این فایل نشد.',
			readMark: 'ادامه از اینجا', readMarkClear: 'برداشتن علامت ادامه',
			readMarkJump: 'برو به علامت ادامه', copyCode: 'کپی کد',
			charCount: 'کاراکتر', readTime: 'دقیقه مطالعه', readTimeShort: 'د',
			unsavedDiskLeave: 'تغییرات ذخیره‌نشده روی دیسک دارید. خارج شوید؟',
			saveHint: 'ذخیره روی دیسک (Ctrl+S). نسخهٔ بازیابی خودکار گرفته می‌شود.',
			dirToRtl: 'راست‌به‌چپ (RTL)', dirToLtr: 'چپ‌به‌راست (LTR)',
			restoreSnapshot: 'بازیابی نسخه', spellcheck: 'املاء',
			autosaveDisk: 'ذخیره خودکار روی دیسک', lineNumbers: 'شماره خط', language: 'زبان',
			langEn: 'English', langFa: 'فارسی', templateBlank: 'خالی', templateNote: 'یادداشت',
			templateMeeting: 'جلسه', templateReadme: 'README', templateReport: 'گزارش',
			noSnapshots: 'نسخه‌ای نیست.', snapshotSaved: 'نسخه ذخیره شد.',
			restoreHint: 'برگشت به نسخهٔ قبلی (تاریخچهٔ ذخیره). از فهرست انتخاب کنید.',
			snapshotLocked: 'این سند قفل است — برای گرفتن نسخه ابتدا قفل را باز کنید.',
			duplicate: 'کپی', openFile: 'باز کردن فایل', newDoc: 'سند جدید', save: 'ذخیره',
			more: 'بیشتر', export: 'خروجی', templates: 'قالب‌ها', templateNew: 'قالب جدید',
			templateNamePrompt: 'نام قالب:', scrollSync: 'همگام‌سازی اسکرول',
			deleteUnlocked: 'حذف همه به‌جز قفل‌شده‌ها',
			deleteUnlockedConfirm: '{n} سند قفل‌نشده حذف شود؟ سندهای قفل‌شده می‌مانند.',
			lockDoc: 'قفل', unlockDoc: 'باز کردن قفل', renameDoc: 'تغییر نام', deleteDoc: 'حذف',
			exportDocx: 'Word (.docx)', frontMatter: 'متادیتا',
			wordExportFailed: 'خروجی Word ناموفق بود. لطفاً دوباره تلاش کنید.',
			storageFullWarning: 'فضای ذخیره‌سازی مرورگر پر است — این تغییر ذخیره نشد. چند سند قدیمی یا تصویر بزرگ چسبانده‌شده را حذف کنید یا یک پشتیبان خروجی بگیرید و دوباره تلاش کنید.'
		}
	};

	function lang() {
		return storageGet(LANG_KEY, 'fa') === 'en' ? 'en' : 'fa';
	}

	function t(key) {
		var pack = STR[lang()] || STR.en;
		return pack[key] || STR.en[key] || key;
	}

	window.rtlmdT = t;

	var TEMPLATES = {
		blank: '# New document\n\n',
		note: '# یادداشت\n\n- \n\n',
		meeting: '# جلسه\n\n**تاریخ:** \n\n**حاضرین:** \n\n## دستور\n\n1. \n\n## تصمیمات\n\n- \n',
		readme: '# Project\n\n## Overview\n\n## Install\n\n```bash\n\n```\n',
		report: '# گزارش\n\n## خلاصه\n\n## جزئیات\n\n## نتیجه\n\n'
	};
