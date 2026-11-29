<?php
session_start();
header('Content-Type: application/json');
require_once 'config.php';

if (!isset($_SESSION['role']) || ($_SESSION['role'] !== 'Admin' && $_SESSION['role'] !== 'Manager')) {
    echo json_encode(['status' => 'error', 'message' => 'Access Denied!']);
    exit();
}

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $banner_id = intval($_POST['banner_id'] ?? 1); 
    
    $badge = trim($_POST['badge'] ?? '');
    $headline = trim($_POST['headline'] ?? '');
    $subtext = trim($_POST['subtext'] ?? '');
    $btn_text = trim($_POST['btn_text'] ?? '');
    $btn_link = trim($_POST['btn_link'] ?? '');
    $image_url = trim($_POST['image_url'] ?? '');
    
    $final_image = '';

    if (isset($_FILES['image_file']) && $_FILES['image_file']['error'] === UPLOAD_ERR_OK) {
        $upload_dir = '../uploads/';
        if (!is_dir($upload_dir)) mkdir($upload_dir, 0777, true);
        
        $ext = strtolower(pathinfo($_FILES['image_file']['name'], PATHINFO_EXTENSION));
        $allowed = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
        
        if (in_array($ext, $allowed)) {
            $filename = 'banner_' . time() . '.' . $ext;
            if (move_uploaded_file($_FILES['image_file']['tmp_name'], $upload_dir . $filename)) {
                $final_image = 'uploads/' . $filename;
            }
        }
    } elseif (!empty($image_url)) {
        $final_image = $image_url;
    }

    try {
        if (!empty($final_image)) {
            $stmt = $pdo->prepare("UPDATE BANNER SET BadgeText=?, Headline=?, Subtext=?, BtnText=?, BtnLink=?, BgImage=? WHERE BannerID=?");
            $stmt->execute([$badge, $headline, $subtext, $btn_text, $btn_link, $final_image, $banner_id]);
        } else {
            $stmt = $pdo->prepare("UPDATE BANNER SET BadgeText=?, Headline=?, Subtext=?, BtnText=?, BtnLink=? WHERE BannerID=?");
            $stmt->execute([$badge, $headline, $subtext, $btn_text, $btn_link, $banner_id]);
        }
        
        echo json_encode(['status' => 'success', 'message' => 'Update Banner ' . $banner_id . ' success!']);
    } catch (PDOException $e) {
        echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
    }
}
?>