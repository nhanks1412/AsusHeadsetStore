<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

$response = ['logged_in' => false, 'cart_count' => 0];

if (isset($_SESSION['user_id'])) {
    $userId = $_SESSION['user_id'];
    
    try {
        $checkAvatar = $pdo->query("SHOW COLUMNS FROM `USER` LIKE 'Avatar'");
        if ($checkAvatar->rowCount() === 0) {
            $pdo->exec("ALTER TABLE `USER` ADD COLUMN `Avatar` VARCHAR(255) DEFAULT NULL");
        }
        
        $stmt = $pdo->prepare("SELECT Username, Role, Avatar FROM `USER` WHERE UserID = ?");
        $stmt->execute([$userId]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($user) {
            $response['logged_in'] = true;
            $response['username'] = $user['Username'];
            $response['role'] = $user['Role'];
            
            if (!empty($user['Avatar'])) {
                $response['avatar'] = $user['Avatar'];
            } else {
                $response['avatar'] = 'https://ui-avatars.com/api/?name=' . urlencode($user['Username']) . '&background=e60023&color=fff';
            }
            
            $checkCart = $pdo->query("SHOW TABLES LIKE 'CART'");
            if ($checkCart->rowCount() > 0) {
                $cartStmt = $pdo->prepare("SELECT SUM(Quantity) FROM `CART` WHERE UserID = ?");
                $cartStmt->execute([$userId]);
                $cartCount = $cartStmt->fetchColumn();
                $response['cart_count'] = $cartCount ? (int)$cartCount : 0;
            }
        }
    } catch (PDOException $e) {
    }
}
echo json_encode($response);
?>