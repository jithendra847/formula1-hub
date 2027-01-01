import { useQuery } from '@tanstack/react-query'
import { getJson } from './api'

// The database has the address of a Wikipedia article for every driver, team, circuit,
// season and race. The browser loads texts and photos directly from there.

// Asks for parts of one page: an article or the page of a photo.
async function askWikipedia(title: string, parts: Record<string, string>) {
  const options = new URLSearchParams({
    action: 'query',
    titles: title,
    redirects: '1',
    format: 'json',
    formatversion: '2',
    origin: '*', // lets a website ask, without a login
    ...parts,
  })
  const answer = await getJson(`https://en.wikipedia.org/w/api.php?${options}`)
  return answer.query.pages[0]
}

// "https://en.wikipedia.org/wiki/Ayrton_Senna" becomes "Ayrton_Senna".
function titleOf(address: string) {
  return decodeURIComponent(new URL(address).pathname.replace('/wiki/', ''))
}

// The part above the first heading, one text per paragraph.
async function getIntroduction(address: string): Promise<string[]> {
  const { extract = '', pageprops } = await askWikipedia(titleOf(address), {
    prop: 'extracts|pageprops',
    ppprop: 'disambiguation',
    exintro: '1',
    explaintext: '1', // no HTML
  })

  // A page that only lists other articles, such as "Jaguar Racing", tells no story.
  if (pageprops) return []

  // Wikipedia leaves out how a name is spoken, but not its brackets: "Norris ( ; born".
  const text: string = extract.replace(/ \(\s*\)/g, '').replace(/\([\s;,]+/g, '(')
  return text.split('\n').filter((paragraph) => paragraph.trim() !== '')
}

export type Photo = { image: string; page: string; author: string; license: string }

// The main photo of an article. Wikipedia only names photos that are free to use, and
// their licences ask for the name of the photographer.
async function getPhoto(address: string): Promise<Photo | null> {
  const article = await askWikipedia(titleOf(address), {
    prop: 'pageimages',
    piprop: 'name',
  })
  if (!article.pageimage) return null

  const file = await askWikipedia(`File:${article.pageimage}`, {
    prop: 'imageinfo',
    iiprop: 'url|extmetadata',
    iiurlwidth: '500',
  })
  const { thumburl, thumbwidth, thumbheight, descriptionurl, extmetadata } =
    file.imageinfo[0]

  // Wide pictures often show a car or other people, so they are left out.
  if (thumbwidth > thumbheight * 1.1) return null

  // The name can contain HTML, such as a link. Only its text is used.
  const author = new DOMParser().parseFromString(
    extmetadata.Artist?.value ?? 'Unknown',
    'text/html',
  )
  return {
    image: thumburl,
    page: descriptionurl,
    author: author.body.textContent.trim(),
    license: extmetadata.LicenseShortName?.value ?? 'see source',
  }
}

export function useIntroduction(address: string) {
  return useQuery({
    queryKey: ['introduction', address],
    queryFn: () => getIntroduction(address),
  })
}

export function usePhoto(address: string) {
  return useQuery({
    queryKey: ['photo', address],
    queryFn: () => getPhoto(address),
  })
}
