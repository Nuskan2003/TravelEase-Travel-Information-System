let places = {};

let currentImages = [];
let currentIndex = 0;

function loadHomePlaces() {
    fetch ("get_places.php")
    .then(res => res.json())
    .then(res => {
        let data = res.data;
        let container = document.getElementById("placesContainer");
        container.innerHTML = "";

        data.slice(0,3).forEach(p => {
            places[p.id] = {
                name: p.placename,
                short: p.short_des,
                full: p.full_des,
                category: p.category,
                location: p.location,
                time: p.visittime,
                activities: p.activities,
                facilities: p.facilities,
                images: p.images && Array.isArray(p.images) ? p.images : [p.image]
            };

            container.innerHTML += `
                <div class="card">
                    <img src="Images/${p.image}" alt="">
                    <h3>${p.placename}</h3>
                    <p>${p.short_des}</p>
                    <button onclick="openPlaceModal(${p.id})">View Details</button>
                </div>
            `;
        });
    });
}

function openPlaceModal(id) {
    let place = places[id];

    document.getElementById("modalTitle").innerText = place.name;
    document.getElementById("modalShort").innerText = place.short;
    document.getElementById("modalFull").innerText = place.full;
    document.getElementById("modalCategory").innerText = place.category;
    document.getElementById("modalLocation").innerText = place.location;
    document.getElementById("modalTime").innerText = place.time;
    document.getElementById("modalActivities").innerText = place.activities;
    document.getElementById("modalFacilities").innerText = place.facilities;


        currentImages = place.images;
        currentIndex = 0;

        document.getElementById("modalImage").src = "Images/" + currentImages[0];
        document.getElementById("placeModal").style.display = "flex";
}

function nextImage() {
    if(currentImages.length === 0) return;

    currentIndex = (currentIndex + 1) % currentImages.length;
    document.getElementById("modalImage").src = "Images/" + currentImages[currentIndex];
}

function prevImage() {
    if(currentImages.length === 0 ) return;

    currentIndex = (currentIndex - 1 + currentImages.length) % currentImages.length;
    document.getElementById("modalImage").src = "Images/" + currentImages[currentIndex];
}

function closePlaceModal() {
    document.getElementById("placeModal").style.display = "none";
}