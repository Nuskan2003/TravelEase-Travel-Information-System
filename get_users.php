<?php
include "db.php";

header('Content-Type: application/json');

$sql = "SELECT id FROM users";
$result = $conn->query($sql);

$users = [];

while($row = $result->fetch_assoc()) {
    $users[] = $row;
}

echo json_encode(["status" => "success", "data" => $users]);