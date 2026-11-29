<?php
error_reporting(0);
ini_set('display_errors', 0);

session_start();
header('Content-Type: application/json');

try {
    require_once 'config.php';

    if (!isset($_SESSION['user_id'])) {
        echo json_encode(['success' => false, 'message' => 'Please login to checkout.']);
        exit;
    }

    $user_id = $_SESSION['user_id'];
    $payment_method = $_POST['payment_method'] ?? 'COD';
    $new_card = $_POST['new_card'] ?? ''; 
    $shipping_address = $_POST['shipping_address'] ?? ''; 

    $pdo->beginTransaction();

    $stmtUser = $pdo->prepare("SELECT Address FROM USER WHERE UserID = ?");
    $stmtUser->execute([$user_id]);
    $user = $stmtUser->fetch(PDO::FETCH_ASSOC);

    $final_address = $user['Address'];

    if (!empty(trim($shipping_address))) {
        $stmtUpdateAddr = $pdo->prepare("UPDATE USER SET Address = ? WHERE UserID = ?");
        $stmtUpdateAddr->execute([trim($shipping_address), $user_id]);
        $final_address = trim($shipping_address);
    }

    if (empty(trim($final_address))) {
        $pdo->rollBack();
        echo json_encode(['success' => false, 'message' => 'Please provide a shipping address.']);
        exit;
    }

    if ($payment_method === 'CARD' && !empty(trim($new_card))) {
        $masked = substr(trim($new_card), -4);
        $stmtUpdateCard = $pdo->prepare("UPDATE USER SET PaymentMethod = 'CARD', MaskedCard = ? WHERE UserID = ?");
        $stmtUpdateCard->execute([$masked, $user_id]);
    }

    if (!isset($_SESSION['cart']) || empty($_SESSION['cart'])) {
        $pdo->rollBack();
        echo json_encode(['success' => false, 'message' => 'Your cart is empty.']);
        exit;
    }

    $cartItems = $_SESSION['cart'];
    $totalAmount = 0;
    
    foreach ($cartItems as $product_id => $quantity) {
        $stmtProd = $pdo->prepare("SELECT Price, StockQuantity FROM PRODUCT WHERE ProductID = ?");
        $stmtProd->execute([$product_id]);
        $product = $stmtProd->fetch(PDO::FETCH_ASSOC);

        if (!$product || $product['StockQuantity'] < $quantity) {
            $pdo->rollBack();
            echo json_encode(['success' => false, 'message' => 'Product is out of stock.']);
            exit;
        }
        $totalAmount += $product['Price'] * $quantity;
    }

    $shippingFee = 5.00;
    $totalAmount += $shippingFee;

    $stmtOrder = $pdo->prepare("INSERT INTO `ORDERS` (UserID, TotalAmount, PaymentMethod, Status) VALUES (?, ?, ?, 'Pending')");
    $stmtOrder->execute([$user_id, $totalAmount, $payment_method]);
    $order_id = $pdo->lastInsertId();

    foreach ($cartItems as $product_id => $quantity) {
        $stmtProd = $pdo->prepare("SELECT Price FROM PRODUCT WHERE ProductID = ?");
        $stmtProd->execute([$product_id]);
        $product = $stmtProd->fetch(PDO::FETCH_ASSOC);

        $stmtDetail = $pdo->prepare("INSERT INTO ORDER_DETAIL (OrderID, ProductID, Quantity, UnitPrice) VALUES (?, ?, ?, ?)");
        $stmtDetail->execute([$order_id, $product_id, $quantity, $product['Price']]);

        $stmtUpdateStock = $pdo->prepare("UPDATE PRODUCT SET StockQuantity = StockQuantity - ? WHERE ProductID = ?");
        $stmtUpdateStock->execute([$quantity, $product_id]);
    }

    unset($_SESSION['cart']);

    $pdo->commit();
    echo json_encode(['success' => true, 'message' => 'Order placed successfully.', 'order_id' => $order_id]);

} catch (Exception $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    echo json_encode(['success' => false, 'message' => 'System error: ' . $e->getMessage()]);
}
?>