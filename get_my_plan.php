<?php
session_start();
include "db.php";

$user_id = $_SESSION['user_id'];

$sql = "SELECT places. *
        FROM user_plans 
        JOIN places ON user_plans.place_id = places.id
        WHERE user_plans.user_id = ?";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $user_id);
$stmt->execute();

$result = $stmt->get_result();

$data = [];
while($row = $result->fetch_assoc()) {
    $data[] = $row;
}

echo json_encode(["status" => "success", "data" => $data]);