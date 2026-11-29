<?php
error_reporting(0);
ini_set('display_errors', 0);
session_start();
header('Content-Type: application/json');
require_once 'config.php';

$product_id = intval($_GET['id'] ?? 0);

if ($product_id <= 0) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid Product ID']);
    exit;
}

try {
    $stmt = $pdo->prepare("
        SELECT ReviewID, Username, Rating, Comment, CreatedAt 
        FROM REVIEW 
        WHERE ProductID = ? 
        ORDER BY CreatedAt DESC
    ");
    $stmt->execute([$product_id]);
    $reviews = $stmt->fetchAll(PDO::FETCH_ASSOC);

    ob_clean(); 
    echo json_encode(['status' => 'success', 'data' => $reviews]);

} catch (Exception $e) {
    ob_clean();
    echo json_encode(['status' => 'error', 'message' => 'System error: ' . $e->getMessage()]);
}
?>