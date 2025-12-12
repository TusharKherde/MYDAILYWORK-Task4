function initializeResults() {
  const currentUser = JSON.parse(localStorage.getItem("currentUser")) || null
  if (!currentUser) {
    window.location.href = "login.html"
    return
  }

  const resultData = JSON.parse(localStorage.getItem("lastResult"))

  if (!resultData) {
    document.getElementById("resultsContent").innerHTML = `
      <div style="text-align: center; padding: 2rem;">
        <p style="color: var(--text-secondary); margin-bottom: 1rem;">No results found.</p>
        <a href="quizzes.html" class="btn btn-primary">Take a Quiz</a>
      </div>
    `
    return
  }

  const scoreColor =
    resultData.percentage >= 70
      ? "var(--success-color)"
      : resultData.percentage >= 50
        ? "var(--warning-color)"
        : "var(--error-color)"

  const scoreMessage =
    resultData.percentage >= 70 ? "Excellent!" : resultData.percentage >= 50 ? "Good effort!" : "Keep practicing!"

  const content = document.getElementById("resultsContent")

  content.innerHTML = `
    <div class="results-container">
      <h1>${escapeHtml(resultData.quizTitle)}</h1>
      <div class="score-display" style="color: ${scoreColor};">${resultData.score}/${resultData.totalQuestions}</div>
      <div class="score-message" style="color: ${scoreColor};">${scoreMessage}</div>
      <div class="score-percentage">Score: ${resultData.percentage.toFixed(1)}%</div>
    </div>

    <div class="results-summary">
      <h2>Review Your Answers</h2>
      ${resultData.results
        .map(
          (result, index) => `
        <div class="result-item">
          <div class="result-question">
            <strong>Q${index + 1}: ${escapeHtml(result.question)}</strong>
            <div class="result-answer">
              <div class="result-answer-user">Your answer: ${escapeHtml(result.userAnswer)}</div>
              ${!result.isCorrect ? `<div class="result-answer-correct">Correct answer: ${escapeHtml(result.correctAnswer)}</div>` : ""}
            </div>
          </div>
          <span class="result-status ${result.isCorrect ? "result-correct" : "result-incorrect"}">
            ${result.isCorrect ? "✓ Correct" : "✗ Incorrect"}
          </span>
        </div>
      `,
        )
        .join("")}
    </div>

    <div class="results-actions">
      <a href="quizzes.html" class="btn btn-primary">Take Another Quiz</a>
      <a href="index.html" class="btn btn-secondary">Go Home</a>
    </div>
  `
}

function escapeHtml(text) {
  const map = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  }
  return text.replace(/[&<>"']/g, (m) => map[m])
}

initializeResults()
