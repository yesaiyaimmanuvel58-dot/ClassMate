```javascript
const API_URL = "/api/auth";

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const message = document.getElementById("authMessage");

document.getElementById("showRegister").addEventListener("click", function () {
    loginForm.classList.add("hidden");
    registerForm.classList.remove("hidden");
    message.textContent = "";
});

document.getElementById("showLogin").addEventListener("click", function () {
    registerForm.classList.add("hidden");
    loginForm.classList.remove("hidden");
    message.textContent = "";
});

// REGISTER
registerForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const name = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim();
    const password = document.getElementById("registerPassword").value;

    message.textContent = "Creating account...";

    try {
        const response = await fetch(API_URL + "/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ name: name, email: email, password: password })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Registration failed");
        }

        message.textContent = "Account created! Please login.";
        message.style.color = "green";

        registerForm.reset();
        registerForm.classList.add("hidden");
        loginForm.classList.remove("hidden");

        document.getElementById("loginEmail").value = email;

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";
    }
});

// LOGIN
loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    message.textContent = "Logging in...";

    try {
        const response = await fetch(API_URL + "/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email: email, password: password })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Login failed");
        }

        localStorage.setItem("cmToken", result.token);
        localStorage.setItem("cmStudentName", result.user.name);

        window.location.href = "index.html";

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";
    }
});
```