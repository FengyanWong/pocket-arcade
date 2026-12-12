(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const palette = [
    ['#53493e', '#a39272', '#faeed5', '#ec6633', '#d4ab79'],
    ['#163859', '#3c88a9', '#ffd956', '#fffbe8', '#a3e1e7'],
    ['#202c36', '#38343d', '#ffcf36', '#ffe982', '#f3b428'],
    ['#243957', '#54618d', '#edc4a7', '#ffdab1', '#82cced'],
    ['#7d432c', '#ba6a42', '#f5cc95', '#f5e2b0', '#f3ae60']
  ];
  const markings = [
    '<path d="M76 48Q85 19 113 30L120 52Q126 84 105 94Q73 100 62 75Q78 67 76 48" fill="#ee6936"/><path d="M78 46Q88 18 113 34Q95 29 78 46" fill="#ffb35b"/>',
    '<path d="M52 54Q69 22 90 21Q122 20 120 53L109 63 108 76Q87 67 68 63Z" fill="#fff9e7"/><path d="M52 52L118 40 120 48 102 49 62 60Z" fill="#193750"/><path d="M67 35Q76 15 99 21L110 26 85 28Z" fill="#2ca0c3"/><path d="M66 57Q93 84 121 50L121 65Q94 88 66 57" fill="#1e3f50"/>',
    '<path d="M69 46Q76 24 101 26L119 36 118 53 99 68 64 58Z" fill="#fff8df"/><path d="M58 44Q74 11 104 22L109 28 91 35 80 64 59 54Z" fill="#262b32"/><path d="M88 42L99 26 116 31 121 52 107 62 97 56Z" fill="#e3422c"/>',
    '<path d="M47 61Q72 36 55 9L79 20 75 6 102 23 95 14Q126 26 119 51L113 59Q101 29 77 48Z" fill="#536197"/><path d="M81 47L101 28 114 34Q106 37 111 45L126 50 107 58 100 75 87 51Z" fill="#fff1d5"/><path d="M89 48L99 45Q96 64 115 64L111 69Q93 68 89 48" fill="#1d3347"/>',
    '<path d="M54 46Q85 21 114 33L107 39Q85 35 54 46M68 53L104 44 120 54Q109 68 117 79Q95 78 68 53" fill="#fff1cd"/><path d="M63 49L114 38 118 44 95 49Z" fill="#663627"/>'
  ];
  function bird(i) {
    const [dark, middle, belly, breast, tip] = palette[i];
    const face = i < 3 ? '' : 'translate(144 0) scale(-1 1)';
    const tail = i === 4 ? 'M52 84 5 56 14 88 57 104Z' : 'M62 84 9 119 23 118 14 127 65 104Z';
    const spots = Array.from({length: 5}, (_, n) =>
      '<path d="M' + (80 + n * 6) + ' ' + (94 - (n % 2) * 5) + 'l2 5 3-5" fill="' + dark + '" opacity=".26"/>').join('');
    return `<svg class="bird" viewBox="0 0 144 144" aria-hidden="true">
      <g transform="${face}" stroke-linejoin="round">
        <path d="M65 105 60 128l-7 3m8-3 6 3m19-27-2 24-5 3m6-3 7 3" fill="none" stroke="#41292a" stroke-width="3.3" stroke-linecap="round"/>
        <g class="body">
          <path d="${tail}" fill="${dark}" stroke="#283337" stroke-width="1.8"/>
          <path d="M32 98Q45 65 55 45C73 6 116 15 120 47L122 74Q122 112 84 116Q47 116 32 98Z" fill="${middle}" stroke="#25373a" stroke-width="1.8"/>
          <path d="M41 98Q67 95 71 59L114 39Q131 86 107 104Q82 127 41 98" fill="${belly}"/>
          <path d="M70 60Q109 36 117 50L122 68Q120 96 97 85Z" fill="${breast}"/>
          ${markings[i]}${spots}
          <path class="beak" d="M115 42 139 46 117 49Z" fill="#28252c"/>
          <path d="M116 49 137 46 119 53Z" fill="#744233"/>
          <circle cx="102" cy="41" r="7.1" fill="#251f29" stroke="#f8d69b" stroke-width="1.2"/>
          <circle cx="104" cy="39.5" r="2.1" fill="white"/>
          <g class="wing">
            <path d="M29 103Q39 63 61 58C89 52 91 86 61 95Q45 103 29 103" fill="${dark}"/>
            <path d="M35 96Q48 57 67 61Q78 62 76 68Q52 74 35 96" fill="${middle}"/>
            <path d="M46 79Q61 70 78 71L74 79 62 79 44 86Z" fill="${tip}"/>
            <path d="M37 98 59 84M49 95 72 83M53 68 59 66" fill="none" stroke="${tip}" opacity=".6" stroke-width="2" stroke-linecap="round"/>
          </g>
        </g>
      </g>
    </svg>`;
  }
  const forest = Array.from({length: 58}, (_, i) => {
    const x = i * 20, scale = .42 + .65 * Math.cos(i * 8) ** 2 + Math.abs(29 - i) / 34;
    return `<use href="#pine" x="${x / scale}" y="${385 / scale}" transform="scale(${scale})" fill="${i % 3 ? '#589383' : '#37786d'}"/>`;
  }).join('');
  const bough = Object.freeze(`<path d="M-10 0Q80 125 290 54Q340 35 365 10Q245 99 97 51L93-10Z" fill="#0d433f"/>
    <path d="M50 37Q71 81 75 190M134 64Q200 99 236 13M251 68Q280 74 319 113M64 72Q123 107 162 121" fill="none" stroke="#0d433f" stroke-width="6"/>
    ${Array.from({length:32}, (_,i)=>{
       const x = (i * 43) % 360, y = 79 * Math.sin(x / 110) + 28 * Math.cos(6.7*i);
       return `<use href="#leaf" fill="${['#235d53','#164b49','#4d8061'][i%3]}" transform="translate(${x} ${y}) rotate(${i*79}) scale(${.8 + (i%5)/6})"/>`;
    }).join('')}
    <use href="#leaf" transform="translate(73 140) rotate(119)" fill="#174e49"/>
    <use href="#leaf" transform="translate(75 170) rotate(53)" fill="#21584f"/>
    <use href="#fruit" x="75" y="190"/><use href="#fruit" x="305" y="104"/>`);
  $('landscape').innerHTML = `<svg viewBox="0 0 1100 420" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#7cbabe"/><stop offset=".45" stop-color="#ffdeb0"/><stop offset=".9" stop-color="#ffc083"/></linearGradient>
      <path id="pine" d="M0-152-20-95-9-101-29-65-14-69-42-13-18-24-32 0H31L16-26 38-13 13-69 27-61 9-105 20-95Z"/>
      <path id="leaf" d="M0 0Q23-32 72-18Q43 16 0 0"/>
      <g id="fruit"><circle r="10" cx="-8" fill="#f1773b"/><circle cx="9" r="9" fill="#e6a642"/><circle cy="15" r="9" fill="#bc4630"/></g>
      <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".63" numOctaves="3" stitchTiles="stitch"/></filter>
    </defs>
    <rect width="1100" height="420" fill="url(#sky)"/>
    <circle fill="#fff1b6" opacity=".28" cx="551" cy="125" r="115"/><circle fill="#fff0b0" cx="551" cy="125" r="93"/>
    <path d="M70 133Q342 95 530 129L209 153ZM1035 83Q809 67 648 98L908 99Z" fill="#fff1c8" opacity=".6"/>
    <path d="M0 101 132 123 305 183 426 152 577 213 805 113 1000 140 1100 78V420H0Z" fill="#dc9a80"/>
    <path d="M0 162Q137 145 293 192T573 218 929 154 1100 131V420H0Z" fill="#829e87"/>
    ${forest}
    <path d="M0 202Q490 404 1100 194V420H0Z" fill="#20584f"/>
    <g>${bough}</g><g transform="translate(1100 3) scale(-.93 .86)">${bough}</g>
    <path d="M0 337Q312 269 579 337T1100 308V420H0Z" fill="#123e3f"/>
    <rect width="1100" height="420" filter="url(#grain)" opacity=".13" style="mix-blend-mode:multiply"/>
  </svg>`;
  $('perches').innerHTML = Chorus.birds.map(({name}, i) =>
    `<button class="singer" data-key="${i}" aria-label="${name}, key ${i + 1}"><span class="halo"></span><span class="note">♪</span>${bird(i)}
     <span class="label"><b>${i+1}</b><span>${name}</span></span></button>`).join('');
})();
