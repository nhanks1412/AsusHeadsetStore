<?php
error_reporting(0);
ini_set('display_errors', 0);
session_start();
header('Content-Type: application/json');
require_once 'config.php';

$id = intval($_GET['id'] ?? 0);
if ($id <= 0) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid Product ID']);
    exit;
}

try {
    $stmt = $pdo->prepare("SELECT * FROM PRODUCT WHERE ProductID = ?");
    $stmt->execute([$id]);
    $product = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$product) {
        echo json_encode(['status' => 'error', 'message' => 'Product not found']);
        exit;
    }

    $can_review = false;
    if (isset($_SESSION['user_id'])) {
        $user_id = $_SESSION['user_id'];
        
        $stmtUser = $pdo->prepare("SELECT Username FROM USER WHERE UserID = ?");
        $stmtUser->execute([$user_id]);
        $username = $stmtUser->fetchColumn();

        if ($username) {
            $stmtPurchases = $pdo->prepare("
                SELECT COUNT(od.DetailID) 
                FROM `ORDERS` o
                JOIN ORDER_DETAIL od ON o.OrderID = od.OrderID
                WHERE o.UserID = ? AND od.ProductID = ? AND o.Status = 'Confirmed'
            ");
            $stmtPurchases->execute([$user_id, $id]);
            $totalPurchases = intval($stmtPurchases->fetchColumn());

            $stmtReviews = $pdo->prepare("
                SELECT COUNT(*) FROM REVIEW WHERE Username = ? AND ProductID = ?
            ");
            $stmtReviews->execute([$username, $id]);
            $totalReviews = intval($stmtReviews->fetchColumn());

            if ($totalPurchases > $totalReviews) {
                $can_review = true;
            }
        }
    }

    ob_clean();
    echo json_encode(['status' => 'success', 'data' => $product, 'can_review' => $can_review]);

} catch (Exception $e) {
    ob_clean();
    echo json_encode(['status' => 'error', 'message' => 'System error: ' . $e->getMessage()]);
}
?>