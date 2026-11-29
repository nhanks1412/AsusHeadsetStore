<?php
header('Content-Type: application/json');
require_once 'config.php';

try {

    $sql = "SELECT * FROM PRODUCT WHERE OldPrice IS NOT NULL AND OldPrice > Price ORDER BY Price ASC LIMIT 5";
    $stmt = $pdo->query($sql);
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode(['status' => 'success', 'data' => $products]);
} catch (PDOException $e) {
    echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
}
?>