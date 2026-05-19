<?php
session_start();
include "db.php";
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(["status" => "error", "message" => "Login Required"]);
    exit;
}

$user_id = $_SESSION['user_id'];
$place_id = $_POST['place_id'] ?? null;

if(!$place_id) {
    echo json_encode(["status" => "error", "message" => "Invalid Place ID"]);
    exit;
}

$check = $conn->prepare("SELECT id FROM user_plans WHERE user_id = ? AND place_id = ?");
$check->bind_param("ii", $user_id, $place_id);
$check->execute();
$check->store_result();

if ($check->num_rows > 0) {
    echo json_encode(["status" => "error", "message" => "Already Added to the Plan"]);
    exit;
}

$stmt = $conn->prepare("INSERT INTO user_plans (user_id, place_id)VALUES (?, ?)");
$stmt->bind_param("ii", $user_id, $place_id);

if($stmt->execute()) {
    echo json_encode(["status" => "success", "message" => "Place Added to the Plan Successfully"]);
} else {
    echo json_encode(["status" => "error", "message" => "DB Insert Failed"]);
}