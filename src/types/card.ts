export type TemplateId = 'mini-skyline' | 'window-night' | 'time-receipt'

export type CityId = 'hangzhou' | 'shanghai' | 'beijing' | 'chengdu' | 'shenzhen' | 'coast'

export type SkylineParticleMode = 'snow' | 'osmanthus' | 'off'

export type WindowMood = 'snow' | 'meteor' | 'calm'

export interface CardData {
  nickname: string
  cityId: CityId
  keyword2026: string
  wish2027: string
}

export interface CityLight {
  x: number
  y: number
  w?: number
}

export interface CityPreset {
  id: CityId
  name: string
  shortName: string
  enName: string
  coords: string
  backPath: string
  frontPath: string
  accentPaths: string[]
  warmLights: CityLight[]
  coolLights: CityLight[]
  hasWheel?: boolean
  wheelPos?: { x: number; y: number; r: number }
}
