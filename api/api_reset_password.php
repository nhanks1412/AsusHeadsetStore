<?php
ob_start();
session_start();
error_reporting(E_ALL);
ini_set('display_errors', 0);
date_default_timezone_set('Asia/Ho_Chi_Minh');

require_once 'config.php';

ob_clean();
header('Content-Type: application/json');

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $token = isset($_POST['token']) ? trim($_POST['token']) : '';$new_password = isset($_POST['new_password']) ?$_POST['new_password'] : '';

    if (empty($token) or empty($new_password)) {
        echo json_encode(['status' => 'error', 'message' => 'Missing required security values.']);
        exit();
    }

    if (strlen($new_password) < 8) {
        echo json_encode(['status' => 'error', 'message' => 'Password must be at least 8 characters.']);
        exit();
    }

    try {
        $currentTime = date('Y-m-d H:i:s');
        $stmt =$pdo->prepare("SELECT UserID FROM `USER` WHERE ResetToken = ? AND TokenExpiry > ? LIMIT 1");
        $stmt->execute([$token,$currentTime]);
        $user =$stmt->fetch(PDO::FETCH_ASSOC);

        if (!$user) {
            echo json_encode(['status' => 'error', 'message' => 'The recovery code is invalid or has expired. Please request a new code.']);
            exit();
        }

        $hashedPassword = password_hash($new_password, PASSWORD_DEFAULT);

        $checkPassCol =$pdo->query("SHOW COLUMNS FROM `USER` LIKE 'PasswordHash'");
        $passColName = ($checkPassCol->rowCount() > 0) ? 'PasswordHash' : 'Password';

        $updateStmt =$pdo->prepare("UPDATE `USER` SET `$passColName` = ?, ResetToken = NULL, TokenExpiry = NULL WHERE UserID = ?");

        if ($updateStmt->execute([$hashedPassword,$user['UserID']])) {
            ob_clean();
            echo json_encode([
                'status' => 'success',
                'message' => 'Password successfully changed! You are being redirected back to the login page...'
            ]);
        } else {
            ob_clean();
            echo json_encode(['status' => 'error', 'message' => 'Failed to save new password.']);
        }
    } catch (PDOException $e) {
        ob_clean();
        echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
    }
}
?>