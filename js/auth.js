// Signup function
function handleSignup(e) {
    if (e) e.preventDefault();
    
    const name = document.getElementById("name")?.value;
    const email = document.getElementById("signupEmail")?.value;
    const password = document.getElementById("signupPassword")?.value;
    
    if (!name || !email || !password) {
        showToast("Please fill all fields!", "error");
        return;
    }
    
    if (password.length < 6) {
        showToast("Password must be at least 6 characters!", "error");
        return;
    }
    
    let users = JSON.parse(localStorage.getItem("users")) || [];
    
    if (users.find(u => u.email === email)) {
        showToast("Email already registered!", "error");
        return;
    }
    
    const newUser = {
        id: users.length + 1,
        name: name,
        email: email,
        password: password
    };
    
    users.push(newUser);
    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("currentUser", JSON.stringify({ id: newUser.id, name: newUser.name, email: newUser.email }));
    
    showToast("Account created successfully!", "success");
    setTimeout(() => window.location.href = "index.html", 1500);
}

// Login function
function handleLogin(e) {
    if (e) e.preventDefault();
    
    const email = document.getElementById("loginEmail")?.value;
    const password = document.getElementById("loginPassword")?.value;
    
    if (!email || !password) {
        showToast("Please enter email and password!", "error");
        return;
    }
    
    const users = JSON.parse(localStorage.getItem("users")) || [];
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        localStorage.setItem("currentUser", JSON.stringify({ id: user.id, name: user.name, email: user.email }));
        showToast(`Welcome back, ${user.name}!`, "success");
        setTimeout(() => window.location.href = "index.html", 1000);
    } else {
        showToast("Invalid email or password!", "error");
    }
}

// Logout function
function logout() {
    localStorage.removeItem("currentUser");
    showToast("Logged out successfully!", "success");
    setTimeout(() => window.location.href = "index.html", 1000);
}

// Attach event listeners
document.addEventListener("DOMContentLoaded", () => {
    const signupForm = document.getElementById("signupForm");
    if (signupForm) {
        signupForm.addEventListener("submit", handleSignup);
    }
    
    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", handleLogin);
    }
});