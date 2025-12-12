// Quiz App State Management
class QuizApp {
  constructor() {
    this.currentUser = this.loadUser()
    this.currentPage = this.getCurrentPage()
    this.quizzes = this.loadQuizzes()
    this.currentQuiz = null
    this.currentAnswers = {}
    this.currentQuestionIndex = 0
    this.init()
  }

  init() {
    if (!this.currentUser && this.currentPage !== "login" && this.currentPage !== "index") {
      window.location.href = "login.html"
      return
    }

    if (this.currentPage === "index") {
      this.renderHomePage()
    } else if (this.currentPage === "login") {
      this.renderLoginPage()
    } else if (this.currentPage === "create") {
      this.renderCreatePage()
    } else if (this.currentPage === "quizzes") {
      this.renderQuizzesPage()
    } else if (this.currentPage === "take") {
      this.renderTakePage()
    } else if (this.currentPage === "results") {
      this.renderResultsPage()
    }
  }

  getCurrentPage() {
    const filename = window.location.pathname.split("/").pop() || "index.html"
    return filename.replace(".html", "") || "index"
  }

  // User Management
  loadUser() {
    const user = localStorage.getItem("currentUser")
    return user ? JSON.parse(user) : null
  }

  saveUser(username) {
    this.currentUser = { username, createdAt: new Date().toISOString() }
    localStorage.setItem("currentUser", JSON.stringify(this.currentUser))
  }

  logout() {
    localStorage.removeItem("currentUser")
    this.currentUser = null
    window.location.href = "login.html"
  }

  // Quiz Management
  loadQuizzes() {
    const quizzes = localStorage.getItem("quizzes")
    return quizzes ? JSON.parse(quizzes) : []
  }

  saveQuizzes() {
    localStorage.setItem("quizzes", JSON.stringify(this.quizzes))
  }

  generateId() {
    return "quiz_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9)
  }

  createQuiz(title, description, questions) {
    const quiz = {
      id: this.generateId(),
      title,
      description,
      author: this.currentUser.username,
      questions,
      createdAt: new Date().toISOString(),
    }
    this.quizzes.push(quiz)
    this.saveQuizzes()
    return quiz
  }

  getQuizById(id) {
    return this.quizzes.find((q) => q.id === id)
  }

  // Rendering Functions
  renderHeader() {
    const header = document.createElement("header")
    header.className = "header"
    header.innerHTML = `
            <div class="header-content">
                <div class="logo">QuizMaster</div>
                <nav>
                    <ul class="nav-menu">
                        <li><a href="index.html">Home</a></li>
                        ${
                          this.currentUser
                            ? `
                            <li><a href="quizzes.html">Browse Quizzes</a></li>
                            <li><a href="create.html">Create Quiz</a></li>
                        `
                            : ""
                        }
                    </ul>
                </nav>
                ${
                  this.currentUser
                    ? `
                    <div class="user-info">
                        <span>Welcome, <strong>${this.currentUser.username}</strong></span>
                        <button class="logout-btn" onclick="app.logout()">Logout</button>
                    </div>
                `
                    : ""
                }
            </div>
        `
    document.body.insertBefore(header, document.body.firstChild)
  }

  renderHomePage() {
    this.renderHeader()
    const app = document.getElementById("app")
    app.innerHTML = ""

    if (!this.currentUser) {
      app.innerHTML = `
                <div class="container">
                    <div class="hero">
                        <h1 class="hero-title">Welcome to QuizMaster</h1>
                        <p class="hero-subtitle">Create engaging quizzes and test your knowledge</p>
                        <div class="hero-actions">
                            <a href="login.html" class="btn btn-primary">Get Started</a>
                        </div>
                    </div>
                </div>
            `
    } else {
      app.innerHTML = `
                <div class="container">
                    <div class="hero">
                        <h1 class="hero-title">Welcome, ${this.currentUser.username}!</h1>
                        <p class="hero-subtitle">Explore quizzes or create your own</p>
                        <div class="hero-actions">
                            <a href="create.html" class="btn btn-primary">Create Quiz</a>
                            <a href="quizzes.html" class="btn btn-primary">Take a Quiz</a>
                        </div>
                    </div>
                </div>
            `
    }
  }

  renderLoginPage() {
    this.renderHeader()
    const app = document.getElementById("app")
    app.innerHTML = ""

    app.innerHTML = `
            <div class="auth-container">
                <div class="auth-card">
                    <h2 class="auth-card-title">Login</h2>
                    <form id="loginForm">
                        <div class="form-group">
                            <label for="username">Username</label>
                            <input type="text" id="username" name="username" required aria-label="Username">
                        </div>
                        <button type="submit" class="btn btn-primary btn-block">Login</button>
                    </form>
                </div>
            </div>
        `

    document.getElementById("loginForm").addEventListener("submit", (e) => {
      e.preventDefault()
      const username = document.getElementById("username").value.trim()
      if (username) {
        this.saveUser(username)
        window.location.href = "index.html"
      }
    })
  }

