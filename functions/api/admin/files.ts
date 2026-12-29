import { checkSession, json, missing, type Env } from './_auth'

/** Everything the office can edit, in the order it appears on the site. */
const FILES = [
  { group: 'Site', label: 'Brand, contact and social links', path: 'content/settings.json', help: 'Phone numbers, WhatsApp, email, social links and the site logo.' },
  { group: 'Site', label: 'Branches', path: 'content/branches.json', help: 'One entry per branch: name, address, hours, phone, map link. Add a branch by copying an entry.' },
  { group: 'Site', label: 'Frequently asked questions', path: 'content/faqs.json', help: 'The questions and answers used on every page that shows an FAQ.' },
  { group: 'Site', label: 'Testimonials', path: 'content/testimonials.json', help: 'Customer quotes and videos. A testimonial only shows once it is published.' },
  { group: 'Site', label: 'Gallery albums', path: 'content/albums.json', help: 'Photo albums. Upload a photo into a slot and it appears in the gallery.' },
  { group: 'Pages', label: 'Home', path: 'content/pages/home.json', help: 'Every section of the home page, top to bottom.' },
  { group: 'Pages', label: 'Sell gold', path: 'content/pages/sell-gold.json' },
  { group: 'Pages', label: 'Sell silver', path: 'content/pages/sell-silver.json' },
  { group: 'Pages', label: 'Pledged gold', path: 'content/pages/pledged-gold.json' },
  { group: 'Pages', label: 'Coins', path: 'content/pages/coins.json' },
  { group: 'Pages', label: 'Gold rate', path: 'content/pages/gold-rate.json' },
  { group: 'Pages', label: 'Branches page', path: 'content/pages/branches.json' },
  { group: 'Pages', label: 'About', path: 'content/pages/about.json' },
  { group: 'Pages', label: 'Gallery page', path: 'content/pages/gallery.json' },
  { group: 'Pages', label: 'Reviews', path: 'content/pages/reviews.json' },
  { group: 'Pages', label: 'Offers', path: 'content/pages/offers.json' },
  { group: 'Pages', label: 'Contact', path: 'content/pages/contact.json' },
  { group: 'Pages', label: 'Blog', path: 'content/pages/blog.json' },
  { group: 'Hindi pages', label: 'होम (Home)', path: 'content/pages/hi-home.json' },
  { group: 'Hindi pages', label: 'सोना बेचें (Sell gold)', path: 'content/pages/hi-sell-gold.json' },
  { group: 'Hindi pages', label: 'चांदी बेचें (Sell silver)', path: 'content/pages/hi-sell-silver.json' },
  { group: 'Hindi pages', label: 'गिरवी सोना (Pledged gold)', path: 'content/pages/hi-pledged-gold.json' },
  { group: 'Hindi pages', label: 'सिक्के (Coins)', path: 'content/pages/hi-coins.json' },
  { group: 'Hindi pages', label: 'आज का रेट (Gold rate)', path: 'content/pages/hi-gold-rate.json' },
  { group: 'Hindi pages', label: 'ब्रांच (Branches)', path: 'content/pages/hi-branches.json' },
  { group: 'Hindi pages', label: 'हमारे बारे में (About)', path: 'content/pages/hi-about.json' },
  { group: 'Hindi pages', label: 'गैलरी (Gallery)', path: 'content/pages/hi-gallery.json' },
  { group: 'Hindi pages', label: 'समीक्षाएं (Reviews)', path: 'content/pages/hi-reviews.json' },
  { group: 'Hindi pages', label: 'ऑफ़र (Offers)', path: 'content/pages/hi-offers.json' },
  { group: 'Hindi pages', label: 'संपर्क (Contact)', path: 'content/pages/hi-contact.json' },
  { group: 'Hindi pages', label: 'ब्लॉग (Blog)', path: 'content/pages/hi-blog.json' },
]

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await checkSession(request, env))) return json({ error: 'unauthorised' }, 401)
  const gone = missing(env)
  if (gone.length) return json({ error: 'Not set up yet: missing ' + gone.join(', '), files: [] }, 503)
  return json({ files: FILES })
}
