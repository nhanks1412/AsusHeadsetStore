<?php
session_start();
header('Content-Type: application/json');

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $action = $_POST['action'] ?? '';
    $product_id = intval($_POST['product_id'] ?? 0);

    if (!isset($_SESSION['cart'])) {
        $_SESSION['cart'] = [];
    }

    if ($action === 'remove') {
        unset($_SESSION['cart'][$product_id]);
    } elseif ($action === 'update') {
        $qty = intval($_POST['quantity'] ?? 1);
        if ($qty > 0) {
            $_SESSION['cart'][$product_id] = $qty;
        } else {
            unset($_SESSION['cart'][$product_id]);
        }
    } elseif ($action === 'clear') {
        $_SESSION['cart'] = [];
    }

    $total_items = empty($_SESSION['cart']) ? 0 : array_sum($_SESSION['cart']);
    echo json_encode(['status' => 'success', 'total_items' => $total_items]);
}
?>