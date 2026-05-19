let role = localStorage.getItem("role");

if(role !== "admin") {
    alert("Access Denied!");
    window.location.href = "home.html";
}

// Load Users
function loadUsersTable() {
    fetch("get_users_details.php")
    .then(res => res.json())
    .then(res => {
        console.log(res);
        let data = res.data;
        let tbody = document.querySelector("#usersTable tbody");

        tbody.innerHTML = "";

        data.forEach((u, i) => {
            console.log(u);
            tbody.innerHTML += `
                <tr>
                    <td>${i + 1}</td>
                    <td>${u.fullname}</td>
                    <td>${u.email}</td>
                    <td>${u.phone_number}</td>
                    <td>${u.address}</td>
                    <td>${u.user_role}</td>
                </tr>
            `;
        });
    })
    .catch(() => {
        showToast("Failed to Load Users", "error");
    });
}

document.addEventListener("DOMContentLoaded", loadUsersTable);