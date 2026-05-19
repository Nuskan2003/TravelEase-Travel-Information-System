<?php
session_start();
include "db.php";

header('Content-Type: application/json');

$email = $_POST['email'] ?? '';
$password = $_POST['password'] ?? '';

if (empty($email) || empty($password)) {
    echo json_encode(["status" => "error", "message" => "All Fields are Required"]);
    exit;
}

$stmt = $conn->prepare("SELECT * FROM users WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();

$result = $stmt->get_result();

if ($result->num_rows === 0) {
    echo json_encode(["status" => "error", "message" => "Invalid Credentials"]);
    exit;
}

$user = $result->fetch_assoc();

if (password_verify($password, $user['passwd'])) {
        $_SESSION['user_id'] = $user['id'];
        $_SESSION['role'] = $user['user_role'];
        echo json_encode(["status" => "success", "role" => $user['user_role']]);
} else {
    echo json_encode(["status" => "error", "message" => "Invalid Credentials"]);
}