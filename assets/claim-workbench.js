// Reusable EHR-style Chart-to-Claim vignette builder + 1-click summary copier (no answers stored client-side).
(function () {
  function createSelect(options, placeholder) {
    const sel = document.createElement('select');
    sel.className = 'wb-select';
    const empty = document.createElement('option');
    empty.value = '';
    empty.textContent = placeholder;
    sel.appendChild(empty);
    options.forEach((opt) => {
      const o = document.createElement('option');
      o.value = opt.value;
      o.textContent = opt.label;
      sel.appendChild(o);
    });
    return sel;
  }

  function initWorkbench() {
    const configEl = document.getElementById('workbench-config');
    if (!configEl) return;
    let config;
    try {
      config = JSON.parse(configEl.textContent);
    } catch (err) {
      return;
    }

    const containers = document.querySelectorAll('[data-claim-workbench]');
    const state = [];

    containers.forEach((container, idx) => {
      const title = container.getAttribute('data-vignette-title') || `Vignette ${idx + 1}`;
      const slots = Number(container.getAttribute('data-diag-slots') || 3);
      const linesCount = Number(container.getAttribute('data-claim-lines') || 2);
      const diagLetters = ['A', 'B', 'C', 'D'].slice(0, slots);

      const vState = {
        title,
        payer: '',
        diagnoses: {},
        lines: [],
        note: ''
      };
      state.push(vState);

      const wrap = document.createElement('div');
      wrap.className = 'wb-panel';

      // 1. Payer selector
      const payerGroup = document.createElement('div');
      payerGroup.className = 'wb-row';
      payerGroup.innerHTML = '<label class="wb-label">1. Target Payer(s)</label>';
      const payerSel = createSelect(config.payers || [], 'Select target payer...');
      payerSel.addEventListener('change', () => {
        vState.payer = payerSel.value;
      });
      payerGroup.appendChild(payerSel);
      wrap.appendChild(payerGroup);

      // 2. Box 21 ICD-10 sequence
      const diagGroup = document.createElement('div');
      diagGroup.className = 'wb-row';
      diagGroup.innerHTML = '<label class="wb-label">2. Box 21 ICD-10 Sequence (A = Primary)</label>';
      const diagGrid = document.createElement('div');
      diagGrid.className = 'wb-diag-grid';
      diagLetters.forEach((letter) => {
        const cell = document.createElement('div');
        cell.className = 'wb-diag-cell';
        const tag = document.createElement('span');
        tag.className = 'wb-letter';
        tag.textContent = letter;
        const sel = createSelect(config.diagnoses || [], `Select ${letter}...`);
        sel.addEventListener('change', () => {
          vState.diagnoses[letter] = sel.value;
        });
        cell.appendChild(tag);
        cell.appendChild(sel);
        diagGrid.appendChild(cell);
      });
      diagGroup.appendChild(diagGrid);
      wrap.appendChild(diagGroup);

      // 3. Box 24D/E Claim Lines
      const linesGroup = document.createElement('div');
      linesGroup.className = 'wb-row';
      linesGroup.innerHTML = '<label class="wb-label">3. CPT Lines, Modifiers &amp; Box 24E Pointers</label>';

      for (let l = 0; l < linesCount; l += 1) {
        const lineState = { cpt: '', modifier: 'None', route: '', pointers: [] };
        vState.lines.push(lineState);

        const row = document.createElement('div');
        row.className = 'wb-line-row';

        const lineNum = document.createElement('span');
        lineNum.className = 'wb-line-num';
        lineNum.textContent = `Line ${l + 1}`;
        row.appendChild(lineNum);

        const cptSel = createSelect(config.cpts || [], 'CPT code...');
        cptSel.addEventListener('change', () => {
          lineState.cpt = cptSel.value;
        });
        row.appendChild(cptSel);

        const modSel = createSelect(config.modifiers || [], 'Modifier...');
        modSel.addEventListener('change', () => {
          lineState.modifier = modSel.value || 'None';
        });
        row.appendChild(modSel);

        const routeSel = createSelect(config.lineRoutes || [], 'Bill to...');
        routeSel.addEventListener('change', () => {
          lineState.route = routeSel.value;
        });
        row.appendChild(routeSel);

        const ptrWrap = document.createElement('div');
        ptrWrap.className = 'wb-pointers';
        const ptrLabel = document.createElement('span');
        ptrLabel.className = 'wb-ptr-title';
        ptrLabel.textContent = '24E:';
        ptrWrap.appendChild(ptrLabel);

        diagLetters.forEach((letter) => {
          const lbl = document.createElement('label');
          lbl.className = 'wb-ptr-chip';
          const cb = document.createElement('input');
          cb.type = 'checkbox';
          cb.value = letter;
          cb.addEventListener('change', () => {
            if (cb.checked) {
              if (!lineState.pointers.includes(letter)) lineState.pointers.push(letter);
            } else {
              lineState.pointers = lineState.pointers.filter((x) => x !== letter);
            }
          });
          lbl.appendChild(cb);
          lbl.appendChild(document.createTextNode(letter));
          ptrWrap.appendChild(lbl);
        });

        row.appendChild(ptrWrap);
        linesGroup.appendChild(row);
      }
      wrap.appendChild(linesGroup);

      // 4. Brief medical necessity note
      const noteGroup = document.createElement('div');
      noteGroup.className = 'wb-row';
      noteGroup.innerHTML = '<label class="wb-label">4. Medical Necessity / Justification (1 short sentence)</label>';
      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'wb-input';
      input.placeholder = 'e.g., Medical exam justified by glaucoma follow-up; 92015 billed separately for Rx.';
      input.addEventListener('input', () => {
        vState.note = input.value.trim();
      });
      noteGroup.appendChild(input);
      wrap.appendChild(noteGroup);

      container.appendChild(wrap);
    });

    const copyBtn = document.getElementById('copy-session-summary');
    const previewBox = document.getElementById('session-summary-preview');
    const copyStatus = document.getElementById('copy-status');

    function buildSummary() {
      const lines = [];
      const qState = window.__lessonQuizState;
      if (qState && qState.total > 0) {
        lines.push(`**Knowledge Check:** ${qState.correct}/${qState.total} correct (${qState.answered} answered)`);
        qState.questions.forEach((q) => {
          lines.push(`- Q${q.number}: ${q.status}${q.chosen ? ` ("${q.chosen}")` : ''}`);
        });
        lines.push('');
      }

      lines.push('**Chart-to-Claim Answers:**');
      state.forEach((v) => {
        lines.push(`### ${v.title}`);
        lines.push(`- Payer: ${v.payer || '(not selected)'}`);
        const diagList = Object.entries(v.diagnoses)
          .filter(([, val]) => val)
          .map(([k, val]) => `${k}=${val}`)
          .join(', ');
        lines.push(`- Box 21: ${diagList || '(none selected)'}`);
        v.lines.forEach((ln, idx) => {
          if (!ln.cpt && ln.pointers.length === 0 && !ln.route) return;
          const ptrs = ln.pointers.length ? ln.pointers.join('') : '(none)';
          const mod = ln.modifier && ln.modifier !== 'None' ? ln.modifier : 'no mod';
          lines.push(`- Line ${idx + 1}: ${ln.cpt || '(no CPT)'} [${mod}] -> Bill: ${ln.route || '(unspecified)'} | Box 24E: ${ptrs}`);
        });
        lines.push(`- Note: ${v.note || '(blank)'}`);
        lines.push('');
      });

      return lines.join('\n');
    }

    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const text = buildSummary();
        if (previewBox) {
          previewBox.value = text;
          previewBox.style.display = 'block';
        }
        try {
          await navigator.clipboard.writeText(text);
          if (copyStatus) copyStatus.textContent = 'Copied! Paste (Cmd+V) into chat for review.';
        } catch (err) {
          if (previewBox) {
            previewBox.select();
          }
          if (copyStatus) copyStatus.textContent = 'Summary generated below—press Cmd+C and paste into chat.';
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWorkbench);
  } else {
    initWorkbench();
  }
})();
