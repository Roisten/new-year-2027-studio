import type { CityId, CityPreset } from '../types/card'

/**
 * All city skylines share a unified flat vector coordinate box:
 * width = 300 (x: 0..300), baseline = 64 (y: 12..64).
 * frontPath uses fill-rule="evenodd" to preserve clean architectural cutouts
 * (e.g., Shanghai WFC aperture, Beijing CCTV loop, Hangzhou Gate arch).
 */
export const CITIES: CityPreset[] = [
  {
    id: 'hangzhou',
    name: '杭州',
    shortName: '杭州',
    enName: 'HANGZHOU',
    coords: '30.27°N 120.15°E',
    backPath:
      'M0,64 L0,52 Q28,42 62,48 Q98,54 134,47 Q172,40 206,50 Q246,56 278,44 Q292,40 300,45 L300,64 Z',
    frontPath: [
      // Far left trees / embankment
      'M0,64 L0,57 L22,57 L24,52 L28,52 L30,57 L36,57 L36,64 Z',
      // 雷峰塔 (Leifeng Pagoda) centered at x=54
      'M40,64 L40,58 L44,58 L44,52 L40,52 L44.5,48 L45,44 L41.5,44 L45.5,40.5 L46,37 L43,37 L47,33.5 L47.8,30.5 L45,30.5 L49.2,27 L50.5,24.5 L53,22.5 L54,18 L55,22.5 L57.5,24.5 L58.8,27 L63,30.5 L60.2,30.5 L61,33.5 L65,37 L62,37 L62.5,40.5 L66.5,44 L63,44 L63.5,48 L68,52 L64,52 L64,58 L68,58 L68,64 Z',
      // West Lake subtle arch bridge x=72..112
      'M72,64 L72,58 Q92,49 112,58 L112,64 L103,64 Q92,55.5 81,64 Z',
      // 大金球 (Hangzhou International Conference Center) centered at x=142
      'M118,64 L118,57 L128,57 A18,18 0 1,1 156,57 L166,57 L166,64 Z',
      // Low mid buildings
      'M170,64 L170,48 L182,48 L182,43 L190,43 L190,64 Z',
      // 杭州之门 (Hangzhou Gate H-arch twin towers) x=196..244
      'M196,64 L196,58 L201,58 L204,19 L208,14 L212.5,14 L211,34 Q220,38.5 229,34 L227.5,14 L232,14 L236,19 L239,58 L244,58 L244,64 L231,64 L229,43 Q220,40.5 211,43 L209,64 Z',
      // 奥体莲花碗 (Olympic Lotus Stadium) x=250..294
      'M249,64 L252,55 Q257,49 262,55 Q267,46 272,53 Q277,46 282,55 Q287,49 292,55 L295,64 Z',
      // Right low bank
      'M294,64 L294,58 L300,58 L300,64 Z',
    ].join(' '),
    accentPaths: [
      'M126.5,43 L157.5,43',
      'M125.5,48.5 L158.5,48.5',
      'M128,37.5 L156,37.5',
      'M142,27.5 L142,56.5',
      'M45.5,52 L62.5,52',
      'M47,44 L61,44',
      'M48.5,37 L59.5,37',
      'M206.5,24 L205.5,56',
      'M233.5,24 L234.5,56',
      'M210.5,34.5 Q220,38.5 229.5,34.5',
    ],
    warmLights: [
      { x: 52.5, y: 39, w: 3 },
      { x: 52.5, y: 46, w: 3 },
      { x: 52.5, y: 54, w: 3 },
      { x: 136, y: 45, w: 4 },
      { x: 144, y: 45, w: 4 },
      { x: 174, y: 52, w: 2 },
      { x: 185, y: 47, w: 2 },
      { x: 206, y: 26, w: 2 },
      { x: 232, y: 26, w: 2 },
      { x: 206, y: 38, w: 2 },
      { x: 232, y: 38, w: 2 },
    ],
    coolLights: [
      { x: 133, y: 40, w: 3 },
      { x: 148, y: 40, w: 3 },
      { x: 174, y: 57, w: 3 },
      { x: 206, y: 47, w: 2 },
      { x: 232, y: 47, w: 2 },
      { x: 264, y: 57, w: 3 },
      { x: 278, y: 57, w: 3 },
    ],
  },
  {
    id: 'shanghai',
    name: '上海',
    shortName: '上海',
    enName: 'SHANGHAI',
    coords: '31.23°N 121.47°E',
    backPath:
      'M0,64 L0,49 L18,49 L18,44 L34,44 L34,51 L52,51 L52,42 L68,42 L68,53 L124,53 L124,41 L142,41 L142,49 L254,49 L254,39 L272,39 L272,48 L300,48 L300,64 Z',
    frontPath: [
      // Bund silhouettes on far left
      'M0,64 L0,52 L16,52 L16,46 L22,46 L24,42 L26,46 L32,46 L32,54 L48,54 L48,47 L66,47 L66,64 Z',
      // 东方明珠 (Oriental Pearl Tower) centered at x=104
      'M89,64 L96,49 L101,49 L101,48 A7.5,7.5 0 0,1 101,37 L101,31 A4.5,4.5 0 0,1 101,22.5 L102.8,22.5 L102.8,16 L104,13.5 L105.2,16 L105.2,22.5 L107,22.5 A4.5,4.5 0 0,1 107,31 L107,37 A7.5,7.5 0 0,1 107,48 L107,49 L112,49 L119,64 L114,64 L108.5,51 L105.5,51 L105.5,64 L102.5,64 L102.5,51 L99.5,51 L94,64 Z',
      // Inner triangle gaps for Pearl tripod legs handled by polygon shape above; low podium:
      'M126,64 L126,46 L146,46 L146,64 Z',
      // 金茂大厦 (Jin Mao Tower) x=156..176
      'M156,64 L156,42 L159,42 L159,36 L161.5,36 L161.5,31 L163.5,31 L163.5,27 L165,27 L166,20.5 L167,27 L168.5,27 L168.5,31 L170.5,31 L170.5,36 L173,36 L173,42 L176,42 L176,64 Z',
      // 环球金融中心 (SWFC bottle opener) x=186..212 (evenodd aperture cutout!)
      'M186,64 L191,17 L207,17 L212,64 Z M194.5,21 L194.5,26.5 L203.5,26.5 L203.5,21 Z',
      // 上海中心 (Shanghai Tower) x=222..246
      'M222,64 L225.5,24 L231.5,14 L238.5,12.5 L243,24 L245.5,64 Z',
      // Right Lujiazui blocks
      'M256,64 L256,46 L272,46 L272,53 L286,53 L286,44 L300,44 L300,64 Z',
    ].join(' '),
    accentPaths: [
      'M100.5,26.5 L107.5,26.5',
      'M97.2,42.5 L110.8,42.5',
      'M166,21 L166,58',
      'M193,34 L205,34',
      'M192,45 L206,45',
      'M227,27 Q234,32 242,26',
      'M226,41 Q234,46 243,40',
      'M225,53 Q234,58 244,52',
    ],
    warmLights: [
      { x: 102.5, y: 26, w: 3 },
      { x: 102, y: 41, w: 4 },
      { x: 162, y: 47, w: 2 },
      { x: 168, y: 51, w: 2 },
      { x: 196, y: 39, w: 2 },
      { x: 201, y: 49, w: 2 },
      { x: 230, y: 35, w: 2.5 },
      { x: 237, y: 47, w: 2.5 },
      { x: 261, y: 51, w: 2 },
    ],
    coolLights: [
      { x: 132, y: 51, w: 3 },
      { x: 139, y: 55, w: 2 },
      { x: 162, y: 39, w: 2 },
      { x: 195, y: 53, w: 3 },
      { x: 231, y: 23, w: 2 },
      { x: 235, y: 54, w: 3 },
      { x: 291, y: 49, w: 2 },
    ],
  },
  {
    id: 'beijing',
    name: '北京',
    shortName: '北京',
    enName: 'BEIJING',
    coords: '39.90°N 116.40°E',
    backPath:
      'M0,64 L0,52 L30,52 L30,48 L96,48 L96,53 L172,53 L172,44 L196,44 L196,51 L252,51 L252,47 L300,47 L300,64 Z',
    frontPath: [
      // Left wall
      'M0,64 L0,58 L26,58 L26,64 Z',
      // 天坛祈年殿 (Temple of Heaven) centered at x=60
      'M34,64 L34,60 L38,60 L38,56 L42,56 L42,51 L38,51 L46,45.5 L47,43 L42.5,43 L50.5,37.5 L51.5,35 L47.5,35 L58.5,27.5 L60,23.5 L61.5,27.5 L72.5,35 L68.5,35 L69.5,37.5 L77.5,43 L73,43 L74,45.5 L82,51 L78,51 L78,56 L82,56 L82,60 L86,60 L86,64 Z',
      // Low mid transition
      'M96,64 L96,53 L112,53 L112,64 Z',
      // 央视大楼 (CCTV Headquarters cantilevered loop) x=122..166 (evenodd window cutout!)
      'M124,64 L132,27 L149,25 L164,29 L160,64 L151,64 L153.5,38.5 L143,39.5 L139.5,56 L149,56 L149,64 Z M139.5,33 L154,32 L154,34 L139.5,35 Z',
      // Mid CBD low blocks
      'M176,64 L176,47 L194,47 L194,64 Z',
      // 中国尊 (CITIC Tower / China Zun) centered at x=220
      'M208,64 Q212,48 212.5,34 Q212,21 208.5,14.5 L231.5,14.5 Q228,21 227.5,34 Q228,48 232,64 Z',
      // Far right courtyard gate eaves
      'M248,64 L248,55 L245,55 L253,48 L279,48 L287,55 L284,55 L284,64 L300,64 L300,59 L288,59 L288,64 Z',
    ].join(' '),
    accentPaths: [
      'M42,51 L78,51',
      'M46,43 L74,43',
      'M50.5,35 L69.5,35',
      'M133,31 L149,29 L162,33',
      'M210,19 L230,19',
      'M212.5,32 L227.5,32',
      'M212,46 L228,46',
      'M251,55 L281,55',
    ],
    warmLights: [
      { x: 56, y: 52.5, w: 3 },
      { x: 61, y: 52.5, w: 3 },
      { x: 217, y: 25, w: 2.5 },
      { x: 221, y: 38, w: 2.5 },
      { x: 216, y: 52, w: 2.5 },
      { x: 260, y: 57, w: 3 },
      { x: 269, y: 57, w: 3 },
    ],
    coolLights: [
      { x: 134, y: 40, w: 2.5 },
      { x: 156, y: 44, w: 2.5 },
      { x: 155, y: 53, w: 2.5 },
      { x: 182, y: 52, w: 3 },
      { x: 222, y: 25, w: 2 },
      { x: 216, y: 38, w: 2 },
      { x: 222, y: 52, w: 2 },
    ],
  },
  {
    id: 'chengdu',
    name: '成都',
    shortName: '成都',
    enName: 'CHENGDU',
    coords: '30.57°N 104.07°E',
    backPath:
      'M0,64 L0,46 L34,34 L62,45 L98,31 L132,44 L168,36 L204,45 L242,32 L276,43 L300,38 L300,64 Z',
    frontPath: [
      // 安顺廊桥 / 望江楼 pavilion + arch bridge x=12..98
      'M0,64 L0,56 L16,56 L16,50 L12,50 L19,44 L20,39 L16,39 L24,33 L26,29 L28,33 L36,39 L32,39 L33,44 L40,50 L36,50 L36,55 L96,55 L96,64 L88,64 Q82,58 76,64 L68,64 Q62,58 56,64 L48,64 Q42,58 36,64 Z',
      // Mid riverfront blocks
      'M106,64 L106,49 L122,49 L122,64 Z',
      // 天府熊猫塔 (339 TV Tower) centered at x=146
      'M138,64 L143,32 L140,32 L139,28 L142.5,25.5 L144.8,25.5 L145.3,16 L146,12.5 L146.7,16 L147.2,25.5 L149.5,25.5 L153,28 L152,32 L149,32 L154,64 L150,64 L147.5,35 L144.5,35 L142,64 Z',
      // Low buildings between tower and twins
      'M166,64 L166,46 L184,46 L184,52 L198,52 L198,64 Z',
      // 金融城双子塔 (Financial City Twin Towers) x=208..264
      'M208,64 L208,24 L212,21 L226,21 L228,24 L228,64 Z',
      'M240,64 L240,26 L242,23 L256,23 L260,26 L260,64 Z',
      // Far right low skyline
      'M268,64 L268,49 L284,49 L284,45 L300,45 L300,64 Z',
    ].join(' '),
    accentPaths: [
      'M19,44 L33,44',
      'M21,39 L31,39',
      'M140.5,29 L151.5,29',
      'M208,29 L228,29',
      'M208,37 L228,37',
      'M208,45 L228,45',
      'M208,53 L228,53',
      'M240,31 L260,31',
      'M240,39 L260,39',
      'M240,47 L260,47',
      'M240,55 L260,55',
    ],
    warmLights: [
      { x: 24, y: 46, w: 3 },
      { x: 46, y: 57, w: 3 },
      { x: 64, y: 57, w: 3 },
      { x: 144, y: 28, w: 4 },
      { x: 211, y: 31, w: 14 },
      { x: 243, y: 33, w: 14 },
      { x: 211, y: 47, w: 14 },
      { x: 243, y: 49, w: 14 },
    ],
    coolLights: [
      { x: 111, y: 53, w: 3 },
      { x: 171, y: 50, w: 3 },
      { x: 211, y: 39, w: 14 },
      { x: 243, y: 41, w: 14 },
      { x: 274, y: 53, w: 3 },
    ],
  },
  {
    id: 'shenzhen',
    name: '深圳',
    shortName: '深圳',
    enName: 'SHENZHEN',
    coords: '22.54°N 114.06°E',
    backPath:
      'M0,64 L0,50 L24,50 L24,44 L44,44 L44,52 L88,52 L88,43 L112,43 L112,51 L178,51 L178,45 L218,45 L218,52 L268,52 L268,42 L300,42 L300,64 Z',
    frontPath: [
      // Left bay blocks
      'M0,64 L0,54 L22,54 L22,49 L40,49 L40,64 Z',
      // 春笋 / 华润大厦 (China Resources Tower) centered at x=66
      'M54,64 Q56,42 62,25 L66,20 L70,25 Q76,42 78,64 Z',
      // Low Futian transition blocks
      'M92,64 L92,47 L110,47 L110,53 L126,53 L126,42 L134,42 L134,64 Z',
      // 平安金融中心 (Ping An Finance Centre) centered at x=152
      'M141,64 L144,24 L149,17 L151.3,17 L152,11.5 L152.7,17 L155,17 L160,24 L163,64 Z',
      // Mid blocks
      'M172,64 L172,49 L186,49 L186,64 Z',
      // 京基100 (Kingkey 100) x=196..218
      'M196,64 L196,30 Q207,18 218,30 L218,64 Z',
      // 地王大厦 (Diwang / Shun Hing Square) x=228..250 with twin antennas
      'M228,64 L228,33 L233,33 L233,21 L234.4,21 L234.4,33 L243.6,33 L243.6,21 L245,21 L245,33 L250,33 L250,64 Z',
      // Right coastal skyline
      'M258,64 L258,48 L274,48 L274,54 L286,54 L286,45 L300,45 L300,64 Z',
    ].join(' '),
    accentPaths: [
      'M66,21 L66,62',
      'M57,40 L75,40',
      'M59.5,31 L72.5,31',
      'M152,18 L152,62',
      'M146,27 L158,27',
      'M144,41 L160,41',
      'M199,31 L199,62',
      'M215,31 L215,62',
      'M239,34 L239,62',
    ],
    warmLights: [
      { x: 64, y: 34, w: 3 },
      { x: 63, y: 47, w: 2 },
      { x: 147, y: 32, w: 3 },
      { x: 153, y: 46, w: 3 },
      { x: 202, y: 36, w: 3 },
      { x: 209, y: 48, w: 3 },
      { x: 235, y: 40, w: 3 },
      { x: 242, y: 50, w: 3 },
    ],
    coolLights: [
      { x: 27, y: 53, w: 3 },
      { x: 66, y: 53, w: 3 },
      { x: 98, y: 52, w: 2 },
      { x: 148, y: 24, w: 2 },
      { x: 153, y: 36, w: 2 },
      { x: 205, y: 28, w: 4 },
      { x: 235, y: 48, w: 3 },
      { x: 263, y: 53, w: 3 },
    ],
  },
  {
    id: 'coast',
    name: '通用海滨',
    shortName: '海滨',
    enName: 'COASTLINE',
    coords: '24.48°N 118.09°E',
    backPath:
      'M0,64 L0,54 Q32,45 68,53 Q112,60 156,56 Q204,50 248,55 Q278,57 300,52 L300,64 Z',
    frontPath: [
      // Left headland + tapered lighthouse centered at x=46
      'M0,64 L0,56 Q28,51 58,54 Q76,56 88,61 L88,64 Z',
      'M40,54 L42.5,31 L41,31 L41,28 L43,28 L43,24.5 L46,21.5 L49,24.5 L49,28 L51,28 L51,31 L49.5,31 L52,54 Z',
      // Small cottage beside lighthouse
      'M56,55 L56,47 L69,47 L73,50 L73,56 Z',
      // Cable-stayed sea bridge deck & pylons x=92..216
      'M92,64 L92,58 L216,58 L216,64 L212,64 L212,60 L96,60 L96,64 Z',
      'M120,58 L122.5,30 L125,30 L127.5,58 Z',
      'M184,58 L186.5,30 L189,30 L191.5,58 Z',
      // Minimalist sailboat centered at x=156
      'M146,61 L167,61 L163,64 L150,64 Z',
      'M155,60 L155,44 L166,59 Z',
      'M153.5,60 L153.5,48 L146.5,59 Z',
      // Right coastal promenade & terrace buildings
      'M222,64 L222,55 L276,55 L276,51 L292,51 L292,56 L300,56 L300,64 Z',
    ].join(' '),
    accentPaths: [
      // Bridge stay cables left pylon
      'M123.7,32 L98,58',
      'M123.7,36 L106,58',
      'M123.7,40 L114,58',
      'M123.7,32 L144,58',
      'M123.7,36 L137,58',
      'M123.7,40 L130,58',
      // Bridge stay cables right pylon
      'M187.7,32 L168,58',
      'M187.7,36 L175,58',
      'M187.7,40 L182,58',
      'M187.7,32 L212,58',
      'M187.7,36 L204,58',
      'M187.7,40 L196,58',
      // Lighthouse stripe bands
      'M42.2,37 L49.8,37',
      'M41.4,45 L50.6,45',
    ],
    warmLights: [
      { x: 44.5, y: 25.5, w: 3 },
      { x: 60, y: 50, w: 2.5 },
      { x: 66, y: 50, w: 2.5 },
      { x: 228, y: 58, w: 3 },
      { x: 280, y: 54, w: 3 },
    ],
    coolLights: [
      { x: 108, y: 58.5, w: 2 },
      { x: 140, y: 58.5, w: 2 },
      { x: 174, y: 58.5, w: 2 },
      { x: 202, y: 58.5, w: 2 },
      { x: 286, y: 54, w: 2 },
    ],
    hasWheel: true,
    wheelPos: { x: 252, y: 38, r: 15.5 },
  },
]

export function getCityById(id: CityId): CityPreset {
  return CITIES.find((city) => city.id === id) ?? CITIES[0]!
}
