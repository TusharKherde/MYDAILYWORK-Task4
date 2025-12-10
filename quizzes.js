function checkAuth() {
  const currentUser = JSON.parse(localStorage.getItem("currentUser")) || null
  if (!currentUser) {
    window.location.href = "login.html"
    return
  }
  document.getElementById("userGreeting").textContent = `Welcome, ${currentUser.username}!`
  return currentUser
}

function initializeQuizzes() {
  checkAuth()

  const quizzesList = document.getElementById("quizzesList")
  const quizzes = JSON.parse(localStorage.getItem("quizzes")) || []

  if (quizzes.length === 0) {
    quizzesList.innerHTML = `
      <div class="empty-state">
        <p>No quizzes available yet.</p>
        <a href="create.html" class="btn btn-primary">Create your first quiz</a>
      </div>
    `
    return
  }

  quizzes.forEach((quiz) => {
    const quizEl = document.createElement("div")
    quizEl.className = "quiz-item"
    quizEl.innerHTML = `
      <div class="quiz-info">
        <h3>${escapeHtml(quiz.title)}</h3>
        <p class="quiz-meta">By ${escapeHtml(quiz.author)} | ${quiz.questions.length} question${quiz.questions.length !== 1 ? "s" : ""}</p>
        <p class="quiz-description">${escapeHtml(quiz.description)}</p>
      </div>
      <div class="quiz-actions">
        <button class="btn btn-primary btn-small" onclick="startQuiz('${quiz.id}')">Take Quiz</button>
      </div>
    `
    quizzesList.appendChild(quizEl)
  })
}

function startQuiz(quizId) {
  localStorage.setItem("currentQuizId", quizId)
  window.location.href = "take.html"
}

function handleLogout() {
  localStorage.removeItem("currentUser")
  window.location.href = "index.html"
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

initializeQuizzes()
