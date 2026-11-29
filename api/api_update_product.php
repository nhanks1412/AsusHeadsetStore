<?php
session_start();
header('Content-Type: application/json');
require_once 'config.php';

if (!isset($_SESSION['role']) || ($_SESSION['role'] !== 'Admin' && $_SESSION['role'] !== 'Manager')) {
    echo json_encode(['status' => 'error', 'message' => 'Access Denied!']);
    exit();
}

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $id = intval($_POST['product_id']);
    $name = trim($_POST['name'] ?? '');
    $brand = trim($_POST['brand_line'] ?? '');
    $latency = trim($_POST['wireless_latency'] ?? '');
    $audio = trim($_POST['surround_sound'] ?? '');
    $mic = trim($_POST['noise_canceling'] ?? '');
    $stock = intval($_POST['stock'] ?? 0);
    $price = floatval($_POST['price'] ?? 0);
    $old_price = !empty($_POST['old_price']) ? floatval($_POST['old_price']) : NULL;
    $desc = trim($_POST['description'] ?? '');
    
    $image_url = trim($_POST['image_url'] ?? '');
    $final_image = '';

    if (isset($_FILES['image_file']) && $_FILES['image_file']['error'] === UPLOAD_ERR_OK) {
        $upload_dir = '../uploads/';
        if (!is_dir($upload_dir)) mkdir($upload_dir, 0777, true);
        $ext = strtolower(pathinfo($_FILES['image_file']['name'], PATHINFO_EXTENSION));
        if (in_array($ext, ['jpg', 'jpeg', 'png', 'webp'])) {
            $filename = 'prod_' . time() . '.' . $ext;
            if (move_uploaded_file($_FILES['image_file']['tmp_name'], $upload_dir . $filename)) {
                $final_image = 'uploads/' . $filename;
            }
        }
    } elseif (!empty($image_url)) {
        $final_image = $image_url;
    }

    try {
        if (!empty($final_image)) {
            $stmt = $pdo->prepare("UPDATE PRODUCT SET Name=?, BrandLine=?, WirelessLatency=?, SurroundSound=?, NoiseCanceling=?, Price=?, OldPrice=?, StockQuantity=?, Description=?, ImageURL=? WHERE ProductID=?");
            $stmt->execute([$name, $brand, $latency, $audio, $mic, $price, $old_price, $stock, $desc, $final_image, $id]);
        } else {
            $stmt = $pdo->prepare("UPDATE PRODUCT SET Name=?, BrandLine=?, WirelessLatency=?, SurroundSound=?, NoiseCanceling=?, Price=?, OldPrice=?, StockQuantity=?, Description=? WHERE ProductID=?");
            $stmt->execute([$name, $brand, $latency, $audio, $mic, $price, $old_price, $stock, $desc, $id]);
        }
        
        echo json_encode(['status' => 'success', 'message' => 'Product updated successfully!']);
    } catch (PDOException $e) {
        echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
    }
}
?>