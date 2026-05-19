window.onload = function() {
    fetch("get_user.php")
    .then(res => res.json())
    .then(res => {
        let data = res.data;

        document.getElementById("updateName").value = data.fullname || "";
        document.getElementById("updateEmail").value = data.email || "";
        document.getElementById("updatePhone").value = data.phone_number || "";
        document.getElementById("updateAddress").value = data.address || "";
        document.getElementById("updatePassword").value = "";
    });
};

function saveProfileChanges() {
    let formData = new FormData();

    formData.append("name", document.getElementById("updateName").value);
    formData.append("phone", document.getElementById("updatePhone").value);
    formData.append("address", document.getElementById("updateAddress").value);
    formData.append("password", document.getElementById("updatePassword").value);

    fetch("update_user.php", {
        method: "POST",
        body: formData
    })
    .then(res => res.json())
    .then(data => {
        if (data.status === "success") {
            showToast("Profile Updated Successfully!", "success");
        }
        else {
            showToast(data.message, "error");
        }
    })
    .catch(() => showToast("Network Error", "error"));
}

function togglePassword() {
    let input = document.getElementById("updatePassword");
    let icon = document.querySelector(".toggle-eye");

    if (input.type === "password") {
        input.type = "text";
        icon.textContent = ""
    } else {
        input.type = "password";
        icon.textContent = "👁️"
    }
}