  renderCreatePage() {
    this.renderHeader()
    const app = document.getElementById("app")
    app.innerHTML = ""

    app.innerHTML = `
            <div class="container">
                <h1>Create Quiz</h1>
                <form id="createQuizForm">
                    <div class="form-group">
                        <label for="quizTitle">Quiz Title</label>
                        <input type="text" id="quizTitle" required aria-label="Quiz Title">
                    </div>
                    <div class="form-group">
                        <label for="quizDescription">Description</label>
                        <textarea id="quizDescription" aria-label="Quiz Description"></textarea>
                    </div>
                    <div id="questionsContainer"></div>
                    <button type="button" class="btn btn-secondary" id="addQuestionBtn">+ Add Question</button>
                    <button type="submit" class="btn btn-success" style="margin-left: 1rem;">Create Quiz</button>
                </form>
            </div>
        `

    let questionCount = 0

    const addQuestion = () => {
      questionCount++
      const questionDiv = document.createElement("div")
      questionDiv.className = "question-card"
      questionDiv.id = `question-${questionCount}`
      questionDiv.innerHTML = `
                <div class="question-card-header">
                    <h3 class="question-card-title">Question ${questionCount}</h3>
                </div>
                <div class="form-group">
                    <label for="question-text-${questionCount}">Question Text</label>
                    <input type="text" id="question-text-${questionCount}" class="question-text" required>
                </div>
                <div class="form-group">
                    <label>Answer Options</label>
                    <div class="options-container" id="options-${questionCount}">
                        ${[0, 1, 2, 3]
                          .map(
                            (i) => `
                            <div class="option-input-group">
                                <input type="radio" name="correct-${questionCount}" value="${i}" ${i === 0 ? "checked" : ""}>
                                <input type="text" placeholder="Option ${i + 1}" class="option-text" required>
                            </div>
                        `,
                          )
                          .join("")}
                    </div>
                </div>
                <button type="button" class="question-remove-btn" onclick="document.getElementById('question-${questionCount}').remove(); updateQuestionNumbers();">Remove Question</button>
            `
      document.getElementById("questionsContainer").appendChild(questionDiv)
    }

    window.updateQuestionNumbers = () => {
      const questions = document.querySelectorAll(".question-card")
      questions.forEach((q, i) => {
        q.querySelector(".question-card-title").textContent = `Question ${i + 1}`
      })
    }

    document.getElementById("addQuestionBtn").addEventListener("click", addQuestion)

    document.getElementById("createQuizForm").addEventListener("submit", (e) => {
      e.preventDefault()
      const title = document.getElementById("quizTitle").value
      const description = document.getElementById("quizDescription").value
      const questionElements = document.querySelectorAll(".question-card")

      if (questionElements.length === 0) {
        alert("Please add at least one question")
        return
      }

      const questions = Array.from(questionElements).map((qEl, index) => {
        const questionText = qEl.querySelector(".question-text").value
        const optionInputs = qEl.querySelectorAll(".option-text")
        const correctInput = qEl.querySelector('input[type="radio"]:checked')
        const options = Array.from(optionInputs).map((input) => input.value)
        const correctIndex = Number.parseInt(correctInput.value)

        return {
          id: index,
          question: questionText,
          options,
          correct: correctIndex,
        }
      })

      this.createQuiz(title, description, questions)
      alert("Quiz created successfully!")
      window.location.href = "quizzes.html"
    })

    addQuestion()
  }

  renderQuizzesPage() {
    this.renderHeader()
    const app = document.getElementById("app")
    app.innerHTML = ""

    app.innerHTML = `
            <div class="container">
                <h1>Available Quizzes</h1>
                <div id="quizzesList"></div>
            </div>
        `

    const quizzesList = document.getElementById("quizzesList")
    if (this.quizzes.length === 0) {
      quizzesList.innerHTML = '<p style="color: var(--text-secondary);">No quizzes available. Create one!</p>'
    } else {
      this.quizzes.forEach((quiz) => {
        const quizEl = document.createElement("div")
        quizEl.className = "quiz-item"
        quizEl.innerHTML = `
                    <div class="quiz-info">
                        <h3>${quiz.title}</h3>
                        <p class="quiz-meta">By ${quiz.author} | ${quiz.questions.length} questions</p>
                        <p style="color: var(--text-secondary); margin-top: 0.5rem;">${quiz.description}</p>
                    </div>
                    <div class="quiz-actions">
                        <button class="btn btn-primary btn-small" onclick="app.startQuiz('${quiz.id}')">Take Quiz</button>
                    </div>
                `
        quizzesList.appendChild(quizEl)
      })
    }
  }

  startQuiz(quizId) {
    this.currentQuiz = this.getQuizById(quizId)
    this.currentAnswers = {}
    this.currentQuestionIndex = 0
    localStorage.setItem("currentQuizId", quizId)
    window.location.href = "take.html"
  }

  renderTakePage() {
    this.renderHeader()
    const app = document.getElementById("app")
    app.innerHTML = ""

    const quizId = localStorage.getItem("currentQuizId")
    this.currentQuiz = this.getQuizById(quizId)

    if (!this.currentQuiz) {
      app.innerHTML = '<div class="container"><p>Quiz not found. <a href="quizzes.html">Go back</a></p></div>'
      return
    }

    this.currentQuestionIndex = 0
    this.currentAnswers = {}
    this.renderQuestion()
  }

