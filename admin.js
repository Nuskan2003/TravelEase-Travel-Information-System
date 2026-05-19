let role = localStorage.getItem("role");

if (role !== "admin") {
    alert("Access Denied!");
    window.location.href = "home.html";
}

function isNumber(value) {
    return value !== "" && !isNaN(value);
}

function isLatLng(lat, lng) {
    lat = parseFloat(lat);
    lng = parseFloat(lng);

    return (
        isNumber(lat) &&
        isNumber(lng) &&
        lat >= -90 && lat <= 90 &&
        lng >= -180 && lng <= 180
    );
}

function addPlace(event) {

    if(event) event.preventDefault();

    let name = document.getElementById("placeName").value.trim();
    let short_des = document.getElementById("placeDescSh").value.trim();
    let full_des = document.getElementById("placeDescFu").value.trim();
    let imageFiles = document.getElementById("placeImages").files;
    let category = document.getElementById("placeCategory").value.trim();
    let location = document.getElementById("placeLocation").value.trim();
    let visittime = document.getElementById("placeTime").value.trim();
    let activities = document.getElementById("placeActivities").value.trim();
    let facilities = document.getElementById("placeFacilities").value.trim();
    let lat = document.getElementById("latitude").value.trim();
    let lng = document.getElementById("longitude").value.trim();

    if (!name || !short_des || !full_des || imageFiles.length === 0 || !category || !location || !visittime || !activities || !facilities || !lat || !lng) {
        showToast("Please Fill All the Fields!", "error");
        return;
    }

    if(!isLatLng(lat, lng)) {
        showToast("Invalid Latitude or Longitude!", "error");
        return;
    }

    let formData = new FormData();

    formData.append("name", name);
    formData.append("short_des", short_des);
    formData.append("full_des", full_des);
    formData.append("category", category);
    formData.append("location", location);
    formData.append("time", visittime);
    formData.append("activities", activities);
    formData.append("facilities", facilities);
    formData.append("lat", lat);
    formData.append("lng", lng);

    for (let i = 0; i < imageFiles.length; i++) {
        formData.append("images[]", imageFiles[i]);
    }

    fetch ("add_place.php", {
        method: "POST",
        body: formData
    })
    .then(res => res.json())
    .then(data => {
        if (data.status === "success") {
            showToast("✅ Place Added Successfully!", "success");
            document.getElementById("placeForm").reset();
            document.getElementById("placeImageNames").innerText = "";
            loadPlaces();
        } else {
            showToast(data.message, "error")
        }
    })
    .catch(() => showToast("Network Error" , "error"));
}

document.addEventListener("DOMContentLoaded", function() {
    if (document.getElementById("placeslist")) {
        loadPlaces();
        loadUsers();
    }
    if (document.querySelector(".destination-cards")) {
        loadPlaces();
    }
});

