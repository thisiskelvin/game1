// app.js

const API_URL = "http://localhost:5000/api"; // change to your deployed backend URL

// Utility: get token
function getToken() {
  return localStorage.getItem("token");
}

// Utility: set token
function setToken(token) {
  localStorage.setItem("token", token);
}

// -------------------- AUTH -------------------- //
async function signup(username, password) {
  const res = await fetch(`${API_URL}/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  return res.json();
}

async function login(username, password) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  const data = await res.json();
  if (data.token) {
    setToken(data.token);
  }
  return data;
}

// -------------------- BALANCE -------------------- //
async function getBalance() {
  const res = await fetch(`${API_URL}/user/balance`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  return res.json();
}

// -------------------- GAME -------------------- //
async function playGame(choice, amount) {
  if (amount < 50) {
    alert("Minimum bet is ₦50");
    return;
  }
  const res = await fetch(`${API_URL}/game/play`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify({ choice, amount }),
  });
  return res.json();
}

// -------------------- DEPOSIT -------------------- //
async function deposit(amount) {
  if (amount < 50) {
    alert("Minimum deposit is ₦50");
    return;
  }
  const res = await fetch(`${API_URL}/paystack/deposit`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify({ amount }),
  });
  const data = await res.json();

  if (data.authorizationUrl) {
    window.location.href = data.authorizationUrl;
  } else {
    alert("Error initializing deposit");
  }
}

// -------------------- WITHDRAW -------------------- //
async function requestWithdrawal(amount, bankAccount) {
  if (amount < 500) {
    alert("Minimum withdrawal is ₦500");
    return;
  }
  const res = await fetch(`${API_URL}/withdraw/request`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify({ amount, bankAccount }),
  });
  return res.json();
}

// -------------------- UI BINDINGS -------------------- //
document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("login-form");
  const signupForm = document.getElementById("signup-form");
  const gameForm = document.getElementById("game-form");
  const depositForm = document.getElementById("deposit-form");
  const withdrawForm = document.getElementById("withdraw-form");
  const balanceEl = document.getElementById("balance");

  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const username = e.target.username.value;
      const password = e.target.password.value;
      const res = await login(username, password);
      if (res.token) {
        alert("Login successful!");
        window.location.href = "dashboard.html";
      } else {
        alert(res.message || "Login failed");
      }
    });
  }

  if (signupForm) {
    signupForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const username = e.target.username.value;
      const password = e.target.password.value;
      const res = await signup(username, password);
      alert(res.message || "Signup complete, please log in");
      window.location.href = "index.html";
    });
  }

  if (gameForm) {
    gameForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const choice = e.target.choice.value; // "up" or "down"
      const amount = Number(e.target.amount.value);
      const res = await playGame(choice, amount);
      alert(res.message);
      updateBalance();
    });
  }

  if (depositForm) {
    depositForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const amount = Number(e.target.amount.value);
      await deposit(amount);
    });
  }

  if (withdrawForm) {
    withdrawForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const amount = Number(e.target.amount.value);
      const bankAccount = e.target.bankAccount.value;
      const res = await requestWithdrawal(amount, bankAccount);
      alert(res.message);
    });
  }

  async function updateBalance() {
    if (balanceEl) {
      const res = await getBalance();
      balanceEl.innerText = `Balance: ₦${res.balance}`;
    }
  }

  updateBalance();
});
