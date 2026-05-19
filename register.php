<?php
include "db.php";

header('Content-Type: application/json');

$name = $_POST['name'] ?? '';
$email = $_POST['email'] ?? '';
$password = $_POST['password'] ?? '';
$conPassword = $_POST['conPassword'] ?? '';
$phoneNum = $_POST['phone'] ?? '';
$address = $_POST['address'] ?? '';

if (empty($name) || empty($email) || empty($password) || empty($conPassword) || empty($phoneNum) || empty($address)) {
    echo json_encode(["status" => "error", "message" => "All Fields Required"]);
    exit;
}

if(!filter_var($email, FILTER_VALIDATE_EMAIL) && $email !== "") {
    echo json_encode(["status" => "error", "message" => "Invalid Email"]);
    exit;
}

if(strlen($password) < 6) {
    echo json_encode(["status" => "error", "message" => "Password must be at least 6 characters long"]);
    exit;
}

if($password !== $conPassword) {
    echo json_encode(["status" => "error", "message" => "Passwords do not match"]);
    exit;
}


$check = $conn->prepare("SELECT id FROM users WHERE email = ?");
$check->bind_param("s", $email);
$check->execute();
$result = $check->get_result();

if ($result->num_rows > 0) {
    echo json_encode(["status" => "error", "message" => "Email Already Exists"]);
    exit;
}

$hashedPassword = password_hash($password, PASSWORD_DEFAULT);

$stmt = $conn->prepare("INSERT INTO users (fullname, email, passwd, phone_number, address) VALUES (?, ?, ?, ?, ?)");
$stmt->bind_param("sssss", $name, $email, $hashedPassword, $phoneNum, $address);

if ($stmt->execute()) {
    echo json_encode(["status" => "success"]);
} else {
    error_log($stmt->error);
    echo json_encode(["status" => "error", "message" => "Registration Failed"]);
}