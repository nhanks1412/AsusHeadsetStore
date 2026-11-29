<?php
session_start();
header('Content-Type: application/json');
require_once 'config.php';

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['status' => 'error', 'message' => 'Please login to submit a review.']);
    exit;
}

$user_id = $_SESSION['user_id'];
$product_id = intval($_POST['product_id'] ?? 0);
$rating = intval($_POST['rating'] ?? 0);
$comment = trim($_POST['comment'] ?? '');

if ($product_id <= 0 || $rating < 1 || $rating > 5) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid review data.']);
    exit;
}

try {
    $stmtUser = $pdo->prepare("SELECT Username FROM USER WHERE UserID = ?");
    $stmtUser->execute([$user_id]);
    $username = $stmtUser->fetchColumn();

    if (!$username) {
        echo json_encode(['status' => 'error', 'message' => 'User not found.']);
        exit;
    }

    $stmtPurchases = $pdo->prepare("
        SELECT COUNT(od.DetailID) 
        FROM `ORDERS` o
        JOIN ORDER_DETAIL od ON o.OrderID = od.OrderID
        WHERE o.UserID = ? AND od.ProductID = ? AND o.Status = 'Confirmed'
    ");
    $stmtPurchases->execute([$user_id, $product_id]);
    $totalPurchases = intval($stmtPurchases->fetchColumn());

    if ($totalPurchases === 0) {
        echo json_encode(['status' => 'error', 'message' => 'You can only review products you have successfully purchased.']);
        exit;
    }

    $stmtReviews = $pdo->prepare("
        SELECT COUNT(*) 
        FROM REVIEW 
        WHERE Username = ? AND ProductID = ?
    ");
    $stmtReviews->execute([$username, $product_id]);
    $totalReviews = intval($stmtReviews->fetchColumn());

    if ($totalReviews >= $totalPurchases) {
        echo json_encode(['status' => 'error', 'message' => 'You have already reviewed all your purchased items for this product.']);
        exit;
    }

    $stmtInsert = $pdo->prepare("
        INSERT INTO REVIEW (ProductID, Username, Rating, Comment) 
        VALUES (?, ?, ?, ?)
    ");
    $stmtInsert->execute([$product_id, $username, $rating, $comment]);

    echo json_encode(['status' => 'success', 'message' => 'Thank you! Your review has been submitted successfully.']);

} catch (Exception $e) {
    echo json_encode(['status' => 'error', 'message' => 'System error: ' . $e->getMessage()]);
}
?>