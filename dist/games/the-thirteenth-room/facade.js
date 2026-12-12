(() => {
  'use strict';
  const {
    colours,
    objects,
    two
  } = Hotel;
  const palette = [
    ['#b53651', '#ff7d88', '#79233e'],
    ['#285caa', '#6fb9ff', '#173971'],
    ['#127564', '#6ddbb0', '#164a42'],
    ['#7e429c', '#d28deb', '#502673']
  ];
  const gold = '#e3b778';
  const props = [
    '<path d="M56 78C35 78 50 46 33 55Q23 61 31 65C30 52 40 59 37 69 34 82 47 85 60 83Z"/><ellipse cx="63" cy="68" rx="14" ry="17"/><path d="M52 52 50 33 60 40Q65 38 70 40L79 32 77 52Q73 62 63 60L67 81 59 81Z"/><path fill="#e9894a" d="M54 56q10 6 20 0v3q-12 7-20 0z"/><path d="M54 49l-11-2m11 5-11 2m33-4 10-2m-10 5 10 2" stroke="#39213a" stroke-width="1.5"/><g fill="#fbcb67"><ellipse cx="58" cy="48" rx="2" ry="2.7"/><ellipse cx="71" cy="48" rx="2" ry="2.7"/><circle cx="65" cy="63" r="2"/></g>',
    '<path d="M65 71 59 38Q74 53 65 71" fill="#492a31"/><path d="M62 49Q28 35 38 65Q43 49 62 49M62 48Q41 21 31 43Q50 38 62 48M62 47Q53 30 42 27Q55 18 62 47M62 45Q57 17 74 20Q65 28 62 45M62 47Q79 15 91 34Q73 33 62 47M62 48Q86 24 93 54Q79 40 62 48M62 47Q89 41 84 66Q76 50 62 47" fill="#173f38"/><path d="M49 65h29l-5 19H54Z" fill="#a04b2a"/><path d="M47 63h33v5H47z"/><path d="M54 70h20l-10 10Z" fill="#e9a554"/>',
    '<path d="M39 82h45v4H39Zm4 0L38 30q-3-6 3-7c16-1 24 19 39 12q8-10 10-2L55 82zm8-8 27-35c-13 5-19-9-30-9Z" fill-rule="evenodd"/><path d="M48 56 46 29m7 41-2-41m7 35-2-32m7 27-2-24m7 16-2-14m7 8-1-7" stroke="#945129" stroke-width="2"/><path d="M43 28 47 77m9-3 25-34" stroke="#cd7540" stroke-width="2"/><circle cx="43" cy="24" r="5"/><circle cx="87" cy="32" r="4"/>',
    '<rect x="40" y="68" width="45" height="17" rx="2"/><path fill="#985934" d="M43 71h39v9H43z"/><path d="M35 66h54v4H35zm38-8h6v10h-6z"/><ellipse cx="58" cy="64" rx="17" ry="3"/><path d="M76 59Q92 40 61 37" fill="none" stroke="#50253a" stroke-width="5"/><path d="M74 39Q57 39 47 19L35 54Q49 49 71 45Z" fill="#ae512d" stroke="#492635" stroke-width="2"/><ellipse cx="42" cy="36" rx="10" ry="20" transform="rotate(21 42 36)" stroke="#b55c37" stroke-width="3"/><circle cx="62" cy="75" r="2.5" fill="#f7bf62"/>'
  ];

  // Keep the background artwork in one viewBox. All room hit targets are
  // positioned proportionally, so zooming never separates them from the art.
  function building() {
    let sky = '';
    for (let i = 0; i < 112; i++) {
      const x = i * 101 % 700,
        y = i * 73 % 340;
      sky += '<circle cx="' + x + '" cy="' + y + '" r="' + (i % 5 ? .8 : 1.4) + '" fill="#ffdfbc" opacity=".7"/>';
    }
    let city = '';
    for (let i = 0; i < 22; i++) {
      const x = 34 * i,
        y = 280 + i * 131 % 137;
      city += '<path d="M' + x + ' ' + y + 'h7v-18h8v-9h4v9h8v18h7v400h-34Z" fill="#27233c"/>';
      for (let j = 0; j < 53; j++)
        if ((j * 7 + i) % 4 === 1)
          city += '<rect x="' + (x + 5 + 7 * (j % 4)) + '" y="' + (y + 8 + 13 * Math.floor(j / 4)) + '" width="3" height="6" fill="#ef9665" opacity=".56"/>';
    }
    let details = '';
    for (const x of [85, 216, 348, 480, 611]) {
      details += '<rect x="' + (x - 5) + '" y="135" width="13" height="403" fill="#242036"/><path d="M' + x + ' 141v397m4 0V141" stroke="#91604d"/>';
    }
    for (let i = 0; i < 3; i++) {
      const y = 150 + i * 130;
      const floor = 3 - i;
      details += '<path d="M46 ' + (y + 113) + 'h608v9H46z" fill="#302037" stroke="#b27e5a"/>';
      for (const x of [65, 635]) {
        details += '<g transform="translate(' + x + ' ' + (y + 51) + ')"><path d="M0-44v18m0 52v18M-12 0 0-20 12 0 0 20Z" stroke="#bd885d" fill="#38253a"/><text class="stone" y="6" font-size="18">' + floor + '</text></g>';
      }
    }
    const side = '<path fill="#352638" stroke="#926553" stroke-width="2" d="M48 544V138h12v-10h20v-10h46v-11h86V95h60V65h6V29h9V16h24V9h39v535Z"/><path d="M77 133h214V91h-8V49m-15 64H128m133 6H85m179 9H65m151-18V99h46" stroke="#dfa66c" fill="none"/><path d="M63 130v-12l9-32 9 32v12M265 95v-21l6-21 6 21v21" fill="#deb473"/><path d="M48 142h244v-9H48Z" fill="#352638" stroke="#d8a568"/>';
    return '<svg class="sky" aria-hidden="true" viewBox="0 0 700 576"><defs>' +
      '<linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#181a3c"/><stop offset=".46" stop-color="#674367"/><stop offset=".8" stop-color="#d77c67"/></linearGradient>' +
      '<radialGradient id="moon"><stop stop-color="#fff9d4" stop-opacity=".45"/><stop offset="1" stop-color="#ffdbac" stop-opacity="0"/></radialGradient>' +
      '<pattern id="folly" width="20" height="16" patternUnits="userSpaceOnUse"><path d="M0 0 10 8 20 0M0 5 10 13 20 5" fill="none" stroke="#a8745d"/></pattern>' +
      '</defs><rect width="700" height="576" fill="url(#dusk)"/>' + sky +
      '<circle cx="106" cy="51" r="92" fill="url(#moon)"/><path d="M120 19a34 34 0 1 0 18 51 33 33 0 0 1-18-51Z" fill="#fff1bf"/>' +
      '<path d="M12 89h175l-51-8-24 3-21-13-9 11-26 1zm505-28h178l-29-4-39-3-17-8-25 10z" fill="#e6a4ac" opacity=".28"/>' +
      '<path d="M596 65l4 16 12 4-12 3-4 16-4-16-12-3 12-4zm32-47 2 11 9 2-9 2-2 11-2-11-8-2 8-2z" fill="#ffefb8"/>' +
      city + side + '<g transform="translate(700) scale(-1 1)">' + side + '</g><rect x="290" y="9" width="120" height="135" fill="#382639"/>' +
      '<path fill="#211b31" d="M49 144h602v394H49z"/><path d="M80 145h540v389H80z" fill="#4e3241"/>' + details +
      '<text class="stone" x="205" y="86" letter-spacing="5" font-size="23">BELLE</text><text class="stone" x="494" y="86" letter-spacing="5" font-size="23">LUNE</text>' +
      '<rect x="39" y="535" width="622" height="41" fill="#2f2035"/><rect x="42" y="540" width="616" height="34" fill="url(#folly)"/><path d="M32 538h636M32 571h636" stroke="' + gold + '" stroke-width="3"/>' +
      '<path d="M224 576l29-40h194l29 40" fill="#30233c" stroke="#be8b5a" stroke-width="2"/>' +
      '<text class="stone" x="350" y="562" font-size="17" letter-spacing="4">HÔTEL BELLE LUNE</text></svg>';
  }

  function chamber(r) {
    const [body, light, shadow] = palette[r.c];
    const curtain = '<path d="M2 2h27Q29 39 14 52q8 19 10 41H2Z" fill="' + body + '"/>' +
      '<path d="M10 4Q19 30 10 51 6 68 9 93M18 3Q19 28 12 47q6 26 4 43" fill="none" stroke="' + light + '" stroke-width="3"/>' +
      '<path d="M2 1h29l-6 13Q8 11 2 20Z" fill="' + shadow + '"/><path d="m4 51 11-1v4H4Z" fill="' + gold + '"/><path d="M14 51q8 2 8 12" stroke="' + gold + '" stroke-width="2" fill="none"/>';
    return '<svg viewBox="0 0 124 118" aria-hidden="true"><defs><radialGradient id="lamp' + r.n + '" cx=".52" cy=".44" r=".73"><stop stop-color="#fff8c9"/><stop offset=".5" stop-color="#ffcb78"/><stop offset="1" stop-color="#b7563d"/></radialGradient></defs>' +
      '<rect width="124" height="118" fill="#2c2134"/>' +
      '<rect x="2" y="2" width="120" height="91" fill="url(#lamp' + r.n + ')"/>' +
      '<path d="M16 18h92M31 14v59m62-59v59M12 73h96" fill="none" stroke="#b66b42" stroke-width="2" opacity=".52"/><ellipse cx="62" cy="84" rx="41" ry="6" fill="#b95737"/>' +
      '<g fill="#382438">' + props[r.o] + '</g>' + curtain + '<g transform="translate(124) scale(-1 1)">' + curtain + '</g>' +
      '<path d="M2 1h120v92H2Zm0 4h120M2 92h120" fill="none" stroke="#d5a06a" stroke-width="2"/>' +
      '<path fill="#ac7154" d="M20 105h21v1H20Zm63 0h21v1H83Zm-40 .5 5-3v6zm38 0-5-3v6z"/>' +
      '<text class="number" x="62" y="112">' + two(r.n) + '</text></svg>';
  }

  function scene(rooms) {
    return building() + rooms.map(r => {
      const x = 90 + 132 * r.col,
        y = r.n === 13 ? 14 : 149 + 130 * (3 - r.floor);
      const desc = 'Room ' + two(r.n) + ', ' + (r.n === 13 ? 'penthouse' : 'floor ' + r.floor) +
        ', ' + colours[r.c] + ' curtains, ' + objects[r.o];
      return '<button data-door="' + r.n + '" class="door" title="' + desc + '" aria-label="' + desc + '" aria-pressed="false" style="left:' + (100 * x / 700) + '%;top:' + (100 * y / 576) + '%">' + chamber(r) + '</button>';
    }).join('');
  }
  window.drawHotel = scene;
})();
