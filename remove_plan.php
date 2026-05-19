<?php
session_start();
include "db.php";

$user_id = $_SESSION['user_id'];
$place_id = $_POST['place_id'];

$stmt = $conn->prepare("DELETE FROM user_plans WHERE user_id = ? AND place_id = ?");
$stmt->bind_param("ii", $user_id, $place_id);

if($stmt->execute()) {
    echo json_encode(["status" => "success"]);
} else {
    echo json_encode(["status" => "error"]);
}