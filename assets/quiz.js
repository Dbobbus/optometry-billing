// Reusable interactive multiple-choice quiz widget with immediate feedback and exportable state.
(function () {
  window.__lessonQuizState = {
    total: 0,
    answered: 0,
    correct: 0,
    questions: []
  };

  function initQuizzes() {
    const blocks = document.querySelectorAll('[data-quiz-block]');
    blocks.forEach((block) => {
      const cards = block.querySelectorAll('[data-question]');
      const scoreEl = block.querySelector('[data-quiz-score]');
      let answered = 0;
      let correctCount = 0;

      window.__lessonQuizState.total = cards.length;
      window.__lessonQuizState.questions = Array.from(cards).map((_, i) => ({
        number: i + 1,
        status: 'unanswered',
        chosen: ''
      }));

      function updateScore() {
        window.__lessonQuizState.answered = answered;
        window.__lessonQuizState.correct = correctCount;
        if (!scoreEl) return;
        scoreEl.textContent = `Score: ${correctCount} / ${cards.length} correct (${answered} of ${cards.length} answered)`;
      }

      cards.forEach((card, qIdx) => {
        const correctIdx = Number(card.getAttribute('data-correct-index'));
        const rationale = card.getAttribute('data-rationale') || '';
        const options = card.querySelectorAll('.quiz-option');
        const feedback = card.querySelector('.quiz-feedback');
        let resolved = false;

        options.forEach((btn, idx) => {
          btn.addEventListener('click', () => {
            if (resolved) return;
            resolved = true;
            answered += 1;

            options.forEach((o) => {
              o.disabled = true;
            });

            const isCorrect = idx === correctIdx;
            window.__lessonQuizState.questions[qIdx] = {
              number: qIdx + 1,
              status: isCorrect ? 'Correct' : 'Incorrect',
              chosen: btn.textContent.trim()
            };

            if (isCorrect) {
              correctCount += 1;
              btn.classList.add('is-correct');
              feedback.className = 'quiz-feedback visible correct';
              feedback.textContent = `Correct. ${rationale}`;
            } else {
              btn.classList.add('is-incorrect');
              if (options[correctIdx]) {
                options[correctIdx].classList.add('is-correct');
              }
              feedback.className = 'quiz-feedback visible incorrect';
              feedback.textContent = `Not quite. ${rationale}`;
            }

            updateScore();
          });
        });
      });

      updateScore();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initQuizzes);
  } else {
    initQuizzes();
  }
})();
