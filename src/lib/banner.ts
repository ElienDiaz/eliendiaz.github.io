// The hero banner: up to 5 images from content/banner.yaml (3 on phones), side by
// side in slanted strips. Every image is in the page as a hidden, lazy-loaded
// slice; a stylesheet shows the chosen ones and puts each in its slot. Hidden lazy
// images are never fetched, so only the shown ones cost a download.
//
// The server writes a stylesheet for the first images in the file (what visitors
// without JavaScript see). A small script in <head>, run before the first paint,
// shuffles the list and writes a second stylesheet that overrides it.

export const BANNER_SLOTS = 5
export const BANNER_SLOTS_PHONE = 3

/**
 * The stylesheet that shows `order` (image indices, one per slot) in the banner.
 * Self-contained, with no imports or outside names: its source is also embedded
 * in the <head> script, see bannerScript.
 */
export function bannerCss(order: number[], prefix: string): string {
  var md = Math.min(order.length, 5)
  var sm = Math.min(order.length, 3)
  // Hide every slice first, so this sheet also overrides an earlier one.
  var css =
    prefix + " .banner-slice{display:none}" +
    prefix + " .banner{--n:" + sm + "}@media(min-width:768px){" + prefix + " .banner{--n:" + md + "}}"
  for (var slot = 0; slot < md; slot++) {
    var sel = prefix + ' .banner-slice[data-i="' + order[slot] + '"]'
    // The first slice's left edge and the last one's right edge are straight, so
    // the banner's corners are filled. "initial" falls back to the slanted edge,
    // whatever an earlier sheet set.
    css +=
      sel + "{display:block;--slot:" + slot +
      (slot === 0 ? ";--lt:0px;--lb:0px" : ";--lt:initial;--lb:initial") + ";--rb:initial}"
    if (slot === sm - 1) css += "@media(max-width:767px){" + sel + "{--rb:100%}}"
    if (slot >= sm) css += "@media(max-width:767px){" + sel + "{display:none}}"
    if (slot === md - 1) css += "@media(min-width:768px){" + sel + "{--rb:100%}}"
  }
  return css
}

/** The first images in the file, for the server-rendered stylesheet. */
export const defaultBannerCss = (count: number) =>
  bannerCss(
    Array.from({ length: Math.min(count, BANNER_SLOTS) }, (_, i) => i),
    "html",
  )

/** The <head> script: shuffle the images, then show the first 5 of the shuffle. */
export const bannerScript = (count: number) =>
  `(function(){var a=[],i,j,t;for(i=0;i<${count};i++)a.push(i);` +
  `for(i=a.length-1;i>0;i--){j=Math.floor(Math.random()*(i+1));t=a[i];a[i]=a[j];a[j]=t}` +
  `var s=document.createElement("style");s.textContent=(${bannerCss.toString()})(a.slice(0,${BANNER_SLOTS}),"html.banner-random");` +
  `document.head.appendChild(s);document.documentElement.classList.add("banner-random")})()`
