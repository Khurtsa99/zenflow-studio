// Ангийн төрөл бүр өөрийн өнгө, дүрслэлтэй
// bg = карт, fg = дүрс/текст, soft = туслах өнгө, deep = hero дэвсгэр, accent = тод өнгө
const THEMES = {
  hatha:    { photo: '1506126613408-eca07ce68773', bg: '#CFEBDD', fg: '#0B3B2C', soft: '#A9D9C0', deep: '#0F3D2E', accent: '#7EE0B0', pose: 'seated' },
  vinyasa:  { photo: '1544367567-0f2fcb009e0b', bg: '#C7DBFF', fg: '#0E2C6E', soft: '#9DBFF8', deep: '#11275E', accent: '#7FA9FF', pose: 'warrior' },
  power:    { photo: '1599901860904-17e6ed7083a0', bg: '#FAD27A', fg: '#4A2C00', soft: '#F2B84B', deep: '#4A3000', accent: '#FFC94D', pose: 'plank' },
  hiit:     { photo: '1571019613454-1cb2f99b2d8b', bg: '#FFB1A4', fg: '#5C1510', soft: '#FF8D7B', deep: '#5E1A12', accent: '#FF7A66', pose: 'jump' },
  pilates:  { photo: '1783841193384-4269c68aa050', bg: '#DDD0FF', fg: '#2B1A6B', soft: '#C2AEFB', deep: '#26175E', accent: '#B49CFF', pose: 'legraise' },
  crossfit: { photo: '1517836357463-d25dfeac3438', bg: '#FFC9A3', fg: '#2A1204', soft: '#FFA566', deep: '#1B1410', accent: '#FF6A1F', pose: 'barbell' },
  boxing:   { photo: '1517438322307-e67111335449', bg: '#FFC2C9', fg: '#4D0A14', soft: '#FF98A3', deep: '#4A0D18', accent: '#FF4D63', pose: 'glove' },
  strength: { photo: '1758875570600-8daf8d2f05f3', bg: '#E6D6B8', fg: '#33260F', soft: '#D2BB8E', deep: '#2E230F', accent: '#E8B65A', pose: 'kettlebell' },
  mobility: { photo: '1593431763017-c689a61b729a', bg: '#BDEBEA', fg: '#073B3B', soft: '#8FD8D6', deep: '#0A3B3C', accent: '#5FE3DF', pose: 'bridge' },
  jump:     { photo: '1770026136375-9b9d038300e1', bg: '#FBE08A', fg: '#3F3000', soft: '#F6CE55', deep: '#3C3008', accent: '#FFD84D', pose: 'rope' },
}
const KEYS = Object.keys(THEMES)

export function typeKey(name = '') {
  const n = name.toLowerCase()
  if (n.includes('crossfit') || n.includes('wod') || n.includes('кроссфит')) return 'crossfit'
  if (n.includes('box') || n.includes('kick') || n.includes('бокс')) return 'boxing'
  if (n.includes('kettle') || n.includes('strength') || n.includes('weight') || n.includes('хүч')) return 'strength'
  if (n.includes('mobility') || n.includes('stretch') || n.includes('барих') || n.includes('сунгалт')) return 'mobility'
  if (n.includes('rope') || n.includes('jump') || n.includes('скакалк')) return 'jump'
  if (n.includes('hatha')) return 'hatha'
  if (n.includes('vinyasa') || n.includes('flow')) return 'vinyasa'
  if (n.includes('power')) return 'power'
  if (n.includes('hiit') || n.includes('cardio')) return 'hiit'
  if (n.includes('pilates')) return 'pilates'
  let h = 0
  for (const c of n) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return KEYS[h % KEYS.length]
}

const U = (id, w = 900) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`
export const photoFor = (name, w) => U(THEMES[typeKey(name)].photo, w)
export const typeImage = (type, w) => type?.image_url || photoFor(type?.name, w)
export const typeTheme = (name) => THEMES[typeKey(name)]
export const poseFor = (name) => THEMES[typeKey(name)].pose
export const themeByIndex = (i) => THEMES[KEYS[i % KEYS.length]]

// CrossFit багуудын лого зураг (/classes/*.jpg): өөрийн дэвсгэр өнгөтэй
const LIGHT_LOGOS = ['alpha-team', 'clan', 'delta-team', 'foxtrot', 'kriss-cross', 'snatch']
export const isLogo = (type) => (type?.image_url || '').startsWith('/classes/')
export function logoBg(type) {
  const f = (type?.image_url || '').split('/').pop().replace(/\.\w+$/, '')
  if (f === 'clan') return '#F4F5F7'
  return LIGHT_LOGOS.includes(f) ? '#FFFFFF' : '#0A0A0A'
}
