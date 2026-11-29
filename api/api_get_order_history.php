<?php
session_start();
header('Content-Type: application/json');
require_once 'config.php';

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['status' => 'error', 'message' => 'Unauthorized']);
    exit;
}

$user_id = $_SESSION['user_id'];

try {
    $stmtUser = $pdo->prepare("SELECT Username FROM USER WHERE UserID = ?");
    $stmtUser->execute([$user_id]);
    $username = $stmtUser->fetchColumn();
    
    $stmtPurchases = $pdo->prepare("
        SELECT od.ProductID, COUNT(od.DetailID) as PurchaseCount 
        FROM `ORDERS` o 
        JOIN ORDER_DETAIL od ON o.OrderID = od.OrderID 
        WHERE o.UserID = ? AND o.Status = 'Confirmed' 
        GROUP BY od.ProductID
    ");
    $stmtPurchases->execute([$user_id]);
    $purchaseCounts = [];
    while ($row = $stmtPurchases->fetch(PDO::FETCH_ASSOC)) {
        $purchaseCounts[$row['ProductID']] = intval($row['PurchaseCount']);
    }

    $stmtReviews = $pdo->prepare("
        SELECT ProductID, COUNT(*) as ReviewCount 
        FROM REVIEW 
        WHERE Username = ? 
        GROUP BY ProductID
    ");
    $stmtReviews->execute([$username]);
    $reviewCounts = [];
    while ($row = $stmtReviews->fetch(PDO::FETCH_ASSOC)) {
        $reviewCounts[$row['ProductID']] = intval($row['ReviewCount']);
    }

    $availableReviews = [];
    foreach ($purchaseCounts as $pid => $purchased) {
        $reviewed = isset($reviewCounts[$pid]) ? $reviewCounts[$pid] : 0;
        $availableReviews[$pid] = $purchased - $reviewed;
    }
  
    $stmt = $pdo->prepare("SELECT * FROM `ORDERS` WHERE UserID = ? ORDER BY OrderDate ASC");
    $stmt->execute([$user_id]);
    $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($orders as &$order) {
        $stmtItems = $pdo->prepare("
            SELECT od.ProductID, od.Quantity, od.UnitPrice, p.Name, p.ImageURL
            FROM ORDER_DETAIL od
            JOIN PRODUCT p ON od.ProductID = p.ProductID
            WHERE od.OrderID = ?
        ");
        $stmtItems->execute([$order['OrderID']]);
        $items = $stmtItems->fetchAll(PDO::FETCH_ASSOC);

        foreach ($items as &$item) {
            $pid = $item['ProductID'];
            $item['IsReviewed'] = 0; 
            
            if ($order['Status'] === 'Confirmed') {
                if (isset($availableReviews[$pid]) && $availableReviews[$pid] > 0) {
                    $item['IsReviewed'] = 0; 
                    $availableReviews[$pid]--; 
                } else {
                    $item['IsReviewed'] = 1;
                }
            } else {
                $item['IsReviewed'] = 2;
            }
        }
        $order['Items'] = $items;
    }

    $orders = array_values(array_reverse($orders));

    echo json_encode(['status' => 'success', 'data' => $orders]);

} catch (Exception $e) {
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
}
?>