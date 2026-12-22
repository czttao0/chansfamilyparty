// Storybook SVG illustrations for the 5 falling foods.
// No text labels or warning badges on falling items — players recognize them by shape & size!

window.FOOD_DEFS = {
  japan_carrot: {
    id: 'japan_carrot',
    name: '日本蘿蔔',
    legendDesc: '',
    width: 44,
    height: 50,
    scores: {
      qq: 20,
      miffy: 10,
      beehung: 0,
      beemui: 0,
      empty: 0,
    },
    svg: `
      <svg viewBox="0 0 80 92" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <!-- Leafy crown -->
        <path d="M40 28 C33 15, 22 10, 20 18 C18 24, 29 27, 36 30" fill="#52B768" stroke="#4A3525" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M40 27 C39 11, 40 6, 45 10 C48 13, 45 22, 42 29" fill="#63CC78" stroke="#4A3525" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M42 28 C48 16, 58 13, 60 20 C61 25, 51 28, 44 30" fill="#46A15A" stroke="#4A3525" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
        <!-- Plump short Japanese carrot body -->
        <path d="M40 27 C23 27, 17 42, 23 58 C28 73, 35 84, 40 86 C45 84, 52 73, 57 58 C63 42, 57 27, 40 27 Z" fill="#F26B29" stroke="#4A3525" stroke-width="4" stroke-linejoin="round"/>
        <!-- Soft highlight -->
        <path d="M29 41 C28 48, 30 57, 33 64" fill="none" stroke="#FF9B66" stroke-width="4" stroke-linecap="round"/>
        <!-- Cute ridges -->
        <path d="M26 49 Q34 51 39 49" fill="none" stroke="#C94E18" stroke-width="3" stroke-linecap="round"/>
        <path d="M42 61 Q49 62 53 60" fill="none" stroke="#C94E18" stroke-width="3" stroke-linecap="round"/>
        <path d="M33 72 Q39 74 44 72" fill="none" stroke="#C94E18" stroke-width="2.5" stroke-linecap="round"/>
      </svg>
    `,
  },

  australia_carrot: {
    id: 'australia_carrot',
    name: '澳洲蘿蔔',
    legendDesc: '',
    width: 66,
    height: 78,
    scores: {
      qq: 10,
      miffy: 10,
      beehung: 0,
      beemui: 0,
      empty: 0,
    },
    svg: `
      <svg viewBox="0 0 88 112" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <!-- Taller leafy top -->
        <path d="M43 29 C34 14, 18 7, 17 17 C16 24, 30 28, 39 31" fill="#52B768" stroke="#4A3525" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M44 28 C40 10, 44 4, 49 9 C53 13, 48 23, 46 30" fill="#6ED482" stroke="#4A3525" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M46 29 C54 14, 69 9, 71 19 C72 25, 58 29, 49 32" fill="#46A15A" stroke="#4A3525" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
        <!-- Long tapered Australian carrot body -->
        <path d="M44 27 C24 27, 21 43, 27 65 C33 88, 39 103, 44 106 C49 103, 55 88, 61 65 C67 43, 64 27, 44 27 Z" fill="#F59432" stroke="#4A3525" stroke-width="4" stroke-linejoin="round"/>
        <!-- Highlight -->
        <path d="M33 41 C31 53, 34 69, 38 82" fill="none" stroke="#FFBC70" stroke-width="4.2" stroke-linecap="round"/>
        <!-- Ridges -->
        <path d="M29 45 Q37 47 45 45" fill="none" stroke="#D17019" stroke-width="3" stroke-linecap="round"/>
        <path d="M42 58 Q51 60 58 57" fill="none" stroke="#D17019" stroke-width="3" stroke-linecap="round"/>
        <path d="M33 72 Q41 74 49 71" fill="none" stroke="#D17019" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M40 87 Q46 88 52 86" fill="none" stroke="#D17019" stroke-width="2.6" stroke-linecap="round"/>
      </svg>
    `,
  },

  big_meat: {
    id: 'big_meat',
    name: '大肉扒',
    legendDesc: '',
    width: 82,
    height: 68,
    scores: {
      qq: -10,
      miffy: -10,
      beehung: 20,
      beemui: 10,
      empty: 0,
    },
    svg: `
      <svg viewBox="0 0 112 92" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <!-- Bone sticking out -->
        <path d="M74 39 L94 24 C99 20, 105 24, 103 30 C108 32, 108 40, 101 42 L81 55" fill="#FFF7E8" stroke="#4A3525" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <!-- Big meat side/thickness -->
        <path d="M12 46 C10 66, 26 81, 52 80 C76 79, 89 65, 88 49 L86 38 C86 55, 72 68, 50 69 C28 70, 12 56, 12 46 Z" fill="#B64940" stroke="#4A3525" stroke-width="4" stroke-linejoin="round"/>
        <!-- Big meat top face -->
        <path d="M14 40 C16 20, 34 11, 58 14 C78 17, 89 29, 86 44 C82 61, 64 70, 44 69 C24 68, 12 56, 14 40 Z" fill="#DF6B60" stroke="#4A3525" stroke-width="4" stroke-linejoin="round"/>
        <!-- Inner fat ring -->
        <path d="M23 41 C25 27, 39 20, 56 23 C70 25, 78 33, 76 43 C73 54, 59 61, 44 60 C30 59, 21 51, 23 41 Z" fill="none" stroke="#FCE7DD" stroke-width="5" stroke-linecap="round"/>
        <!-- Marbling / highlight -->
        <ellipse cx="47" cy="40" rx="14" ry="9" transform="rotate(-10 47 40)" fill="#FFF2E8" stroke="#4A3525" stroke-width="3.2"/>
        <ellipse cx="47" cy="40" rx="6" ry="3.5" transform="rotate(-10 47 40)" fill="#E3D2C3"/>
        <path d="M28 33 Q33 27 42 26" fill="none" stroke="#F79B92" stroke-width="3.5" stroke-linecap="round"/>
      </svg>
    `,
  },

  small_meat: {
    id: 'small_meat',
    name: '小肉塊',
    legendDesc: '',
    width: 46,
    height: 39,
    scores: {
      qq: -10,
      miffy: -10,
      beehung: 10,
      beemui: 10,
      empty: 0,
    },
    svg: `
      <svg viewBox="0 0 88 74" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <!-- Small bone -->
        <path d="M55 39 L72 28 C76 25, 81 28, 79 33 C84 35, 83 41, 77 42 L60 52" fill="#FFF7E8" stroke="#4A3525" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
        <!-- Cute little meat chunk -->
        <path d="M12 40 C12 22, 26 14, 42 17 C55 20, 62 30, 60 44 C58 56, 44 63, 30 61 C17 59, 11 51, 12 40 Z" fill="#D97352" stroke="#4A3525" stroke-width="4.8" stroke-linejoin="round"/>
        <!-- Gloss highlight -->
        <path d="M23 30 C28 24, 37 23, 44 25" fill="none" stroke="#F6B094" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="31" cy="43" r="3" fill="#B55538"/>
        <circle cx="43" cy="47" r="2.5" fill="#B55538"/>
      </svg>
    `,
  },

  garlic_bread: {
    id: 'garlic_bread',
    name: '蒜蓉包',
    legendDesc: '請閃避',
    width: 84,
    height: 38,
    scores: {
      qq: -20,
      miffy: -20,
      beehung: -20,
      beemui: -20,
      empty: 0,
    },
    // Long oval baguette with diagonal garlic-herb butter slices — NO warning glow or badge!
    svg: `
      <svg viewBox="0 0 140 60" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <!-- Lower toasted baguette crust -->
        <path d="M8 31 C8 47, 26 53, 70 53 C114 53, 132 47, 132 31 C132 16, 114 9, 70 9 C26 9, 8 16, 8 31 Z" fill="#C98A3A" stroke="#4A3525" stroke-width="4" stroke-linejoin="round"/>
        <!-- Golden baked top surface -->
        <path d="M12 28 C13 15, 31 10, 70 10 C109 10, 127 15, 128 28 C128 39, 110 44, 70 44 C30 44, 12 39, 12 28 Z" fill="#EDB758"/>
        <!-- Highlight along baguette crown -->
        <path d="M24 19 Q70 13 116 19" fill="none" stroke="#F8D98E" stroke-width="4" stroke-linecap="round"/>
        <!-- Diagonal sliced cuts filled with garlic-herb butter -->
        <path d="M35 12 L25 41 L32 42 L42 11 Z" fill="#FBE89E" stroke="#4A3525" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M58 10 L48 44 L55 44 L65 10 Z" fill="#FBE89E" stroke="#4A3525" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M82 10 L72 44 L79 44 L89 10 Z" fill="#FBE89E" stroke="#4A3525" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M105 12 L95 42 L102 41 L112 13 Z" fill="#FBE89E" stroke="#4A3525" stroke-width="2.4" stroke-linejoin="round"/>
        <!-- Subtle garlic-butter herb specks inside cuts & on top -->
        <g fill="#4E944F">
          <circle cx="33" cy="24" r="1.9"/>
          <circle cx="30" cy="33" r="1.6"/>
          <circle cx="56" cy="20" r="1.9"/>
          <circle cx="54" cy="31" r="2.1"/>
          <circle cx="52" cy="39" r="1.6"/>
          <circle cx="80" cy="19" r="1.9"/>
          <circle cx="77" cy="29" r="2.1"/>
          <circle cx="76" cy="38" r="1.7"/>
          <circle cx="104" cy="22" r="1.8"/>
          <circle cx="100" cy="33" r="1.8"/>
          <ellipse cx="21" cy="29" rx="2.1" ry="1.3" transform="rotate(-25 21 29)"/>
          <ellipse cx="44" cy="25" rx="2.2" ry="1.3" transform="rotate(-15 44 25)"/>
          <ellipse cx="68" cy="23" rx="2" ry="1.2" transform="rotate(20 68 23)"/>
          <ellipse cx="92" cy="28" rx="2.1" ry="1.3" transform="rotate(-18 92 28)"/>
          <ellipse cx="118" cy="27" rx="2" ry="1.2" transform="rotate(15 118 27)"/>
        </g>
        <!-- Outer crisp lineart redraw for clean storybook edges -->
        <path d="M8 31 C8 47, 26 53, 70 53 C114 53, 132 47, 132 31 C132 16, 114 9, 70 9 C26 9, 8 16, 8 31 Z" fill="none" stroke="#4A3525" stroke-width="4" stroke-linejoin="round"/>
      </svg>
    `,
  },
};

window.FOOD_ORDER = [
  'japan_carrot',
  'australia_carrot',
  'big_meat',
  'small_meat',
  'garlic_bread',
];
