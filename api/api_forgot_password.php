<?php
ob_start();
session_start();
error_reporting(E_ALL);
ini_set('display_errors', 0);
date_default_timezone_set('Asia/Ho_Chi_Minh');

require_once 'config.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;
use PHPMailer\PHPMailer\SMTP;

$possiblePaths = [
    dirname(__DIR__) . '/PHPMailer-master/src/',
    __DIR__ . '/PHPMailer-master/src/',
    dirname(__DIR__) . '/PHPMailer/src/',
    dirname(__DIR__) . '/PHPMailer/',
    __DIR__ . '/PHPMailer/'
];

$phpMailerDir = null;
foreach ($possiblePaths as$path) {
    if (file_exists($path . 'PHPMailer.php')) {
        $phpMailerDir =$path;
        break;
    }
}

if (!$phpMailerDir) {
    ob_clean();
    header('Content-Type: application/json');
    echo json_encode(['status' => 'error', 'message' => 'File PHPMailer.php not found in the PHPMailer-master/src/ directory!']);
    exit();
}

require_once $phpMailerDir . 'Exception.php';
require_once $phpMailerDir . 'PHPMailer.php';
require_once $phpMailerDir . 'SMTP.php';

ob_clean();
header('Content-Type: application/json');

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $email = isset($_POST['email']) ? trim($_POST['email']) : '';

    if (empty($email)) {
        echo json_encode(['status' => 'error', 'message' => 'Please enter your email address.']);
        exit();
    }

    try {
        $checkToken =$pdo->query("SHOW COLUMNS FROM `USER` LIKE 'ResetToken'");
        if ($checkToken->rowCount() === 0) {$pdo->exec("ALTER TABLE `USER` ADD COLUMN `ResetToken` VARCHAR(100) DEFAULT NULL");
        }
        $checkExpiry =$pdo->query("SHOW COLUMNS FROM `USER` LIKE 'TokenExpiry'");
        if ($checkExpiry->rowCount() === 0) {$pdo->exec("ALTER TABLE `USER` ADD COLUMN `TokenExpiry` DATETIME DEFAULT NULL");
        }

        $stmt =$pdo->prepare("SELECT UserID, Username FROM `USER` WHERE Email = ? LIMIT 1");
        $stmt->execute([$email]);
        $user =$stmt->fetch(PDO::FETCH_ASSOC);

        if (!$user) {
            echo json_encode(['status' => 'error', 'message' => 'This email address is not registered in our system.']);
            exit();
        }

        $token = bin2hex(random_bytes(32));$expiry = date('Y-m-d H:i:s', strtotime('+1 hour'));

        $updateStmt =$pdo->prepare("UPDATE `USER` SET ResetToken = ?, TokenExpiry = ? WHERE UserID = ?");

        if ($updateStmt->execute([$token, $expiry,$user['UserID']])) {
            $resetPageName = file_exists(dirname(__DIR__) . '/reset_password.html') ? 'reset_password.html' : 'reset-password.html';$resetLink = "http://localhost/AsusHeadsetStore/" . $resetPageName . "?token=" . $token;

            $mail = new PHPMailer(true);

            try {
                $mail->isSMTP();$mail->CharSet    = 'UTF-8';
                $mail->Host       = 'smtp.gmail.com';$mail->SMTPAuth   = true;

                $mail->Username   = 'llgameslow7744@gmail.com';
                $mail->Password   = 'eekihcmswshvhepn';

                $mail->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS;
                $mail->Port       = 465;

                $mail->SMTPOptions = array(
                    'ssl' => array(
                        'verify_peer'       => false,
                        'verify_peer_name'  => false,
                        'allow_self_signed' => true
                    )
                );

                $mail->setFrom('llgameslow7744@gmail.com', 'ASUS Gear Command Center');
                $mail->addAddress($email,$user['Username']);

                $mail->isHTML(true);
                $mail->Subject = 'Password Reset Request - ASUS Gear';$mail->Body    = "
                    <div style='font-family: Arial, sans-serif; background-color: #f1f2f6; padding: 30px;'>
                        <div style='max-width: 500px; margin: auto; background: white; padding: 30px; border-radius: 8px; border-top: 4px solid #e60023;'>
                            <h2 style='color: #2d3436; text-transform: uppercase;'>SECURITY ALERT</h2>
                            <p>Hello <strong>{$user['Username']}</strong>,</p>
                            <p>We received a request to reset your password for your ASUS Gear account.</p>
                            <p>Please click the secure button below to set up a new password. This link will expire in exactly 1 hour.</p>
                            <div style='text-align: center; margin: 30px 0;'>
                                <a href='{$resetLink}' style='background-color: #e60023; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;'>RESET MY PASSWORD</a>
                            </div>
                            <p style='color: #636e72; font-size: 13px;'>If you did not request this, please ignore this email. Your account remains secure.</p>
                            <hr style='border: none; border-top: 1px solid #dfe6e9; margin: 20px 0;'>
                            <p style='color: #b2bec3; font-size: 12px; text-align: center;'>ASUS Gear Command Center &copy; 2026</p>
                        </div>
                    </div>
                ";

                $mail->send();
                ob_clean();
                echo json_encode([
                    'status' => 'success',
                    'message' => 'A password reset link has been sent to your email. Please check your Inbox (or Spam folder).'
                ]);
            } catch (Exception $e) {
                ob_clean();
                echo json_encode([
                    'status' => 'error',
                    'message' => "System error: Unable to send email: {$mail->ErrorInfo}"
                ]);
            }
        } else {
            ob_clean();
            echo json_encode(['status' => 'error', 'message' => 'Failed to generate security token.']);
        }
    } catch (PDOException $e) {
        ob_clean();
        echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
    }
}
?>