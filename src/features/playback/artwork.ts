/**
 * Le logo Nina.fm, quand rien ne donne de pochette (morceau seul, rien à l'antenne) :
 * les icônes de l'app (`public/maskable_icon_x<taille>.png`), chacune à sa taille
 * réelle, comme une pochette en plusieurs tailles. L'iPhone n'affichait pas l'ancien
 * repli, un seul PNG à palette de 1024 px, ni en mini ni en grand.
 */
export const DEFAULT_ARTWORK_SIZES = [96, 128, 192, 384, 512]
const defaultArtworkPath = (size: number): string => `/maskable_icon_x${size}.png`
/** L'image d'une radio sans pochette propre : remplacée par toutes les tailles du logo. */
export const DEFAULT_ARTWORK_FILENAME = defaultArtworkPath(512)
/**
 * Types des images que l'API sert, d'après l'extension. Une table plutôt que la
 * bibliothèque `mime`, dont la base entière pesait 10 ko gzip dans l'îlot du
 * lecteur (website#77).
 */
const IMAGE_TYPES: Record<string, string> = {
  avif: 'image/avif',
  gif: 'image/gif',
  jpeg: 'image/jpeg',
  jpg: 'image/jpeg',
  png: 'image/png',
  svg: 'image/svg+xml',
  webp: 'image/webp',
}

/** Type d'une image d'après l'extension de son chemin, `image/png` à défaut. */
function imageType(src: string): string {
  const extension = /\.(\w+)$/.exec(src.split(/[?#]/)[0] ?? '')?.[1]?.toLowerCase()
  return (extension && IMAGE_TYPES[extension]) ?? 'image/png'
}

/** Tailles où l'écran verrouillé montre la pochette en petit, puis en grand. */
const SMALL_COVER_SIZES = [96, 128, 192, 256]
const LARGE_COVER_SIZES = [384, 512]
export const COVER_ARTWORK_SIZES = [...SMALL_COVER_SIZES, ...LARGE_COVER_SIZES].map((size) => `${size}x${size}`)

/** Les variantes que l'API range à côté de la pochette (nina-fm/nina.fm-api#82). */
export interface CoverVariants {
  /** 300 px au plus grand côté. */
  thumbnail?: string
  /** 1024 px au plus grand côté. */
  medium?: string
}

/**
 * Retourne un tableau d'artwork MediaSession, une entrée par taille. La miniature
 * sert les petites tailles et la variante moyenne les grandes, chacune à défaut
 * de l'autre, l'original à défaut des deux : l'iPhone n'affiche pas une photo en
 * pleine résolution à l'écran verrouillé (website#92), mais ses variantes, si.
 *
 * @param filepath - URL de la cover (optionnelle, repli sur le logo Nina.fm)
 * @param origin   - window.location.origin, passé explicitement pour la testabilité
 * @param variants - miniature et variante moyenne de la cover, quand l'API les donne
 */
export function getArtwork(filepath: unknown, origin: string, variants: CoverVariants = {}): MediaImage[] {
  const raw = typeof filepath === 'string' ? filepath : ''
  if (!raw || raw === DEFAULT_ARTWORK_FILENAME) {
    return DEFAULT_ARTWORK_SIZES.map((size) => ({
      src: `${origin}${defaultArtworkPath(size)}`,
      sizes: `${size}x${size}`,
      type: 'image/png',
    }))
  }
  const image = (url: string, size: number): MediaImage => {
    const src = url.startsWith('/') ? `${origin}${url}` : url
    return { src, sizes: `${size}x${size}`, type: imageType(src) }
  }
  const small = variants.thumbnail ?? variants.medium ?? raw
  const large = variants.medium ?? variants.thumbnail ?? raw
  return [
    ...SMALL_COVER_SIZES.map((size) => image(small, size)),
    ...LARGE_COVER_SIZES.map((size) => image(large, size)),
  ]
}
