<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['status' => 'error', 'message' => 'Authentication required.']);
    exit;
}

$userId = $_SESSION['user_id'];
$action = isset($_POST['action']) ? $_POST['action'] : '';

try {
    if ($action === 'avatar' && isset($_FILES['avatar_file'])) {
        $uploadDir = '../uploads/avatars/';
        if (!file_exists($uploadDir)) {
            mkdir($uploadDir, 0777, true);
        }
        
        $file = $_FILES['avatar_file'];
        $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
        $allowed = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
        
        if (in_array($ext, $allowed)) {
            $fileName = 'user_' . $userId . '_' . time() . '.' . $ext;
            $targetPath = $uploadDir . $fileName;
            
            if (move_uploaded_file($file['tmp_name'], $targetPath)) {
                $avatarUrl = 'uploads/avatars/' . $fileName;
                
                $checkCol = $pdo->query("SHOW COLUMNS FROM `USER` LIKE 'Avatar'");
                if ($checkCol->rowCount() === 0) {
                    $pdo->exec("ALTER TABLE `USER` ADD COLUMN `Avatar` VARCHAR(255) DEFAULT NULL");
                }
                
                $stmt = $pdo->prepare("UPDATE `USER` SET Avatar = ? WHERE UserID = ?");
                if ($stmt->execute([$avatarUrl, $userId])) {
                    $_SESSION['avatar'] = $avatarUrl;
                    echo json_encode(['status' => 'success', 'message' => 'Avatar updated successfully.', 'avatar_url' => $avatarUrl]);
                    exit;
                }
            }
        }
        echo json_encode(['status' => 'error', 'message' => 'Invalid file format or upload failed.']);
        exit;
    }

    if ($action === 'account') {
        $username = trim($_POST['username']);
        $phone = trim($_POST['phone']);
        $address = trim($_POST['address']);
        $stmt = $pdo->prepare("UPDATE `USER` SET Username = ?, Phone = ?, Address = ? WHERE UserID = ?");
        if ($stmt->execute([$username, $phone, $address, $userId])) {
            $_SESSION['username'] = $username;
            echo json_encode(['status' => 'success', 'message' => 'Account information updated.']);
        } else {
            echo json_encode(['status' => 'error', 'message' => 'Failed to update account.']);
        }
        exit;
    }

    if ($action === 'password') {
        $currentPwd = $_POST['current_password'];
        $newPwd = $_POST['new_password'];
        $stmt = $pdo->prepare("SELECT PasswordHash FROM `USER` WHERE UserID = ?");
        $stmt->execute([$userId]);
        $user = $stmt->fetch();
        
        if (password_verify($currentPwd, $user['PasswordHash'])) {
            $newHash = password_hash($newPwd, PASSWORD_DEFAULT);
            $updateStmt = $pdo->prepare("UPDATE `USER` SET PasswordHash = ? WHERE UserID = ?");
            if ($updateStmt->execute([$newHash, $userId])) {
                echo json_encode(['status' => 'success', 'message' => 'Password updated successfully.']);
            }
        } else {
            echo json_encode(['status' => 'error', 'message' => 'Current password is incorrect.']);
        }
        exit;
    }

    if ($action === 'payment') {
        $paymentMethod = $_POST['payment_method'];
        $cardNumber = isset($_POST['card_number']) ? trim($_POST['card_number']) : '';
        
        $checkColMethod = $pdo->query("SHOW COLUMNS FROM `USER` LIKE 'PaymentMethod'");
        if ($checkColMethod->rowCount() === 0) {
            $pdo->exec("ALTER TABLE `USER` ADD COLUMN `PaymentMethod` VARCHAR(50) DEFAULT 'COD'");
        }
        $checkColCard = $pdo->query("SHOW COLUMNS FROM `USER` LIKE 'MaskedCard'");
        if ($checkColCard->rowCount() === 0) {
            $pdo->exec("ALTER TABLE `USER` ADD COLUMN `MaskedCard` VARCHAR(20) DEFAULT NULL");
        }

        if ($paymentMethod === 'add_card' && !empty($cardNumber)) {
            $maskedCard = substr($cardNumber, -4);
            $stmt = $pdo->prepare("UPDATE `USER` SET PaymentMethod = 'CARD', MaskedCard = ? WHERE UserID = ?");
            if ($stmt->execute([$maskedCard, $userId])) {
                echo json_encode(['status' => 'success', 'message' => 'Payment method updated to Card.']);
            }
        } else {
            $stmt = $pdo->prepare("UPDATE `USER` SET PaymentMethod = 'COD', MaskedCard = NULL WHERE UserID = ?");
            if ($stmt->execute([$userId])) {
                echo json_encode(['status' => 'success', 'message' => 'Payment method updated to COD.']);
            }
        }
        exit;
    }
} catch (PDOException $e) {
    echo json_encode(['status' => 'error', 'message' => 'Database error.']);
}
?>