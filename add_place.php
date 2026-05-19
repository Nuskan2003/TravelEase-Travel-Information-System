<?php
session_start();
include "db.php";
header('Content-Type: application/json');

if (!isset($_SESSION['role']) || $_SESSION['role'] !== "admin") {
    echo json_encode(["status" => "error", "message" => "Unauthorized"]);
    exit;
}

$required = ['name', 'short_des', 'full_des', 'category', 'location', 'time', 'activities', 'facilities', 'lat', 'lng'];

foreach($required as $field) {
    if (empty($_POST[$field])) {
        echo json_encode(["status" => "error", "message" => "All Fields Are Required"]);
        exit;
    }
}

if (!isset($_FILES['images']) || empty($_FILES['images']['name'][0])) {
    echo json_encode(["status" => "error", "message" => "Please upload at least one image"]);
    exit;
}

$name = $_POST['name'];
$short = $_POST['short_des'];
$full = $_POST['full_des'];
$category = $_POST['category'];
$location = $_POST['location'];
$time = $_POST['time'];
$activities = $_POST['activities'];
$facilities = $_POST['facilities'];
$lat = $_POST['lat'];
$lng = $_POST['lng'];

$check = $conn->prepare("SELECT id FROM places WHERE placename = ? AND location = ?");
$check->bind_param("ss", $name, $location);
$check->execute();

if ($check->get_result()->num_rows > 0) {
    echo json_encode(["status" => "error", "message" => "Place Already Exists"]);
    exit;
}

$uploadDir = "Images/";

if(!is_dir($uploadDir)) {
    mkdir($uploadDir, 0777, true);
}

$uploadImages = [];

for ($i = 0; $i < count($_FILES['images']['name']); $i++) {
    $fileName = $_FILES['images']['name'][$i];
    $tmpName = $_FILES['images']['tmp_name'][$i];

    $fileExt = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));
    $allowed = ['jpg', 'jpeg', 'png'];

    if (!in_array($fileExt, $allowed)) {
        echo json_encode(["status" => "error", "message" => "Only JPG, JPEG, and PNG images are allowed"]);
        exit;
    }

    $newFileName = basename($fileName);
    $targetPath = $uploadDir . $newFileName;

    if (file_exists($targetPath)) {
        $uploadImages[] = $newFileName;
    }else{
        if(move_uploaded_file($tmpName, $targetPath)) {
            $uploadImages[] = $newFileName;
        }
    }
}

if (count($uploadImages) == 0) {
    echo json_encode(["status" => "error", "message" => "Image upload failed"]);
    exit;
}

$mainImage = $uploadImages[0];

$stmt = $conn->prepare("INSERT INTO places (placename, short_des, full_des, image, category, location, visittime, activities, facilities, lat, lng) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
);

$stmt->bind_param(
    "sssssssssss",
    $name,
    $short,
    $full,
    $mainImage,
    $category,
    $location,
    $time,
    $activities,
    $facilities,
    $lat,
    $lng
);

if ($stmt->execute()) {
    $placeId = $stmt->insert_id;

    for($i = 1; $i < count($uploadImages); $i++) {
        $imagePath = $uploadImages[$i];
        $imageOrder = $i + 1;

        $imgStmt = $conn->prepare("INSERT INTO place_images (place_id, image_path, image_order) VALUES (?,?,?)");
        $mainStmt->bind_param("isi", $placeId, $imagePath, $imageOrder);
        $imgStmt->execute();
    }
    
    echo json_encode(["status" => "success", "message" => "Place Added Successfully"]);
} else{
    error_log($stmt->error);
    echo json_encode(["status" => "error", "message" => "Failed to Add Place"]);
}