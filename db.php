<?php
$host = "localhost";
$user = "root";
$password = "Anm@2003";
$database = "travelease";

$conn = new mysqli($host, $user, $password, $database);

if ($conn -> connect_error) {
    die("Connection failed: " . $conn->connect_error);
}