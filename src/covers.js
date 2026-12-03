// Choisit l'image d'un événement :
// 1) sa photo (champ "img" dans Firestore, URL complète ou chemin /events/photo.jpg)
// 2) sinon, un visuel UM6P déduit du champ "category" ou des mots du titre.
import sport from './assets/covers/sport.svg'
import concert from './assets/covers/concert.svg'
import conference from './assets/covers/conference.svg'
import tech from './assets/covers/tech.svg'
import campus from './assets/covers/campus.svg'

const covers = { sport, concert, conference, tech, campus }
const rules = [
  ['sport', /sport|tournoi|foot|basket|match|course|olympi|athl/i],
  ['concert', /concert|musique|festival|soir[ée]e|danse|spectacle|th[ée][âa]tre/i],
  ['conference', /conf[ée]rence|forum|colloque|s[ée]minaire|talk|atelier|workshop|carri[èe]re/i],
  ['tech', /hackathon|code|robot|tech|innovation|ia\b|startup|data/i]
]

export function coverFor(event) {
  if (event.img) return event.img
  if (covers[event.category]) return covers[event.category]
  const text = `${event.title ?? ''} ${event.description ?? ''}`
  const hit = rules.find(([, re]) => re.test(text))
  return covers[hit ? hit[0] : 'campus']
}
