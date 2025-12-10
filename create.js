function checkAuth() {
  const currentUser = JSON.parse(localStorage.getItem("currentUser")) || null
  if (!currentUser) {
    window.location.href = "login.html"
    return
  }
  document.getElementById("userGreeting").textContent = `Welcome, ${currentUser.username}!`
  return currentUser
}

function initializeCreate() {
  checkAuth()

  let questionCount = 0
  const addQuestionBtn = document.getElementById("addQuestionBtn")
  const createQuizForm = document.getElementById("createQuizForm")

  window.updateQuestionNumbers = () => {
    const questions = document.querySelectorAll(".question-card")
    questions.forEach((q, i) => {
      q.querySelector(".question-card-title").textContent = `Question ${i + 1}`
    })
  }

  function addQuestion() {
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
        <input type="text" id="question-text-${questionCount}" class="question-text" required placeholder="Enter your question">
      </div>
      <div class="form-group">
        <label>Answer Options (select correct answer)</label>
        <div class="options-container" id="options-${questionCount}">
          ${[0, 1, 2, 3]
            .map(
              (i) => `
              <div class="option-input-group">
                <input type="radio" name="correct-${questionCount}" value="${i}" ${i === 0 ? "checked" : ""} aria-label="Correct answer option ${i + 1}">
                <input type="text" placeholder="Option ${i + 1}" class="option-text" required>
              </div>
            `,
            )
            .join("")}
        </div>
      </div>
      <button type="button" class="question-remove-btn" onclick="removeQuestion(${questionCount})">Remove Question</button>
    `

    document.getElementById("questionsContainer").appendChild(questionDiv)
    window.updateQuestionNumbers()
  }

  window.removeQuestion = (id) => {
    const element = document.getElementById(`question-${id}`)
    if (element) {
      element.remove()
      window.updateQuestionNumbers()
    }
  }

  addQuestionBtn.addEventListener("click", addQuestion)

  createQuizForm.addEventListener("submit", (e) => {
    e.preventDefault()
    const title = document.getElementById("quizTitle").value.trim()
    const description = document.getElementById("quizDescription").value.trim()
    const questionElements = document.querySelectorAll(".question-card")

    if (!title) {
      showAlert("Please enter a quiz title", "error")
      return
    }

    if (questionElements.length === 0) {
      showAlert("Please add at least one question", "error")
      return
    }

    const questions = Array.from(questionElements).map((qEl, index) => {
      const questionText = qEl.querySelector(".question-text").value.trim()
      const optionInputs = qEl.querySelectorAll(".option-text")
      const correctInput = qEl.querySelector('input[type="radio"]:checked')
      const options = Array.from(optionInputs).map((input) => input.value.trim())
      const correctIndex = Number.parseInt(correctInput.value)

      if (!questionText || options.some((opt) => !opt)) {
        throw new Error("Please fill in all question and option fields")
      }

      return {
        id: index,
        question: questionText,
        options,
        correct: correctIndex,
      }
    })

    try {
      const quizzes = JSON.parse(localStorage.getItem("quizzes")) || []
      const currentUser = JSON.parse(localStorage.getItem("currentUser"))

      const newQuiz = {
        id: "quiz_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9),
        title,
        description,
        author: currentUser.username,
        questions,
        createdAt: new Date().toISOString(),
      }

      quizzes.push(newQuiz)
      localStorage.setItem("quizzes", JSON.stringify(quizzes))

      showAlert("Quiz created successfully! Redirecting...", "success")
      setTimeout(() => {
        window.location.href = "quizzes.html"
      }, 1500)
    } catch (error) {
      showAlert(error.message || "Error creating quiz", "error")
    }
  })

  // Add initial question
  addQuestion()
}

function showAlert(message, type) {
  const container = document.querySelector(".container")
  const alert = document.createElement("div")
  alert.className = `alert alert-${type}`
  alert.textContent = message
  container.insertBefore(alert, container.firstChild)

  if (type !== "success") {
    setTimeout(() => {
      alert.remove()
    }, 4000)
  }
}

function handleLogout() {
  localStorage.removeItem("currentUser")
  window.location.href = "index.html"
}

initializeCreate()
