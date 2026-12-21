function initSlide(asciinemaCreate, slide) {
	let players = []

	let asciinemaElements = slide.getElementsByTagName("asciinema")

	for (let el of asciinemaElements) {
		// Styles of the <asciinema> element (e.g. style="width: 90%") apply to the player; keep the original ones before hiding the element (the slide can be shown again)
		if (el.dataset.playerStyle === undefined) el.dataset.playerStyle = el.getAttribute('style') || ''
		const style = el.dataset.playerStyle

		//Make element invisible
		el.style.display = "none"

		//Create player
		const source = el.getAttribute('src')
		const conf = el.getAttribute('data-conf')
		const div = document.createElement('div')

		div.setAttribute('data-farberg-asciinema', 'true')
		if (style) div.setAttribute('style', style)

		// Insert before creating the player: asciinema-player >= 3.19 reads the theme colors via getComputedStyle on mount, which is empty for a detached element (falls back to all black)
		el.parentNode.insertBefore(div, el.nextSibling)

		players.push(asciinemaCreate(source, div, JSON.parse(conf)))
	}

	return players
}

function destroyPlayer(slide, players) {
	//remove elements from dom with attribute data-farberg-asciinema
	let elementsToRemove = slide.querySelectorAll('[data-farberg-asciinema]')
	//console.log("Removing", elementsToRemove.length, "elements with attribute data-farberg-asciinema")

	for (let el of elementsToRemove)
		el.parentNode.removeChild(el)

	//destroy players
	//console.log("Destroying", players.length, "players")
	players.forEach(player => player.dispose())
}

export default (asciinemaCreate) => {

	return {
		id: 'asciinema',
		init: (deck) => {
			deck.on('ready', () => {
				let currentPlayers = undefined

				currentPlayers = initSlide(asciinemaCreate, deck.getCurrentSlide())

				deck.addEventListener('slidechanged', function (event) {
					if (event.previousSlide)
						destroyPlayer(event.previousSlide, currentPlayers)

					currentPlayers = initSlide(asciinemaCreate, event.currentSlide)
				})
			})
		}
	}
}