  renderQuestion() {
    const app = document.getElementById("app")
    app.innerHTML = ""

    const question = this.currentQuiz.questions[this.currentQuestionIndex]
    const progress = ((this.currentQuestionIndex + 1) / this.currentQuiz.questions.length) * 100

    app.innerHTML = `
            <div class="container">
                <h1>${this.currentQuiz.title}</h1>
                <div class="quiz-progress">
                    <div class="quiz-progress-bar" style="width: ${progress}%"></div>
                </div>

                <div class="quiz-question">
                    <div class="quiz-question-number">Question ${this.currentQuestionIndex + 1} of ${this.currentQuiz.questions.length}</div>
                    <h2 class="quiz-question-title">${question.question}</h2>
                    <div class="quiz-options">
                        ${question.options
                          .map(
                            (option, index) => `
                            <label class="quiz-option">
                                <input type="radio" name="answer" value="${index}" onchange="app.selectAnswer(${index})">
                                <span class="quiz-option-label">${option}</span>
                            </label>
                        `,
                          )
                          .join("")}
                    </div>
                </div>

                <div class="quiz-nav">
                    <button class="btn btn-secondary" ${this.currentQuestionIndex === 0 ? "disabled" : ""} onclick="app.previousQuestion()">Previous</button>
                    <button class="btn btn-primary" onclick="app.nextQuestion()">
                        ${this.currentQuestionIndex === this.currentQuiz.questions.length - 1 ? "Finish" : "Next"}
                    </button>
                </div>
            </div>
        `

    const selectedAnswer = this.currentAnswers[this.currentQuestionIndex]
    if (selectedAnswer !== undefined) {
      const options = document.querySelectorAll('input[name="answer"]')
      options[selectedAnswer].checked = true
    }
  }

  selectAnswer(index) {
    this.currentAnswers[this.currentQuestionIndex] = index
  }

  previousQuestion() {
    if (this.currentQuestionIndex > 0) {
      this.currentQuestionIndex--
      this.renderQuestion()
    }
  }

  nextQuestion() {
    if (this.currentQuestionIndex < this.currentQuiz.questions.length - 1) {
      this.currentQuestionIndex++
      this.renderQuestion()
    } else {
      this.finishQuiz()
    }
  }

  finishQuiz() {
    let score = 0
    const results = []

    this.currentQuiz.questions.forEach((question, index) => {
      const userAnswer = this.currentAnswers[index]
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
      quizId: this.currentQuiz.id,
      quizTitle: this.currentQuiz.title,
      score,
      totalQuestions: this.currentQuiz.questions.length,
      percentage: (score / this.currentQuiz.questions.length) * 100,
      results,
      completedAt: new Date().toISOString(),
    }

    localStorage.setItem("lastResult", JSON.stringify(resultData))
    localStorage.removeItem("currentQuizId")
    window.location.href = "results.html"
  }

  renderResultsPage() {
    this.renderHeader()
    const app = document.getElementById("app")
    app.innerHTML = ""

    const resultData = JSON.parse(localStorage.getItem("lastResult"))

    if (!resultData) {
      app.innerHTML = '<div class="container"><p>No results found. <a href="quizzes.html">Take a quiz</a></p></div>'
      return
    }

    const scoreColor =
      resultData.percentage >= 70
        ? "var(--success-color)"
        : resultData.percentage >= 50
          ? "var(--warning-color)"
          : "var(--error-color)"
    const scoreMessage =
      resultData.percentage >= 70 ? "Great job!" : resultData.percentage >= 50 ? "Good effort!" : "Keep practicing!"

    app.innerHTML = `
            <div class="container">
                <div class="results-container">
                    <h1>${resultData.quizTitle}</h1>
                    <div class="score-display" style="color: ${scoreColor};">${resultData.score}/${resultData.totalQuestions}</div>
                    <div class="score-message" style="color: ${scoreColor};">${scoreMessage}</div>
                    <div class="score-message" style="font-size: 1.25rem; color: var(--text-secondary);">Score: ${resultData.percentage.toFixed(1)}%</div>
                </div>

                <div class="results-summary">
                    <h2 style="margin-bottom: 1.5rem;">Review Your Answers</h2>
                    ${resultData.results
                      .map(
                        (result, index) => `
                        <div class="result-item">
                            <div>
                                <strong>Q${index + 1}: ${result.question}</strong>
                                <div style="margin-top: 0.5rem;">
                                    <div>Your answer: ${result.userAnswer}</div>
                                    ${!result.isCorrect ? `<div style="color: var(--success-color);">Correct answer: ${result.correctAnswer}</div>` : ""}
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

                <div style="display: flex; gap: 1rem; justify-content: center;">
                    <a href="quizzes.html" class="btn btn-primary">Take Another Quiz</a>
                    <a href="index.html" class="btn btn-secondary">Go Home</a>
                </div>
            </div>
        `
  }
}

// Initialize App
const app = new QuizApp()