function escapeQuotes(str) {
    if (!str) return "";
    return str.replace(/'/g, "\\'");
}

function loadPlaces() {
    fetch("get_places.php")
    .then(res => res.json())
    .then(res => {
        let data = res.data;

        let container = document.getElementById("placeslist");
        container.innerHTML = "";

    document.getElementById("totalPlaces").innerText = data.length;

        data.forEach(p => {
            container.innerHTML += `
                <div class="place-card">
                    <img src="Images/${p.image}" alt="" />
                    <div class="place-card-content">
                        <h4>${p.placename}</h4>
                        <p>${p.short_des}</p>

                        <div class="card-buttons">
                            <button class="edit-btn" onClick="openEditModal(${p.id})">Edit</button>
                            <button class="delete-btn" onClick="openDeleteModal(${p.id}, '${escapeQuotes(p.placename)}')">Delete</button>
                        </div>
                    </div>
                </div>
            `;
        });
    });
}

function loadUsers() {
    fetch("get_users.php")
    .then(res => res.json())
    .then(data => {
        document.getElementById("totalUsers").innerText = data.data.length;
    })
    .catch(() => {
        document.getElementById("totalUsers").innerText = 0;
    })
}

function openEditModal(id) {
    fetch("get_places.php")
    .then(res => res.json())
    .then(res => {
        let place = res.data.find(p => p.id == id);

        if (!place) {
            showToast("Place Not Found", "error");
            return;
        }

        document.getElementById("editId").value = place.id; 
        document.getElementById("editName").value = place.placename; 
        document.getElementById("editShort").value = place.short_des; 
        document.getElementById("editFull").value = place.full_des; 
        document.getElementById("editImages").value = ""; 
        document.getElementById("editImageNames").innerText = ""; 
        document.getElementById("editCategory").value = place.category; 
        document.getElementById("editLocation").value = place.location; 
        document.getElementById("editTime").value = place.visittime; 
        document.getElementById("editActivities").value = place.activities; 
        document.getElementById("editFacilities").value = place.facilities; 
        document.getElementById("editLat").value = place.lat; 
        document.getElementById("editLng").value = place.lng; 

        let modal = document.getElementById("editModal")
        modal.style.display = "flex";
        modal.style.visibility = "visible";
    })
    .catch(() => showToast("Error Loading Place", "error"));
}

function closeEditModal() {
    let modal = document.getElementById("editModal")
    modal.style.display = "none";
    modal.style.visibility = "hidden";
}

function updatePlace() {
    let id = document.getElementById("editId").value.trim();
    let name = document.getElementById("editName").value.trim();
    let short = document.getElementById("editShort").value.trim();
    let full = document.getElementById("editFull").value.trim();
    let category = document.getElementById("editCategory").value.trim();
    let location = document.getElementById("editLocation").value.trim();
    let time = document.getElementById("editTime").value.trim();
    let activities = document.getElementById("editActivities").value.trim();
    let facilities = document.getElementById("editFacilities").value.trim();
    let lat = document.getElementById("editLat").value.trim();
    let lng = document.getElementById("editLng").value.trim();

    let imageFiles = document.getElementById("editImages").files;

    if (!name || !short || !full || !category || !location || !time || !activities || !facilities || !lat || !lng) {
        showToast("Please fill all relevant fields!", "error");
        return;
    }

    if(!isLatLng(lat, lng)) {
        showToast("Invalid Latitude or Longitude!", "error");
        return;
    }

    let formData = new FormData();

    formData.append("id", id);
    formData.append("name", name);
    formData.append("short_des", short);
    formData.append("full_des", full);
    formData.append("category", category);
    formData.append("location", location);
    formData.append("time", time);
    formData.append("activities", activities);
    formData.append("facilities", facilities);
    formData.append("lat", lat);
    formData.append("lng", lng);

    for (let i = 0; i < imageFiles.length; i++) {
        formData.append("images[]", imageFiles[i]);
    }

    fetch ("update_place.php", {
        method: "POST",
        body: formData
    })
    .then(res => res.json())
    .then(data => {
        if (data.status === "success") {
            showToast("Place Updated Successfully!", "success");
            closeEditModal();
            document.getElementById("editImageNames").innerText = "";
            loadPlaces();
        } else {
            showToast(data.message, "error");
        }
    })
    .catch(() => showToast("Network Error", "error"));
}

function openDeleteModal(id, name) {
    document.getElementById("deleteId").value = id;
    document.getElementById("deleteMessage").innerText = `Are you sure you want to delete "${name}"? This cannot be undone.`;

    let modal = document.getElementById("deleteModal")
    modal.style.display = "flex";
    modal.style.visibility = "visible";
}

function closeDeleteModal() {
    let modal = document.getElementById("deleteModal")
    modal.style.display = "none";
    modal.style.visibility = "hidden";
}

function confirmDelete() {
    let id = document.getElementById("deleteId").value;

    fetch("delete_place.php", {
        method: "POST",
        headers: {"Content-Type": "application/x-www-form-urlencoded"},
        body: `id=${encodeURIComponent(id)}`
    })
    .then(res => res.json())
    .then(data => {
        if (data.status === "success") {
            showToast("Place Deleted Successfully!", "success");
            closeDeleteModal();
            loadPlaces();
        } else {
            showToast(data.message, "error");
        }
    })
    .catch(() => showToast("Network Error", "error"));
}

function filterPlaces() {
    let query = document.getElementById("searchBox").value.toLowerCase();
    let cards = document.querySelectorAll(".place-card");
    cards.forEach(card => {
        let text = card.innerText.toLowerCase();
        card.style.display = text.includes(query) ? "" : "none";
    });
}

function showToast(message, type="success") {
    let toast = document.getElementById("toast");

    toast.innerText = message;
    toast.className = "toast show " + type;

    setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

document.getElementById("placeImages").addEventListener("change", function () {
    let names = [];

    for (let i = 0; i < this.files.length; i++) {
        names.push(this.files[i].name);
    }

    document.getElementById("placeImageNames").innerText = names.length > 0 ? "Selected: " + names.join(", ") : "";
});

document.getElementById("editImages").addEventListener("change", function () {
    let names = [];

    for (let i = 0; i < this.files.length; i++) {
        names.push(this.files[i].name);
    }

    document.getElementById("editImageNames").innerText = names.length > 0 ? "Selected: " + names.join(", ") : "";
})