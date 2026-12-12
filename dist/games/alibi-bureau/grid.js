(function () {
  'use strict';

  const marksByState = {
    unknown: { symbol: '·', label: 'Unknown', next: 'excluded' },
    excluded: { symbol: '×', label: 'Excluded', next: 'present' },
    present: { symbol: '✓', label: 'Present', next: 'unknown' }
  };

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[ch]);
  }

  function cellKey(personId, roomId) {
    return JSON.stringify([String(personId), String(roomId)]);
  }

  function markedState(marks, personId, roomId) {
    const saved = marks?.[cellKey(personId, roomId)];
    return saved === 'excluded' || saved === 'present' ? saved : 'unknown';
  }

  function cycle(marks, personId, roomId) {
    const next = marksByState[markedState(marks, personId, roomId)].next;
    const key = cellKey(personId, roomId);
    if (next === 'unknown') {
      delete marks[key];
    } else {
      marks[key] = next;
    }
    return marks;
  }

  function symbol(state) {
    return '<span class="grid-symbol" aria-hidden="true" data-mark="' + state
      + '">' + marksByState[state].symbol + '</span>';
  }

  function render(caseData, marks = {}) {
    const { rooms, suspects } = caseData;
    const legend = Object.keys(marksByState).map(state =>
      '<li>' + symbol(state) + marksByState[state].label + '</li>'
    ).join('');
    const roomKey = rooms.map((room, index) =>
      '<li><b>' + (index + 1) + '</b> ' + escapeHTML(room.name) + '</li>'
    ).join('');
    const headings = rooms.map((room, index) => {
      const name = escapeHTML(room.name);
      return '<th scope="col" aria-label="' + name + '">'
        + '<span class="grid-column-number" aria-hidden="true">' + (index + 1) + '</span>'
        + '<span class="grid-column-name">' + name + '</span></th>';
    }).join('');
    const rows = suspects.map(person => {
      const cells = rooms.map(room => {
        const state = markedState(marks, person.id, room.id);
        const label = person.name + ', ' + room.name + ', ' + marksByState[state].label
          + '. Mark ' + marksByState[state].next + '.';
        return '<td><button type="button" class="grid-cell" data-do="grid-cell"'
          + ' data-person="' + escapeHTML(person.id) + '" data-room="' + escapeHTML(room.id)
          + '" data-mark="' + state + '" aria-label="' + escapeHTML(label) + '">'
          + symbol(state) + '</button></td>';
      }).join('');
      return '<tr><th scope="row">' + escapeHTML(person.name) + '</th>' + cells + '</tr>';
    }).join('');
    return '<section class="deduction-grid" aria-label="Room deductions">'
      + '<p class="grid-help">Where was everyone? Select a square to mark it excluded, then present. Select it again to clear it.</p>'
      + '<ul class="grid-legend" aria-label="Grid marks">' + legend + '</ul>'
      + '<ol class="grid-room-key" aria-label="Room numbers">' + roomKey + '</ol>'
      + '<div class="grid-scroll"><table class="grid-table">'
      + '<caption class="sr-only">Your deductions about each suspect’s location</caption>'
      + '<thead><tr><th scope="col">Suspect</th>' + headings + '</tr></thead>'
      + '<tbody>' + rows + '</tbody></table></div></section>';
  }

  globalThis.DeductionGrid = { render, cycle };
}());
