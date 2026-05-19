let allPlaces = [];

let map;
let markers = [];

function loadAllPlaces() {
    fetch ("get_places.php")
    .then(res => res.json())
    .then(res => {
        allPlaces = res.data;

        renderPlaces(allPlaces);    
    });
};

function renderPlaces(data) {
    let container = document.querySelector(".destination-cards");
        container.innerHTML = "";

        if(!Array.isArray(data) || data.length === 0) {
            container.innerHTML = `
                <div class="no-results">
                    <h3>No Matching Records Found</h3>
                    <p>Try searching with a different name or category.</p>
                </div>
            `;
            return;
        }

        data.forEach(p => {
            container.innerHTML += `
                <div class="destination-card" onclick='openPlaceModal(${JSON.stringify(p)})'>
                    <img src="Images/${p.image}" alt="" />
                    <h2>${p.placename}</h2>
                    <p>${p.short_des}</p>
                    <p>${p.full_des}</p>
                    <p><b>Category: </b>${p.category}</p>
                    <p><b>Location: </b>${p.location}</p>
                    <p><b>Best Time to Visit: </b>${p.visittime}</p>
                    <p><b>Activities: </b>${p.activities}</p>
                    <p><b>Facilities: </b>${p.facilities}</p>
                </div>
            `;
    });
}

document.addEventListener("DOMContentLoaded", loadAllPlaces);

let selectedPlace = null;
let currentImageIndex = 0;
let images = [];

function openPlaceModal(place) {
    selectedPlace = place;

    document.getElementById("modalTitle").innerText = place.placename;
    document.getElementById("modalDesc").innerText = place.full_des;
    document.getElementById("modalCategory").innerText = place.category;
    document.getElementById("modalLocation").innerText = place.location;
    document.getElementById("modalTime").innerText = place.visittime;
    document.getElementById("modalActivities").innerText = place.activities;
    document.getElementById("modalFacilities").innerText = place.facilities;

    // Image Handling (single or multiple)
    try{
        images = place.images && Array.isArray(place.images) ? place.images : [place.image];
    } catch(e) {
        images = [place.image];
    } 

    currentImageIndex = 0;
    updateImage();

    // Map
    setTimeout(() => {
        loadMap(place);
    }, 200);
    document.getElementById("placeModal").style.display = "flex";
}

function closePlaceModal() {
    document.getElementById("placeModal").style.display = "none";
}

function updateImage() {
    document.getElementById("modalImage").src = "Images/" + images[currentImageIndex];
}

function nextImage() {
    currentImageIndex = (currentImageIndex + 1) % images.length;
    updateImage();
}

function prevImage() {
    currentImageIndex = (currentImageIndex - 1 + images.length) % images.length;
    updateImage();
}

function loadMap() {
    const selectedLat = parseFloat(selectedPlace.lat);
    const selectedLng = parseFloat(selectedPlace.lng);

    if (isNaN(selectedLat) || isNaN(selectedLng)) {
        alert("Invalid location coordinated");
        return;
    }

    if(map) {
        map.remove();
        map = null;
    }

    map = L.map("mapFrame").setView([selectedLat, selectedLng], 14);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19
    }).addTo(map);

    const customIcon = L.divIcon({
        className: "custom-marker",
        html: `<div class = "marker-pin red"></div>`,
        iconSize: [25, 25],
        iconAnchor: [12, 25]
    });

    const marker = L.marker([selectedLat, selectedLng], {
        icon: customIcon
    }).addTo(map);

    marker.bindPopup(`
        <div class="map-popup">
            <h4>${place.placename}</h4>
            <img src="Images/${selectedPlace.image}" alt="${selectedPlace.placename}" />
        </div>
    `).openPopup();

    setTimeout(() => {
        map.invalidateSize();
    }, 300);
}

// Google Map Directions
function openDirections() {
    if(!selectedPlace) return;

    window.open(
        `destinations.html?mapview=true&selected=${selectedPlace.id}`,
        "_blank"
    );
}

function addToPlan() {
    if(!selectedPlace) return;

    fetch("add_to_plan.php", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body: `place_id=${selectedPlace.id}`
    })
    .then(res => res.json())
    .then(data => {
        if (data.status === "success") {
            showToast("Added to the plan successfully!", "success");
        } else {
            showToast("Already Added to the Plan", "error");
        }
    })
    .catch(() => showToast("Network Error", "error"));
}

document.addEventListener("DOMContentLoaded", () => {
    const searchInput = document.getElementById("searchInput");

    searchInput.addEventListener("input", function () {
        let keyword = this.value.toLowerCase();

        let filtered = allPlaces.filter(p => {
            return (
                p.placename.toLowerCase().includes(keyword) ||
                p.category.toLowerCase().includes(keyword)
            );
        });

        renderPlaces(filtered);
    });
});

document.addEventListener("DOMContentLoaded", () => {
    const params = new URLSearchParams(window.location.search);
    const isMapView = params.get("mapview");
    const selectedId = params.get("selected");

    if (isMapView === "true" && selectedId) {
        loadAllPlacesForFullMap(selectedId);
    }
});

function loadAllPlacesForFullMap(selectedId) {
    fetch("get_places.php")
    .then(res => res.json())
    .then(res => {
        allPlaces = res.data;

        document.querySelector(".places").innerHTML = `
            <h2>All Places Map</h2>
            <div id="fullMapFrame"></div>    
        `;

        showFullMap(selectedId);
    });
}

function showFullMap(selectedId) {
    const selectedPlace = allPlaces.find(p => p.id == selectedId);

    if (!selectedPlace) {
        alert("selected place not found");
        return;
    }

    const selectedLat = parseFloat(selectedPlace.lat);
    const selectedLng = parseFloat(selectedPlace.lng);

    if (isNaN(selectedLat) || isNaN(selectedLng)) {
        alert("Invalid location coordinated");
        return;
    }

    const fullMap = L.map("fullMapFrame").setView([selectedLat, selectedLng], 12);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19
    }).addTo(fullMap);

    allPlaces.forEach(place => {
        const lat = parseFloat(place.lat);
        const lng = parseFloat(place.lng);

        if (isNaN(lat) || isNaN(lng)) return;

        // slected place = red, other places = blue
        const markerColor = place.id == selectedPlace.id ? "red" : "blue";

        const customIcon = L.divIcon({
        className: "custom-marker",
        html: `<div class = "marker-pin ${markerColor}"></div>`,
        iconSize: [25, 25],
        iconAnchor: [12, 25]
        });

        const marker = L.marker([lat, lng], {
            icon: customIcon
        }).addTo(fullMap);

        marker.bindPopup(`
        <div class="map-popup">
            <h4>${place.placename}</h4>
            <img src="Images/${place.image}" alt="${place.placename}" />
            <br/><br/>
            <a target="_blank" href="https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}">Open Route</a>
        </div>
        `);

        marker.on("mouseover", function() {
            this.openPopup();
        });
    });

    setTimeout(() => {
        fullMap.invalidateSize();
    }, 300);
}