<?php
ob_start();
session_start();
error_reporting(E_ALL);
ini_set('display_errors', 0);

require_once 'config.php';

ob_clean();
header('Content-Type: application/json');

try {
    // 1. Get filter parameters from the URL
    $brands = (isset($_GET['brands']) and $_GET['brands'] !== '') ? explode(',', $_GET['brands']) : [];
    $latencies = (isset($_GET['latencies']) and $_GET['latencies'] !== '') ? explode(',', $_GET['latencies']) : [];
    $audios = (isset($_GET['audio']) and $_GET['audio'] !== '') ? explode(',', $_GET['audio']) : [];
    $mics = (isset($_GET['mics']) and $_GET['mics'] !== '') ? explode(',', $_GET['mics']) : [];
    
    $sort = isset($_GET['sort']) ? $_GET['sort'] : 'newest';
    $page = max(1, intval(isset($_GET['page']) ? $_GET['page'] : 1));
    
    $limit = 9; 
    $offset = ($page - 1) * $limit;

   // 2. Building dynamic WHERE statements
    $whereConditions = ["1=1"];
    $params = [];

    if (!empty($brands)) {
        $placeholders = implode(',', array_fill(0, count($brands), '?'));
        $whereConditions[] = "p.BrandLine IN ($placeholders)";
        $params = array_merge($params, $brands);
    }
    if (!empty($latencies)) {
        $placeholders = implode(',', array_fill(0, count($latencies), '?'));
        $whereConditions[] = "p.WirelessLatency IN ($placeholders)";
        $params = array_merge($params, $latencies);
    }
    if (!empty($audios)) {
        $placeholders = implode(',', array_fill(0, count($audios), '?'));
        $whereConditions[] = "p.SurroundSound IN ($placeholders)";
        $params = array_merge($params, $audios);
    }
    if (!empty($mics)) {
        $placeholders = implode(',', array_fill(0, count($mics), '?'));
        $whereConditions[] = "p.NoiseCanceling IN ($placeholders)";
        $params = array_merge($params, $mics);
    }

    $whereSQL = implode(' AND ', $whereConditions);

    // 3. Construct the ORDER BY clause
    $orderSQL = "ORDER BY p.ProductID DESC";
    if ($sort === 'price_asc') {
        $orderSQL = "ORDER BY p.Price ASC";
    } elseif ($sort === 'price_desc') {
        $orderSQL = "ORDER BY p.Price DESC";
    }

    // 4. Count the total number of products
    $stmtCount = $pdo->prepare("SELECT COUNT(*) FROM PRODUCT p WHERE $whereSQL");
    $stmtCount->execute($params);
    $totalItems = $stmtCount->fetchColumn();
    $totalPages = ceil($totalItems / $limit);

    // 5. Include the product along with the number of reviews and average star rating.
    $sql = "
        SELECT p.*,
               (SELECT COUNT(*) FROM REVIEW r WHERE r.ProductID = p.ProductID) AS ReviewCount,
               (SELECT COALESCE(AVG(r.Rating), 0) FROM REVIEW r WHERE r.ProductID = p.ProductID) AS AvgRating
        FROM PRODUCT p
        WHERE $whereSQL 
        $orderSQL 
        LIMIT $limit OFFSET $offset
    ";
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'status' => 'success',
        'data' => $products,
        'pagination' => [
            'current_page' => $page,
            'total_pages' => $totalPages,
            'total_items' => $totalItems
        ]
    ]);

} catch (Exception $e) {
    echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
}
?>