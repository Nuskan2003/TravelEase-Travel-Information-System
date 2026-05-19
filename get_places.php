<?php
include "db.php";
header('Content-Type: application/json');

$sql = "SELECT * FROM places";
$result = $conn->query($sql);

$places = [];

if ($result) {
    while ($row = $result->fetch_assoc()) {
        $images = [$row['image']];

        $imgStmt = $conn->prepare("SELECT image_path FROM place_images WHERE place_id = ? ORDER BY image_order ASC");
        $imgStmt->bind_param("i", $row['id']);
        $imgStmt->execute();
        $imgResult = $imgStmt->get_result();

        while ($imgRow = $imgResult->fetch_assoc()) {
            $images[] = $imgRow['image_path'];
        }

        $row['images'] = $images;
        $places[] = $row;
    }
}

echo json_encode(["status" => "success", "data" => $places]);