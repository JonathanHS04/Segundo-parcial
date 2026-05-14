const MUSICBRAINZ_BASE_URL = 'https://musicbrainz.org/ws/2/artist/'
const ITUNES_BASE_URL = 'https://itunes.apple.com/search'

const buildMusicBrainzHeaders = () => ({
    Accept: 'application/json',
    'User-Agent': process.env.MUSIC_USER_AGENT || 'SoundBrand/1.0.0 ( classroom-project@example.com )'
})

const fetchJson = async (url, options = {}) => {
    const response = await fetch(url, options)

    if (!response.ok) {
        throw new Error(`Error al consultar servicio externo: ${response.status}`)
    }

    return response.json()
}

const isKnownArtist = (artist) => {
    if (!artist?.name) {
        return false
    }

    const normalizedName = artist.name.toLowerCase()
    return !['various artists', 'unknown', '[unknown]'].includes(normalizedName)
}

const getArtistImage = async (artistName) => {
    const params = new URLSearchParams({
        term: artistName,
        entity: 'song',
        limit: '1'
    })

    try {
        const data = await fetchJson(`${ITUNES_BASE_URL}?${params.toString()}`)
        const artwork = data.results?.[0]?.artworkUrl100
        return artwork ? artwork.replace('100x100bb', '300x300bb') : 'img/default-artist.png'
    } catch {
        return 'img/default-artist.png'
    }
}

const mapArtistsWithImages = async (artists) => {
    const filteredArtists = artists.filter(isKnownArtist).slice(0, 9)

    return Promise.all(
        filteredArtists.map(async (artist) => ({
            id: artist.id,
            name: artist.name,
            country: artist.country || 'Pais desconocido',
            imageUrl: await getArtistImage(artist.name)
        }))
    )
}

const calculateIdentity = ({ ambiente, palabra, tecnologia, energia, objetivo }) => {
    let genre = ''
    let tag = ''
    let year = ''

    if (ambiente === 'movido' || energia === 'pop') {
        genre = 'pop'
    }

    if (ambiente === 'tranquilo' || energia === 'classical') {
        genre = 'classical'
    }

    if (ambiente === 'creativo') {
        genre = 'indie'
    }

    if (energia === 'rock') {
        genre = 'rock'
    }

    if (ambiente === 'movido' && energia === 'pop') {
        genre = 'electronic'
    }

    if (palabra === 'innovacion') {
        tag = 'experimental'
    }

    if (palabra === 'confianza') {
        tag = 'classic'
    }

    if (objetivo === 'ambient') {
        tag = 'ambient'
    }

    if (objetivo === 'dance') {
        tag = 'dance'
    }

    if (tecnologia <= 2) {
        year = '1980'
    } else if (tecnologia === 3) {
        year = '2000'
    } else {
        year = '2015'
    }

    return {
        genre,
        tag,
        year,
        label: `${genre.toUpperCase()} • ${tag.toUpperCase()} • Desde ${year}`
    }
}

const fetchArtists = async ({ genre, tag, year }) => {
    const primaryQuery = new URLSearchParams({
        query: `tag:${genre} AND tag:${tag} AND begin:${year}`,
        limit: '9',
        fmt: 'json'
    })

    const primaryData = await fetchJson(`${MUSICBRAINZ_BASE_URL}?${primaryQuery.toString()}`, {
        headers: buildMusicBrainzHeaders()
    })

    const primaryArtists = await mapArtistsWithImages(primaryData.artists || [])

    if (primaryArtists.length > 0) {
        return {
            source: 'specific',
            artists: primaryArtists
        }
    }

    const fallbackQuery = new URLSearchParams({
        query: `tag:${genre}`,
        limit: '9',
        fmt: 'json'
    })

    const fallbackData = await fetchJson(`${MUSICBRAINZ_BASE_URL}?${fallbackQuery.toString()}`, {
        headers: buildMusicBrainzHeaders()
    })

    return {
        source: 'fallback',
        artists: await mapArtistsWithImages(fallbackData.artists || [])
    }
}

export const getIdentityRecommendations = async (req, res) => {
    const { ambiente, palabra, tecnologia, energia, objetivo } = req.body

    if (!ambiente || !palabra || tecnologia === undefined || !energia || !objetivo) {
        res.status(400)
        throw new Error('Datos incompletos para calcular la identidad musical')
    }

    const numericTechnology = Number(tecnologia)
    const identity = calculateIdentity({
        ambiente,
        palabra,
        tecnologia: numericTechnology,
        energia,
        objetivo
    })

    const recommendations = await fetchArtists(identity)

    res.status(200).json({
        identity,
        fallback: recommendations.source === 'fallback',
        artists: recommendations.artists
    })
}

export const getArtistSongs = async (req, res) => {
    const artist = req.query.artist?.trim()

    if (!artist) {
        res.status(400)
        throw new Error('Debes enviar el nombre del artista')
    }

    const params = new URLSearchParams({
        term: artist,
        entity: 'song',
        limit: '10'
    })

    const data = await fetchJson(`${ITUNES_BASE_URL}?${params.toString()}`)
    const songs = (data.results || []).map((song) => ({
        id: song.trackId,
        trackName: song.trackName,
        collectionName: song.collectionName,
        artworkUrl: song.artworkUrl60,
        trackViewUrl: song.trackViewUrl
    }))

    res.status(200).json({
        artist,
        songs
    })
}