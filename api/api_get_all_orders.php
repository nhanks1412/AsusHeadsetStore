<?php
ob_start(); 
session_start();
error_reporting(E_ALL);
ini_set('display_errors', 0);

require_once 'config.php';

ob_clean(); 
header('Content-Type: application/json');

if (!isset($_SESSION['user_id']) or !in_array(strtolower($_SESSION['role']), ['admin', 'manager'])) {
    echo json_encode(['status' => 'error', 'message' => 'Truy cập bị từ chối!']);
    exit();
}

try {
   // 1. Retrieve the list of orders, including the customer's name, phone number, and address.
    $stmt =$pdo->query("
        SELECT o.*, u.Username, u.Phone, u.Address AS UserAddress 
        FROM `ORDERS` o 
        JOIN USER u ON o.UserID = u.UserID 
        ORDER BY o.OrderDate DESC
    ");
    $orders =$stmt->fetchAll(PDO::FETCH_ASSOC);

// 2. Retrieve details for each item and standardize the delivery address for each order.
    foreach ($orders as &$order) {
        $shippingAddr = 'Address not yet updated';
        if (!empty($order['ShippingAddress'])) {
            $shippingAddr =$order['ShippingAddress'];
        } elseif (!empty($order['Address'])) {
            $shippingAddr =$order['Address'];
        } elseif (!empty($order['UserAddress'])) {
            $shippingAddr =$order['UserAddress'];
        }
        
        $order['Address'] =$shippingAddr;
        $order['ShippingAddress'] =$shippingAddr;

        $stmtDetail =$pdo->prepare("
            SELECT od.Quantity, od.UnitPrice, p.Name, p.ImageURL 
            FROM ORDER_DETAIL od 
            JOIN PRODUCT p ON od.ProductID = p.ProductID 
            WHERE od.OrderID = ?
        ");
        $stmtDetail->execute([$order['OrderID']]);
        $order['Items'] =$stmtDetail->fetchAll(PDO::FETCH_ASSOC);
    }

    echo json_encode(['status' => 'success', 'data' => $orders]);

} catch (Exception $e) { 
    echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
}
?>