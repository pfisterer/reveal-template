// Base URL that links and printed paths should point to.
//
// In the browser this is the directory the deck page lives in (flat layout: /talks/cloud/<slug> -> /talks/cloud/). On a print page it is the lecture's public "homepage" from package.json instead: PDFs are rendered from a temporary server (CI: http://<runner-ip>:<port>/, local: http://localhost:1252/), and every relative link in the PDF would otherwise point there.

function pageConfig() {
	const el = document.getElementById('farberg-deck-config')
	try {
		return el ? JSON.parse(el.textContent) : {}
	} catch (e) {
		return {}
	}
}

export function isPrintPage() {
	return pageConfig().view === 'print' || /print-pdf/gi.test(window.location.search)
}

export function publicBaseUrl() {
	const homepage = pageConfig().info?.homepage
	if (isPrintPage() && homepage)
		return homepage.endsWith('/') ? homepage : homepage + '/'
	return new URL('.', window.location.origin + window.location.pathname).href
}

// Print pages: make every relative link absolute against the public base URL. Same-page anchors (#...) stay, they are internal PDF links.
export function absolutizeLinksForPrint(root) {
	if (!isPrintPage())
		return
	const base = publicBaseUrl()
	for (const a of root.querySelectorAll('a[href]')) {
		const href = a.getAttribute('href')
		if (!href || href.startsWith('#') || /^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith('//'))
			continue
		a.setAttribute('href', new URL(href, base).href)
	}
}
