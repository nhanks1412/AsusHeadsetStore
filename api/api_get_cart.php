<?php
session_start();
header('Content-Type: application/json');
require_once 'config.php';

// Check if the shopping cart is empty
if (!isset($_SESSION['cart']) || empty($_SESSION['cart'])) {
    echo json_encode(['status' => 'success', 'data' => [], 'subtotal' => 0]);
    exit();
}

$cart = $_SESSION['cart'];
$ids = implode(',', array_map('intval', array_keys($cart)));
$subtotal = 0;

try {
    // Query product information
    $stmt = $pdo->query("SELECT ProductID, Name, BrandLine, Price, ImageURL FROM PRODUCT WHERE ProductID IN ($ids)");
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);

    $cartData = [];
    foreach ($products as $p) {
        $id = $p['ProductID'];
        $qty = $cart[$id];
        $totalPrice = $p['Price'] * $qty;
        $subtotal += $totalPrice;

        $p['Quantity'] = $qty;
        $p['TotalPrice'] = $totalPrice;
        $cartData[] = $p;
    }

    echo json_encode([
        'status' => 'success',
        'data' => $cartData,
        'subtotal' => $subtotal
    ]);
} catch (PDOException $e) {
    echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
}
?>