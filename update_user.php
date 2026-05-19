<?php
session_start();
include "db.php";

header('Content-Type: application/json');

if(!isset($_SESSION['user_id'])) {
    echo json_encode(["status" => "error", "message" => "Not Logged In"]);
    exit;
}

$user_id = $_SESSION['user_id'];

$name = $_POST['name'] ?? '';
$phone = $_POST['phone'] ?? '';
$address = $_POST['address'] ?? '';
$password = $_POST['password'] ?? '';
$email = $_POST['email'] ?? '';

if(!filter_var($email, FILTER_VALIDATE_EMAIL) && $email !== "") {
    echo json_encode(["status" => "error", "message" => "Invalid Email"]);
    exit;
}

if (empty($name)) {
    echo json_encode(["status" => "error", "message" => "Name Required"]);
    exit;
}

if (!empty($password)) {

    if(!empty($password) && strlen($password) < 6) {
        echo json_encode(["status" => "error", "message" => "Password is too short"]);
        exit;
    }

    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);

    $stmt = $conn->prepare("UPDATE users SET 
            fullname = ?,
            passwd = ?,
            phone_number = ?,
            address = ?
            WHERE id = ?");
    $stmt->bind_param("ssssi", $name, $hashedPassword, $phone, $address, $user_id);
} else {
    $stmt = $conn->prepare("UPDATE users SET 
            fullname = ?,
            phone_number = ?,
            address = ?
            WHERE id = ?");
    $stmt->bind_param("sssi", $name, $phone, $address, $user_id);
}

if ($stmt->execute()) {
    echo json_encode(["status" => "success"]);
} else {
    error_log($stmt->error);
    echo json_encode(["status" => "error", "message" => "Update Failed"]);
}