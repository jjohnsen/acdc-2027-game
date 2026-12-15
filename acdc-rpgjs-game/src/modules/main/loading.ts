// The #loading element in index.html covers the black canvas. It is plain HTML,
// so it also shows before any script has loaded.
const maxMs = 20_000
let timer: ReturnType<typeof setTimeout> | undefined

export function showLoading() {
    document.getElementById('loading')?.removeAttribute('data-leaving')
    clearTimeout(timer)
    // Never leave the game covered if a load does not finish.
    timer = setTimeout(hideLoading, maxMs)
}

export function hideLoading() {
    clearTimeout(timer)
    document.getElementById('loading')?.setAttribute('data-leaving', 'true')
}
