<?php
ob_start();
session_start();
error_reporting(E_ALL);
ini_set('display_errors', 0);

require_once 'config.php';

ob_clean();
header('Content-Type: application/json');

$ids = isset($_GET['ids']) ? trim($_GET['ids']) : '';

if (empty($ids)) {
    echo json_encode(['status' => 'error', 'message' => 'No products selected']);
    exit();
}

$idArray = array_map('intval', explode(',', $ids));
$idArray = array_filter($idArray, function($id) { return $id > 0; });

if (empty($idArray)) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid ID']);
    exit();
}

try {
    $placeholders = implode(',', array_fill(0, count($idArray), '?'));
    
    $stmt = $pdo->prepare("SELECT * FROM PRODUCT WHERE ProductID IN ($placeholders)");
    $stmt->execute($idArray);
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode(['status' => 'success', 'data' => $products]);

} catch (Exception $e) {
    echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
}
?>