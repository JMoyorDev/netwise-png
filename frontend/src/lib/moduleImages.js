const MODULE_IMAGES = {
  'phishing awareness': '/images/phishing-awareness.jpg',
  phishing: '/images/phishing-awareness.jpg',
  'password security': '/images/password-security.jpg',
  password: '/images/password-security.jpg',
  'social engineering': '/images/social-engineering.jpg',
  'social': '/images/social-engineering.jpg',
}

export function getModuleImage(module) {
  const value = `${module?.title || ''} ${module?.category || ''}`.toLowerCase()
  const match = Object.keys(MODULE_IMAGES).find(key => value.includes(key))
  return match ? MODULE_IMAGES[match] : null
}

export const HOME_HERO_IMAGE = '/images/home-scam-warning.jpg'
