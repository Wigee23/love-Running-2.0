(function () {
  'use strict';

  const STORAGE_KEY = 'lr_tracker_sessions';

  // ── Storage ───────────────────────────────────────────────────────────────

  function loadSessions() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveSessions(sessions) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    } catch {
      showToast('Could not save — storage may be full.');
    }
  }

  function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
  }

  // ── State ─────────────────────────────────────────────────────────────────

  let sessions = loadSessions();
  let activeTab = 'log';
  let sessionType = 'cardio';

  // ── DOM refs ──────────────────────────────────────────────────────────────

  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');
  const typeBtns = document.querySelectorAll('.type-btn');
  const cardioFields = document.getElementById('cardio-fields');
  const strengthFields = document.getElementById('strength-fields');
  const sessionForm = document.getElementById('session-form');
  const exercisesList = document.getElementById('exercises-list');
  const addExerciseBtn = document.getElementById('add-exercise');
  const historyList = document.getElementById('history-list');
  const compareA = document.getElementById('compare-a');
  const compareB = document.getElementById('compare-b');
  const compareBtn = document.getElementById('compare-btn');
  const compareResult = document.getElementById('compare-result');
  const dateInput = document.getElementById('session-date');
  const toast = document.getElementById('toast');

  // ── Tab switching ─────────────────────────────────────────────────────────

  tabBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeTab = btn.dataset.tab;
      tabBtns.forEach(function (b) {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
      });
      tabPanels.forEach(function (p) {
        p.hidden = p.id !== 'tab-' + activeTab;
      });
      if (activeTab === 'history') renderHistory();
      if (activeTab === 'compare') renderCompareSelectors();
    });
  });

  // ── Session type toggle ───────────────────────────────────────────────────

  typeBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      sessionType = btn.dataset.type;
      typeBtns.forEach(function (b) {
        b.classList.toggle('active', b === btn);
      });
      cardioFields.hidden = sessionType !== 'cardio';
      strengthFields.hidden = sessionType !== 'strength';
    });
  });

  // ── Exercise rows ─────────────────────────────────────────────────────────

  function addExerciseRow(exercise) {
    exercise = exercise || {};
    var row = document.createElement('div');
    row.className = 'exercise-row';
    row.innerHTML =
      '<input class="ex-name" type="text" placeholder="Exercise (e.g. Squat)" value="' + escAttr(exercise.name || '') + '" required>' +
      '<input class="ex-sets" type="number" min="1" placeholder="Sets" value="' + (exercise.sets || '') + '" required>' +
      '<input class="ex-reps" type="number" min="1" placeholder="Reps" value="' + (exercise.reps || '') + '" required>' +
      '<input class="ex-weight" type="number" min="0" step="0.5" placeholder="kg" value="' + (exercise.weight || '') + '">' +
      '<button type="button" class="remove-exercise" aria-label="Remove exercise">\u00d7</button>';
    row.querySelector('.remove-exercise').addEventListener('click', function () {
      row.remove();
    });
    exercisesList.appendChild(row);
  }

  addExerciseBtn.addEventListener('click', function () {
    addExerciseRow();
  });

  // ── Default date to today ─────────────────────────────────────────────────

  dateInput.value = new Date().toISOString().slice(0, 10);

  // ── Form submit ───────────────────────────────────────────────────────────

  sessionForm.addEventListener('submit', function (e) {
    e.preventDefault();

    var nameVal = document.getElementById('session-name').value.trim();
    var dateVal = dateInput.value;

    if (!nameVal) {
      showToast('Please enter a session name.');
      return;
    }
    if (!dateVal) {
      showToast('Please select a date.');
      return;
    }

    var session = {
      id: generateId(),
      type: sessionType,
      date: dateVal,
      name: nameVal
    };

    if (sessionType === 'cardio') {
      session.cardioType = document.getElementById('cardio-type').value;
      session.duration = parseFloat(document.getElementById('duration').value) || null;
      session.distance = parseFloat(document.getElementById('distance').value) || null;
      session.notes = document.getElementById('notes').value.trim();
    } else {
      var rows = exercisesList.querySelectorAll('.exercise-row');
      if (rows.length === 0) {
        showToast('Add at least one exercise.');
        return;
      }
      var valid = true;
      session.exercises = Array.from(rows).map(function (row) {
        var exName = row.querySelector('.ex-name').value.trim();
        var exSets = parseInt(row.querySelector('.ex-sets').value, 10);
        var exReps = parseInt(row.querySelector('.ex-reps').value, 10);
        var exWeight = parseFloat(row.querySelector('.ex-weight').value) || 0;
        if (!exName || isNaN(exSets) || isNaN(exReps)) {
          valid = false;
        }
        return { name: exName, sets: exSets, reps: exReps, weight: exWeight };
      });
      if (!valid) {
        showToast('Fill in name, sets, and reps for each exercise.');
        return;
      }
    }

    sessions.unshift(session);
    saveSessions(sessions);

    // Reset form
    sessionForm.reset();
    dateInput.value = new Date().toISOString().slice(0, 10);
    exercisesList.innerHTML = '';
    showToast('Session saved!');
  });

  // ── History ───────────────────────────────────────────────────────────────

  function renderHistory() {
    if (sessions.length === 0) {
      historyList.innerHTML = '<p class="empty-state">No sessions logged yet. Switch to Log Session to get started.</p>';
      return;
    }

    historyList.innerHTML = sessions.map(function (s) {
      var icon = s.type === 'cardio' ? '&#127939;' : '&#127947;';
      var summary = s.type === 'cardio'
        ? escHtml(s.cardioType) +
          (s.duration ? ' &middot; ' + s.duration + ' min' : '') +
          (s.distance ? ' &middot; ' + s.distance + ' km' : '')
        : s.exercises.length + ' exercise' + (s.exercises.length !== 1 ? 's' : '');

      var detail = s.type === 'cardio'
        ? (s.duration && s.distance
            ? '<div class="stat-row"><span>Pace</span><strong>' + calcPace(s.duration, s.distance) + '</strong></div>'
            : '') +
          (s.notes ? '<p class="session-notes">' + escHtml(s.notes) + '</p>' : '')
        : s.exercises.map(function (ex) {
            return '<div class="exercise-detail">' +
              '<span class="ex-detail-name">' + escHtml(ex.name) + '</span>' +
              '<span>' + ex.sets + '\u00d7' + ex.reps + (ex.weight ? ' @ ' + ex.weight + 'kg' : '') + '</span>' +
              '</div>';
          }).join('');

      return '<div class="session-card" data-id="' + s.id + '">' +
        '<div class="session-card-header">' +
          '<span class="session-badge">' + icon + '</span>' +
          '<div class="session-card-title">' +
            '<strong>' + escHtml(s.name) + '</strong>' +
            '<span class="session-meta">' + formatDate(s.date) + ' &middot; ' + summary + '</span>' +
          '</div>' +
          '<button class="delete-btn" data-id="' + s.id + '" aria-label="Delete session">\u00d7</button>' +
        '</div>' +
        '<div class="session-card-detail">' + detail + '</div>' +
        '</div>';
    }).join('');

    historyList.querySelectorAll('.session-card-header').forEach(function (header) {
      header.addEventListener('click', function (e) {
        if (e.target.classList.contains('delete-btn')) return;
        header.nextElementSibling.classList.toggle('open');
      });
    });

    historyList.querySelectorAll('.delete-btn').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var id = btn.dataset.id;
        if (!confirm('Delete this session?')) return;
        sessions = sessions.filter(function (s) { return s.id !== id; });
        saveSessions(sessions);
        renderHistory();
        showToast('Session deleted.');
      });
    });
  }

  // ── Compare ───────────────────────────────────────────────────────────────

  function renderCompareSelectors() {
    if (sessions.length === 0) {
      compareA.innerHTML = '<option value="">No sessions yet</option>';
      compareB.innerHTML = '<option value="">No sessions yet</option>';
      compareResult.innerHTML = '<p class="empty-state">Log some sessions first, then compare them here.</p>';
      return;
    }

    var opts = sessions.map(function (s) {
      return '<option value="' + s.id + '">' + formatDate(s.date) + ' \u2014 ' + escHtml(s.name) + '</option>';
    }).join('');

    compareA.innerHTML = opts;
    compareB.innerHTML = opts;
    if (sessions.length > 1) compareB.selectedIndex = 1;
    compareResult.innerHTML = '';
  }

  compareBtn.addEventListener('click', function () {
    var aId = compareA.value;
    var bId = compareB.value;
    if (!aId || !bId) return;
    if (aId === bId) {
      compareResult.innerHTML = '<p class="empty-state">Select two different sessions to compare.</p>';
      return;
    }
    var a = sessions.find(function (s) { return s.id === aId; });
    var b = sessions.find(function (s) { return s.id === bId; });
    if (!a || !b) return;

    compareResult.innerHTML =
      '<div class="compare-grid">' +
        '<div class="compare-col">' +
          '<h3>' + escHtml(a.name) + '</h3>' +
          '<p class="compare-date">' + formatDate(a.date) + '</p>' +
          renderSessionStats(a) +
        '</div>' +
        '<div class="compare-divider"></div>' +
        '<div class="compare-col">' +
          '<h3>' + escHtml(b.name) + '</h3>' +
          '<p class="compare-date">' + formatDate(b.date) + '</p>' +
          renderSessionStats(b) +
        '</div>' +
      '</div>' +
      renderCompareSummary(a, b);
  });

  function renderSessionStats(s) {
    if (s.type === 'cardio') {
      return statRow('Type', escHtml(s.cardioType)) +
        (s.duration != null ? statRow('Duration', s.duration + ' min') : '') +
        (s.distance != null ? statRow('Distance', s.distance + ' km') : '') +
        (s.duration && s.distance ? statRow('Pace', calcPace(s.duration, s.distance)) : '') +
        (s.notes ? '<p class="compare-notes">' + escHtml(s.notes) + '</p>' : '');
    }
    var totalSets = s.exercises.reduce(function (acc, ex) { return acc + ex.sets; }, 0);
    var totalVol = s.exercises.reduce(function (acc, ex) { return acc + ex.sets * ex.reps * ex.weight; }, 0);
    return statRow('Exercises', s.exercises.length) +
      statRow('Total sets', totalSets) +
      statRow('Total volume', totalVol.toFixed(1) + ' kg') +
      s.exercises.map(function (ex) {
        return '<div class="exercise-detail">' +
          '<span class="ex-detail-name">' + escHtml(ex.name) + '</span>' +
          '<span>' + ex.sets + '\u00d7' + ex.reps + (ex.weight ? ' @ ' + ex.weight + 'kg' : '') + '</span>' +
          '</div>';
      }).join('');
  }

  function statRow(label, value) {
    return '<div class="stat-row"><span>' + label + '</span><strong>' + value + '</strong></div>';
  }

  function renderCompareSummary(a, b) {
    if (a.type !== b.type) {
      return '<p class="compare-note">These sessions are different types — details shown side-by-side above.</p>';
    }
    if (a.type === 'cardio') {
      var lines = [];
      if (a.distance != null && b.distance != null) {
        var distDiff = (a.distance - b.distance).toFixed(1);
        lines.push(
          '<strong>' + escHtml(a.name) + '</strong> covered ' + Math.abs(distDiff) + ' km ' +
          (distDiff >= 0 ? 'more' : 'less') + ' than <strong>' + escHtml(b.name) + '</strong>.'
        );
      }
      if (a.duration != null && b.duration != null) {
        var durDiff = (a.duration - b.duration).toFixed(0);
        lines.push(
          'Duration was ' + Math.abs(durDiff) + ' min ' +
          (durDiff >= 0 ? 'longer' : 'shorter') + ' in <strong>' + escHtml(a.name) + '</strong>.'
        );
      }
      if (a.duration && a.distance && b.duration && b.distance) {
        lines.push(
          'Pace: ' + calcPace(a.duration, a.distance) + ' vs ' + calcPace(b.duration, b.distance) + '.'
        );
      }
      return lines.length
        ? '<div class="compare-summary">' + lines.map(function (l) { return '<p>' + l + '</p>'; }).join('') + '</div>'
        : '';
    }
    // strength
    var aVol = a.exercises.reduce(function (acc, ex) { return acc + ex.sets * ex.reps * ex.weight; }, 0);
    var bVol = b.exercises.reduce(function (acc, ex) { return acc + ex.sets * ex.reps * ex.weight; }, 0);
    var volDiff = (aVol - bVol).toFixed(1);
    return '<div class="compare-summary">' +
      '<p><strong>' + escHtml(a.name) + '</strong> total volume: ' + aVol.toFixed(1) + ' kg</p>' +
      '<p><strong>' + escHtml(b.name) + '</strong> total volume: ' + bVol.toFixed(1) + ' kg</p>' +
      '<p>' + Math.abs(volDiff) + ' kg ' + (volDiff >= 0 ? 'more' : 'less') + ' volume in <strong>' + escHtml(a.name) + '</strong>.</p>' +
      '</div>';
  }

  // ── Helpers ───────────────────────────────────────────────────────────────

  function escHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function escAttr(str) {
    return String(str).replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function formatDate(iso) {
    var parts = iso.split('-');
    return parts[2] + '/' + parts[1] + '/' + parts[0];
  }

  function calcPace(durationMins, distanceKm) {
    if (!distanceKm) return '\u2014';
    var pace = durationMins / distanceKm;
    var mins = Math.floor(pace);
    var secs = Math.round((pace - mins) * 60);
    return mins + ':' + (secs < 10 ? '0' : '') + secs + ' /km';
  }

  var toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('visible');
    }, 3000);
  }

})();
