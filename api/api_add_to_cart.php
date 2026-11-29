<?php
session_start();
header('Content-Type: application/json');
require_once 'config.php';

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['status' => 'error', 'message' => 'Please log in to add products to your cart!']);
    exit();
}

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $product_id = intval($_POST['product_id'] ?? 0);
    $quantity = intval($_POST['quantity'] ?? 1);

    if ($product_id <= 0 || $quantity <= 0) {
        echo json_encode(['status' => 'error', 'message' => 'Invalid data!']);
        exit();
    }

    try {
        $stmt = $pdo->prepare("SELECT * FROM PRODUCT WHERE ProductID = ?");
        $stmt->execute([$product_id]);
        $product = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$product) {
            echo json_encode(['status' => 'error', 'message' => 'The product does not exist!']);
            exit();
        }

        if ($product['StockQuantity'] < $quantity) {
            echo json_encode(['status' => 'error', 'message' => 'Insufficient stock!']);
            exit();
        }

        if (!isset($_SESSION['cart'])) {
            $_SESSION['cart'] = [];
        }

        if (isset($_SESSION['cart'][$product_id])) {
            $_SESSION['cart'][$product_id] += $quantity;
        } else {
            $_SESSION['cart'][$product_id] = $quantity;
        }

        $total_items = array_sum($_SESSION['cart']);

        echo json_encode([
            'status' => 'success',
            'message' => 'Product successfully added to the cart!',
            'total_items' => $total_items
        ]);

    } catch (PDOException $e) {
        echo json_encode(['status' => 'error', 'message' => 'Error Database: ' . $e->getMessage()]);
    }
}
?>