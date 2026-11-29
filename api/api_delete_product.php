<?php
session_start();
header('Content-Type: application/json');
require_once 'config.php';

if (!isset($_SESSION['role']) || ($_SESSION['role'] !== 'Admin' && $_SESSION['role'] !== 'Manager')) {
    echo json_encode(['status' => 'error', 'message' => 'Access Denied!']);
    exit();
}

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $id = $_POST['product_id'] ?? '';

    if (empty($id)) {
        echo json_encode(['status' => 'error', 'message' => 'Product ID is missing!']);
        exit();
    }

    try {
        $stmt = $pdo->prepare("DELETE FROM PRODUCT WHERE ProductID = ?");
        if ($stmt->execute([$id])) {
            echo json_encode(['status' => 'success', 'message' => 'The product has been removed from the system!']);
        } else {
            echo json_encode(['status' => 'error', 'message' => 'Unable to delete the product.']);
        }
    } catch (PDOException $e) {
        echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
    }
}
?>