'use strict';

var CACHE_NAME = 'rtlmd-v35';
var PRECACHE = [
	'./',
	'./index.html',
	'./preview.html',
	'./app/css/preview-lite.css',
	'./app/js/preview-lite.js',
	'./initcontent.md',
	'./manifest.webmanifest',
	'./app/css/00-tokens-base.css',
	'./app/css/01-appbar.css',
	'./app/css/02-sidebar.css',
	'./app/css/03-editor.css',
	'./app/css/04-fullview.css',
	'./app/css/05-preview.css',
	'./app/css/06-responsive.css',
	'./app/css/07-components.css',
	'./app/css/08-settings.css',
	'./app/js/rtlmd.bundle.js',
	'./assets/vendor/docx/word-docx.bundle.js',
	'./assets/vendor/dompurify/purify.min.js',
	'./assets/vendor/turndown/turndown.min.js',
	'./assets/vendor/katex/katex.min.js',
	'./assets/vendor/katex/katex.min.css',
	'./assets/brand/karnoweb-logo.png',
	'./assets/jquery/dist/jquery.min.js',
	'./assets/marked/marked.min.js',
	'./assets/vendor/tailwind.css',
	'./assets/vendor/fonts/fonts.css',
	'./assets/vendor/fonts/vazirmatn/Vazirmatn-Regular.woff2',
	'./assets/vendor/fonts/vazirmatn/Vazirmatn-Medium.woff2',
	'./assets/vendor/fonts/vazirmatn/Vazirmatn-Bold.woff2',
	'./assets/vendor/fonts/sahel/Sahel.woff2',
	'./assets/vendor/fonts/sahel/Sahel-Bold.woff2',
	'./assets/vendor/fonts/shabnam/Shabnam.woff2',
	'./assets/vendor/fonts/shabnam/Shabnam-Bold.woff2',
	'./assets/vendor/fonts/samim/Samim.woff2',
	'./assets/vendor/fonts/samim/Samim-Bold.woff2',
	'./assets/vendor/fonts/parastoo/Parastoo.woff2',
	'./assets/vendor/fonts/parastoo/Parastoo-Bold.woff2',
	'./assets/vendor/fonts/estedad/Estedad-Regular.woff2',
	'./assets/vendor/fonts/estedad/Estedad-Bold.woff2',
	'./assets/vendor/fonts/tanha/Tanha.woff2',
	'./assets/vendor/fonts/gandom/Gandom.woff2',
	'./assets/vendor/fonts/iranyekan/iranyekanwebregular.woff',
	'./assets/vendor/fonts/iranyekan/iranyekanwebmedium.woff',
	'./assets/vendor/fonts/iranyekan/iranyekanwebbold.woff',
	'./assets/vendor/fonts/nahid/Nahid.woff2',
	'./assets/vendor/fonts/mikhak/Mikhak-VF.woff2',
	'./assets/vendor/fonts/mikhak/Mikhak-FD-VF.woff2',
	'./assets/vendor/fonts/estedad/Estedad-FD-VF.woff2',
	'./assets/vendor/fonts/nika/Nika-Regular.woff2',
	'./assets/vendor/fonts/arad/Arad-VF.woff2',
	'./assets/vendor/fonts/behdad/Behdad-Regular.woff2',
	'./assets/vendor/fonts/ganjname/GanjNamehSans-Regular.woff2',
	'./assets/vendor/fonts/shahab/Shahab-Regular.woff2',
	'./assets/vendor/fonts/fira-code/FiraCode-Regular.woff2',
	'./assets/vendor/fonts/fira-code/FiraCode-Medium.woff2',
	'./assets/vendor/prism/prism.min.js',
	'./assets/vendor/prism/themes/prism-tomorrow.min.css',
	'./assets/vendor/prism/themes/prism.min.css',
	'./assets/vendor/prism/components/prism-clike.min.js',
	'./assets/vendor/prism/components/prism-markup.min.js',
	'./assets/vendor/prism/components/prism-markup-templating.min.js',
	'./assets/vendor/prism/components/prism-javascript.min.js',
	'./assets/vendor/prism/components/prism-php.min.js',
	'./assets/vendor/prism/components/prism-bash.min.js',
	'./assets/vendor/prism/components/prism-json.min.js',
	'./assets/vendor/prism/components/prism-sql.min.js',
	'./assets/vendor/prism/plugins/autoloader/prism-autoloader.min.js',
	'./assets/vendor/mermaid/mermaid.min.js',
	'./assets/vendor/html-to-image/html-to-image.js',
	'./assets/pwa/icon-192.png',
	'./assets/pwa/icon-512.png',
	'./assets/pwa/icon-512-maskable.png'
];

self.addEventListener('install', function (event) {
	event.waitUntil(
		caches.open(CACHE_NAME).then(function (cache) {
			return cache.addAll(PRECACHE);
		}).then(function () {
			return self.skipWaiting();
		})
	);
});

self.addEventListener('activate', function (event) {
	event.waitUntil(
		caches.keys().then(function (keys) {
			return Promise.all(keys.filter(function (key) {
				return key !== CACHE_NAME;
			}).map(function (key) {
				return caches.delete(key);
			}));
		}).then(function () {
			return self.clients.claim();
		})
	);
});

self.addEventListener('fetch', function (event) {
	if (event.request.method !== 'GET') return;

	var url = new URL(event.request.url);
	if (url.origin !== self.location.origin) return;

	event.respondWith(
		caches.match(event.request).then(function (cached) {
			if (cached) return cached;
			return fetch(event.request).then(function (response) {
				if (!response || response.status !== 200 || response.type === 'opaque') {
					return response;
				}
				var copy = response.clone();
				caches.open(CACHE_NAME).then(function (cache) {
					cache.put(event.request, copy);
				});
				return response;
			}).catch(function () {
				if (event.request.mode === 'navigate') {
					return caches.match('./index.html');
				}
			});
		})
	);
});
