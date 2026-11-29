<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['status' => 'error', 'message' => 'Not logged in.']);
    exit;
}

try {
    $checkAvatar = $pdo->query("SHOW COLUMNS FROM `USER` LIKE 'Avatar'");
    if ($checkAvatar->rowCount() === 0) {
        $pdo->exec("ALTER TABLE `USER` ADD COLUMN `Avatar` VARCHAR(255) DEFAULT NULL");
    }
    $checkMethod = $pdo->query("SHOW COLUMNS FROM `USER` LIKE 'PaymentMethod'");
    if ($checkMethod->rowCount() === 0) {
        $pdo->exec("ALTER TABLE `USER` ADD COLUMN `PaymentMethod` VARCHAR(50) DEFAULT 'COD'");
    }
    $checkCard = $pdo->query("SHOW COLUMNS FROM `USER` LIKE 'MaskedCard'");
    if ($checkCard->rowCount() === 0) {
        $pdo->exec("ALTER TABLE `USER` ADD COLUMN `MaskedCard` VARCHAR(20) DEFAULT NULL");
    }

    $stmt = $pdo->prepare("SELECT UserID, Username, Email, Phone, Address, Role, Avatar, PaymentMethod, MaskedCard FROM `USER` WHERE UserID = ?");
    $stmt->execute([$_SESSION['user_id']]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($user) {
        echo json_encode(['status' => 'success', 'data' => $user]);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'User not found.']);
    }
} catch (PDOException $e) {
    echo json_encode(['status' => 'error', 'message' => 'Database error.']);
}
?>