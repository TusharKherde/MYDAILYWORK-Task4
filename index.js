// Load user and update UI
function initializeIndex() {
  const currentUser = JSON.parse(localStorage.getItem("currentUser")) || null
  const browseNav = document.getElementById("browseNav")
  const createNav = document.getElementById("createNav")
  const userGreeting = document.getElementById("userGreeting")
  const username = document.getElementById("username")
  const logoutBtn = document.getElementById("logoutBtn")
  const heroActions = document.getElementById("heroActions")

  if (currentUser) {
    // User is logged in
    browseNav.style.display = "inline"
    createNav.style.display = "inline"
    userGreeting.style.display = "inline"
    username.textContent = currentUser.username
    logoutBtn.style.display = "inline-block"

    heroActions.innerHTML = `
      <a href="create.html" class="btn btn-primary">Create Quiz</a>
      <a href="quizzes.html" class="btn btn-primary">Take a Quiz</a>
    `
  } else {
    // User not logged in
    browseNav.style.display = "none"
    createNav.style.display = "none"
    userGreeting.style.display = "none"
    logoutBtn.style.display = "none"
  }
}

function handleLogout() {
  localStorage.removeItem("currentUser")
  window.location.href = "index.html"
}

// Initialize on page load
initializeIndex()
