<?php
include "db.php";

header('Content-Type: application/json');

if (!isset($_POST['id']) || empty($_POST['id'])) {
    echo json_encode(["status" => "error", "message" => "ID is required"]);
    exit;
}

$id = $_POST['id'];

$stmt = $conn->prepare("DELETE FROM places WHERE id = ?");
$stmt->bind_param("i", $id);

if ($stmt->execute()) {
    echo json_encode(["status" => "success"]);
} else {
    error_log($stmt->error);
    echo json_encode(["status" => "error", "message" => "Delete Failed"]);
}