function initializeLogin() {
  const currentUser = JSON.parse(localStorage.getItem("currentUser")) || null

  // If already logged in, redirect to home
  if (currentUser) {
    window.location.href = "index.html"
    return
  }

  const loginForm = document.getElementById("loginForm")

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault()
    const usernameInput = document.getElementById("username")
    const username = usernameInput.value.trim()

    if (!username) {
      showAlert("Please enter a username", "error")
      return
    }

    if (username.length < 3) {
      showAlert("Username must be at least 3 characters", "error")
      return
    }

    // Save user to localStorage
    const user = {
      username,
      createdAt: new Date().toISOString(),
    }
    localStorage.setItem("currentUser", JSON.stringify(user))

    // Redirect to home
    window.location.href = "index.html"
  })
}

function showAlert(message, type) {
  const container = document.querySelector(".auth-card")
  const alert = document.createElement("div")
  alert.className = `alert alert-${type}`
  alert.textContent = message
  container.insertBefore(alert, container.firstChild)

  setTimeout(() => {
    alert.remove()
  }, 3000)
}

initializeLogin()
