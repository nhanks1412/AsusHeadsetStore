<?php
session_start();
header('Content-Type: application/json');
require_once 'config.php';

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $username = trim($_POST['username'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';
    $phone = trim($_POST['phone'] ?? '');

    if (empty($username) || empty($email) || empty($password) || empty($phone)) {
        echo json_encode(['status' => 'error', 'message' => 'Please fill in all the information!']);
        exit();
    }

    try {
        $stmt = $pdo->prepare("SELECT UserID FROM USER WHERE Username = ? OR Email = ?");
        $stmt->execute([$username, $email]);
        if ($stmt->rowCount() > 0) {
            echo json_encode(['status' => 'error', 'message' => 'The username or email is already in use!']);
            exit();
        }

        $hashed_password = password_hash($password, PASSWORD_DEFAULT);

        $stmt = $pdo->prepare("INSERT INTO USER (Username, Email, Password, Phone) VALUES (?, ?, ?, ?)");
        $stmt->execute([$username, $email, $hashed_password, $phone]);

        echo json_encode(['status' => 'success', 'message' => 'Account registration successful!']);

    } catch (PDOException $e) {
        echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
    }
}
?>