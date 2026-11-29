<?php
ob_start();
session_start();
error_reporting(E_ALL);
ini_set('display_errors', 0);

require_once 'config.php';

ob_clean();
header('Content-Type: application/json');

if (!isset($_SESSION['user_id']) or !in_array(strtolower($_SESSION['role']), ['admin', 'manager'])) {
    echo json_encode(['status' => 'error', 'message' => 'Access denied!']);
    exit();
}

$orderId = isset($_POST['order_id']) ? intval($_POST['order_id']) : 0;
$status = isset($_POST['status']) ? trim($_POST['status']) : '';$cancelReason = isset($_POST['cancel_reason']) ? trim($_POST['cancel_reason']) : null;

if ($orderId <= 0 or !in_array($status, ['Confirmed', 'Cancelled'])) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid order data!']);
    exit();
}

if ($status === 'Cancelled' and empty($cancelReason)) {
    echo json_encode(['status' => 'error', 'message' => 'Please select or enter a reason for cancelling the order!']);
    exit();
}

try {
    $checkCol =$pdo->query("SHOW COLUMNS FROM `ORDERS` LIKE 'CancelReason'");
    if ($checkCol->rowCount() === 0) {$pdo->exec("ALTER TABLE `ORDERS` ADD COLUMN `CancelReason` VARCHAR(255) DEFAULT NULL");
    }

    if ($status === 'Cancelled') {
        $stmt =$pdo->prepare("UPDATE `ORDERS` SET Status = ?, CancelReason = ? WHERE OrderID = ?");
        $stmt->execute([$status, $cancelReason,$orderId]);
        echo json_encode(['status' => 'success', 'message' => 'Order successfully cancelled!']);
    } else {
        $stmt =$pdo->prepare("UPDATE `ORDERS` SET Status = ?, CancelReason = NULL WHERE OrderID = ?");
        $stmt->execute([$status,$orderId]);
        echo json_encode(['status' => 'success', 'message' => 'Order successfully confirmed!']);
    }

} catch (Exception $e) {
    echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
}
?>