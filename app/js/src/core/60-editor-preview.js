/* ── 60-editor-preview.js ──
   Editor binding base, renderPreview() pipeline, code copy buttons, clipboard. */
	var $editor = null;
	var rafPending = false;

	function renderPreview() {
		if (!$editor || !$editor.length) return;
		try {
			$('#output').html(parseMarkdown($editor.val()));
		} catch (err) {
			$('#output').html('<p class="render-error">Markdown render error</p>');
			scrollMapReady = false;
			return;
		}
		highlightCode();
		attachCodeCopyButtons();
		renderMermaid();
		enhancePreviewImages();
		refreshScrollMaps();
		if (typeof window.rtlmdAfterPreview === 'function') {
			window.rtlmdAfterPreview();
		}
	}

	var CODE_COPY_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>';

	function attachCodeCopyButtons() {
		var copyLabel = typeof t === 'function' ? t('copyCode') : 'Copy code';
		var doneLabel = typeof t === 'function' ? t('copyDocDone') : 'Copied';
		var failLabel = typeof t === 'function' ? t('copyDocFail') : 'Copy failed';
		$('#output pre.code-block').each(function () {
			var pre = this;
			if (pre.querySelector('.code-copy')) return;
			var btn = document.createElement('button');
			btn.type = 'button';
			btn.className = 'code-copy';
			btn.innerHTML = CODE_COPY_SVG;
			btn.setAttribute('title', copyLabel);
			btn.setAttribute('aria-label', copyLabel);
			btn.addEventListener('click', function () {
				var code = pre.querySelector('code');
				var text = code ? code.textContent : '';
				copyText(text).then(function () {
					btn.classList.add('is-copied');
					btn.setAttribute('title', doneLabel);
					btn.setAttribute('aria-label', doneLabel);
					setTimeout(function () {
						btn.classList.remove('is-copied');
						btn.setAttribute('title', copyLabel);
						btn.setAttribute('aria-label', copyLabel);
					}, 1200);
				}).catch(function () {
					btn.setAttribute('title', failLabel);
					setTimeout(function () {
						btn.setAttribute('title', copyLabel);
						btn.setAttribute('aria-label', copyLabel);
					}, 1200);
				});
			});
			pre.insertBefore(btn, pre.firstChild);
		});
	}

	function copyText(text) {
		if (navigator.clipboard && navigator.clipboard.writeText) {
			return navigator.clipboard.writeText(text);
		}
		return new Promise(function (resolve, reject) {
			var ta = document.createElement('textarea');
			ta.value = text;
			ta.setAttribute('readonly', '');
			ta.style.position = 'fixed';
			ta.style.left = '-9999px';
			document.body.appendChild(ta);
			ta.select();
			try {
				if (!document.execCommand('copy')) throw new Error('copy failed');
				resolve();
			} catch (e) {
				reject(e);
			} finally {
				ta.remove();
			}
		});
	}
