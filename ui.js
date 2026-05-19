function updateNavbar() {
    let isLoggedIn = localStorage.getItem("loggedIn");
    let role = localStorage.getItem("role");

    const userActions = document.getElementById("userActions");
    const profileMenu = document.getElementById("profileMenu");
    let dashboardLink = document.getElementById("dashboardLink");
    let planLink = document.getElementById("planLink");

    if (isLoggedIn === "true") {
        if (userActions) {
            userActions.style.display = "none";
        }

        if(profileMenu) {
            profileMenu.style.display = "inline-block"
        }

        if (planLink) {
        planLink.style.display = "inline-block";
        }
    } else {
        if (userActions) {
            userActions.style.display = "flex";
        }
        if(profileMenu) {
            profileMenu.style.display = "none"
        }
        if (planLink) {
            planLink.style.display = "none";
        }
    }

    if (dashboardLink) {
        dashboardLink.style.display = (role === "admin") ? "inline-block" : "none";
    }
}

function showToast(message, type = "success") {
    const toast = document.createElement("div");
    toast.classList.add("toast", type);
    toast.innerText = message;
    document.body.appendChild(toast);

    setTimeout (() => {
        toast.classList.add("show");
    }, 100);

    setTimeout (() => {
        toast.classList.remove("show");
        setTimeout (() => {
            toast.remove();
        }, 400);
    }, 3000);
}

document.addEventListener("DOMContentLoaded", function() {

    updateNavbar();

    const profileBtn = document.getElementById("profileBtn");
    const profileOptions = document.getElementById("profileOptions");

    if (profileBtn && profileOptions) {
        profileBtn.addEventListener("click", function(e) {
            e.stopPropagation();
            profileOptions.classList.toggle("show");
        });

        document.addEventListener("click", function(e) {
            if (!e.target.closest("#profileMenu")) {
                profileOptions.classList.remove("show")
            }
        });

        profileOptions.addEventListener("click", function(e) {
            e.stopPropagation();
        });
    }

    if (document.getElementById("placesContainer")) {
        loadHomePlaces();
    }

    if (document.querySelector(".destination-cards")) {
        loadAllPlaces();
    }
});

const currentPage = window.location.pathname.split("/").pop();

document.querySelectorAll(".nav-links a").forEach(link => {
    let linkPage = link.getAttribute("href");

    if(linkPage === currentPage) {
        link.classList.add("active");
    }
})