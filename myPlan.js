function loadPlan() {
    fetch("get_my_plan.php")
    .then(res => res.json())
    .then(res => {
        let tbody = document.querySelector("#planTable tbody");
        tbody.innerHTML = "";

        res.data.forEach((p, i) => {
            tbody.innerHTML += `
                <tr>
                    <td>${i+1}</td>
                    <td>${p.placename}</td>
                    <td>${p.category}</td>
                    <td>${calculateDistance(p.lat, p.lng)} km</td>
                    <td>
                        <button class="remove-btn" onclick="removePlan(${p.id})">Remove</button>
                    </td>
                </tr>
            `;
        });
    })
    .catch(() => {
        showToast("Failed to Load Plan", "error");
    });
}

function removePlan(id) {
    fetch("remove_plan.php", {
        method: "POST",
        headers: {"Content-Type": "application/x-www-form-urlencoded"},
        body: `place_id=${id}`
    })
    .then(res => res.json())
    .then (() => {
        showToast("Removed Successfully", "success");
        loadPlan();
    });
}

document.addEventListener("DOMContentLoaded", loadPlan);

function calculateDistance(lat, lng) {
    let baseLat = 6.0329;
    let baseLng = 80.2168;

    let R = 6371;
    let dLat = (lat - baseLat) * Math.PI / 180;
    let dLng = (lng - baseLng) * Math.PI / 180;

    let a = Math.sin(dLat/2) * Math.sin(dLng/2) + 
            Math.cos(baseLat * Math.PI/180) * Math.cos(lat * Math.PI/180) *
            Math.sin(dLng/2) * Math.sin(dLng/2);

    let c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return (R * c).toFixed(2);
}