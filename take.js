function initializeTake() {
  const currentUser = JSON.parse(localStorage.getItem("currentUser")) || null
  if (!currentUser) {
    window.location.href = "login.html"
    return
  }

  const quizId = localStorage.getItem("currentQuizId")
  const quizzes = JSON.parse(localStorage.getItem("quizzes")) || []
  const quiz = quizzes.find((q) => q.id === quizId)

  if (!quiz) {
    document.getElementById("quizContent").innerHTML = `
      <div style="text-align: center; padding: 2rem;">
        <p style="color: var(--text-secondary); margin-bottom: 1rem;">Quiz not found.</p>
        <a href="quizzes.html" class="btn btn-primary">Back to Quizzes</a>
      </div>
    `
    return
  }

  let currentQuestionIndex = 0
  const answers = {}

  function renderQuestion() {
    const question = quiz.questions[currentQuestionIndex]
    const progress = ((currentQuestionIndex + 1) / quiz.questions.length) * 100

    const content = document.getElementById("quizContent")
    content.innerHTML = `
      <h1>${escapeHtml(quiz.title)}</h1>
      <div class="quiz-progress">
        <div class="quiz-progress-bar" style="width: ${progress}%"></div>
      </div>

      <div class="quiz-question">
        <div class="quiz-question-number">Question ${currentQuestionIndex + 1} of ${quiz.questions.length}</div>
        <h2 class="quiz-question-title">${escapeHtml(question.question)}</h2>
        <div class="quiz-options">
          ${question.options
            .map(
              (option, index) => `
              <label class="quiz-option">
                <input type="radio" name="answer" value="${index}" onchange="handleAnswerChange(${index})">
                <label style="margin: 0;">${escapeHtml(option)}</label>
              </label>
            `,
            )
            .join("")}
        </div>
      </div>

      <div class="quiz-nav">
        <button class="btn btn-secondary" ${currentQuestionIndex === 0 ? "disabled" : ""} onclick="handlePrevious()">Previous</button>
        <button class="btn btn-primary" onclick="handleNext()">
          ${currentQuestionIndex === quiz.questions.length - 1 ? "Finish Quiz" : "Next"}
        </button>
      </div>
    `

    // Restore selected answer if exists
    if (answers[currentQuestionIndex] !== undefined) {
      const options = content.querySelectorAll('input[name="answer"]')
      options[answers[currentQuestionIndex]].checked = true
    }
  }

  window.handleAnswerChange = (index) => {
    answers[currentQuestionIndex] = index
  }

  window.handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      currentQuestionIndex--
      renderQuestion()
    }
  }

  window.handleNext = () => {
    if (currentQuestionIndex < quiz.questions.length - 1) {
      currentQuestionIndex++
      renderQuestion()
    } else {
      finishQuiz()
    }
  }

  function finishQuiz() {
    let score = 0
    const results = []

    quiz.questions.forEach((question, index) => {
      const userAnswer = answers[index]
      const isCorrect = userAnswer === question.correct
      if (isCorrect) score++

      results.push({
        question: question.question,
        userAnswer: question.options[userAnswer] || "Not answered",
        correctAnswer: question.options[question.correct],
        isCorrect,
      })
    })

    const resultData = {
      quizId: quiz.id,
      quizTitle: quiz.title,
      score,
      totalQuestions: quiz.questions.length,
      percentage: (score / quiz.questions.length) * 100,
      results,
      completedAt: new Date().toISOString(),
    }

    localStorage.setItem("lastResult", JSON.stringify(resultData))
    localStorage.removeItem("currentQuizId")
    window.location.href = "results.html"
  }

  renderQuestion()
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

initializeTake()
