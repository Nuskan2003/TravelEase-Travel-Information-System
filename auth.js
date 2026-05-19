function openLogin() {
    document.getElementById("loginModal").style.display = "flex";

    document.getElementById("loginForm").style.display = "block";
    document.getElementById("registrationForm").style.display = "none";

    document.getElementById("email").value = "";
    document.getElementById("password").value = "";
}

function closeLogin() {
    document.getElementById("loginModal").style.display = "none";
}

function openRegister() {
    document.getElementById("loginModal").style.display = "flex";

    // hide Login form
    document.getElementById("loginForm").style.display = "none";

    // show Register form
    document.getElementById("registrationForm").style.display = "block";
}

function checkLogin() {
    let isLoggedIn = localStorage.getItem("loggedIn");

    if (isLoggedIn == "true") {
        window.location.href =  "destinations.html";
    }
    else{
        openLogin();
    }
}

function logout() {
    fetch("logout.php")
    .then(res=> {
        if(!res.ok) throw new Error("Logout Failed");
        return res.json();
    })
    .then(() => {
        localStorage.removeItem("loggedIn");
        localStorage.removeItem("role");
        window.location.href = "home.html";
    })
    .catch(() => {
        localStorage.removeItem("loggedIn");
        localStorage.removeItem("role");
        window.location.href = "home.html";
    });
}

function login() {
    let email = document.getElementById("email").value.trim();
    let password = document.getElementById("password").value.trim();

    if (!email || !password) {
        showToast("Email and Password required", "error");
        return;
    }

    fetch("login.php", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body: `email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`
    })
    .then(res=> {
        if (!res.ok) throw new Error("Server Error");
        return res.json();
    })
    .then(data=> {
        if (data.status === "success") {
            localStorage.setItem("loggedIn", "true");
            localStorage.setItem("role", data.role);
            showToast("Login Successful!", "success");
            clearLoginForm();
            updateNavbar();

            window.location.href = data.role === "admin" ? "admin.html" : "destinations.html";
        } else {
            showToast(data.message, "error");
        }
    })
    .catch(() => showToast("Network Error", "error"));
}

function clearLoginForm() {
    document.getElementById("email").value = "";
    document.getElementById("password").value = "";
}

function register() {
    let name = document.getElementById("regName").value;
    let email = document.getElementById("regEmail").value.trim();
    let password = document.getElementById("regPassword").value.trim();
    let conPassword = document.getElementById("regPasswordCon").value;
    let phoneNum = document.getElementById("regPhoneNumber").value;
    let address = document.getElementById("regAddress").value;

    fetch ("register.php", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body: `name=${encodeURIComponent(name)}&email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}&conPassword=${encodeURIComponent(conPassword)}&phone=${encodeURIComponent(phoneNum)}&address=${encodeURIComponent(address)}`
    })
    .then (res=> res.json())
    .then (data=> {
        if (data.status === "success") {
            showToast("Registered Successfully!", "success");
            clearRegisterForm();
            showLogin();
        } else {
            showToast(data.message, "error");
        }
    })
    .catch(() => showToast("Network Error", "error"))
}

function clearRegisterForm() {
    document.getElementById("regName").value = "";
    document.getElementById("regEmail").value = "";
    document.getElementById("regPassword").value = "";
    document.getElementById("regPasswordCon").value = "";
    document.getElementById("regPhoneNumber").value = "";
    document.getElementById("regAddress").value = "";
}

function showRegister() {
    document.getElementById("loginForm").style.display = "none";
    document.getElementById("registrationForm").style.display = "block";
}

function showLogin() {
    document.getElementById("loginForm").style.display = "block";
    document.getElementById("registrationForm").style.display = "none";
}