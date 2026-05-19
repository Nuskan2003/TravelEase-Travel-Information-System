<?php
include "db.php";

header('Content-Type: application/json');

$id = $_POST['id'];

if (empty($id)) {
    echo json_encode(["status" => "error", "message" => "ID Required"]);
    exit;
}

$required = ['name', 'short_des', 'full_des', 'category', 'location', 'time', 'activities', 'facilities', 'lat', 'lng'];

foreach ($required as $field) {
    if (empty($_POST[$field])) {
        echo json_encode(["status" => "error", "message" => "All Fields Are Required"]);
        exit;
    }
}

$stmt = $conn->prepare("UPDATE places SET 
    placename = ?,
    short_des = ?,
    full_des = ?,
    category = ?,
    location = ?,
    visittime = ?,
    activities = ?,
    facilities = ?,
    lat = ?,
    lng = ?
    WHERE id = ?
    ");

$stmt->bind_param(
    "ssssssssssi",
    $_POST['name'],
    $_POST['short_des'],
    $_POST['full_des'],
    $_POST['category'],
    $_POST['location'],
    $_POST['time'],
    $_POST['activities'],
    $_POST['facilities'],
    $_POST['lat'],
    $_POST['lng'],
    $id);

if (!$stmt->execute()) {
    error_log($stmt->error);
    echo json_encode(["status" => "error", "message" => "Update Failed"]);
    exit;
}

if(isset($_FILES['images']) && !empty($_FILES['images']['name'][0])) {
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

        if (!in_array($fileExt,$allowed)) {
            echo json_encode(["status" => "error", "message" => "Only JPG, JPEG, and PNG Images are allowed."]);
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

    if (count($uploadImages) > 0) {
        $mainImage = $uploadImages[0];

        $mainStmt = $conn->prepare("UPDATE places SET image = ? WHERE id = ?");
        $mainStmt->bind_param("si", $mainImage, $id);
        $mainStmt->execute();

        $deleteStmt = $conn->prepare("DELETE FROM place_images WHERE place_id = ?");
        $deleteStmt->bind_param("i", $id);
        $deleteStmt->execute();

        for ($i = 1; $i < count($uploadImages); $i++) {
            $imagePath = $uploadImages[$i];
            $imageOrder = $i + 1;

            $imgStmt = $conn->prepare("INSERT INTO place_images (place_id, image_path, image_order) VALUES (?,?,?)");
            $imgStmt->bind_param("isi", $id, $imagePath, $imageOrder);
            $imgStmt->execute();
        }
    }
}

echo json_encode(["status" => "success"]);