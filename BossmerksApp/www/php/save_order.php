<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/db.php';

function send_json(bool $success, string $message, array $extra = [], int $status = 200): void
{
    http_response_code($status);
    echo json_encode(array_merge([
        'success' => $success,
        'message' => $message
    ], $extra));
    exit;
}

function clean(?string $value): string
{
    return trim((string) $value);
}

function nullable_date(?string $value): ?string
{
    $value = clean($value);
    return $value === '' ? null : $value;
}

function get_table_columns(PDO $pdo, string $table): array
{
    $stmt = $pdo->query("SHOW COLUMNS FROM `$table`");
    return array_column($stmt->fetchAll(PDO::FETCH_ASSOC), 'Field');
}

function table_has_column(PDO $pdo, string $table, string $column): bool
{
    return in_array($column, get_table_columns($pdo, $table), true);
}

function get_first_user_id(PDO $pdo): int
{
    $userColumns = get_table_columns($pdo, 'users');

    if (in_array('id', $userColumns, true)) {
        $stmt = $pdo->query("SELECT id FROM users ORDER BY id ASC LIMIT 1");
        $user = $stmt->fetch();

        if ($user && isset($user['id'])) {
            return (int) $user['id'];
        }
    }

    if (in_array('user_id', $userColumns, true)) {
        $stmt = $pdo->query("SELECT user_id FROM users ORDER BY user_id ASC LIMIT 1");
        $user = $stmt->fetch();

        if ($user && isset($user['user_id'])) {
            return (int) $user['user_id'];
        }
    }

    throw new Exception('No user found in users table. Register/login at least one user first.');
}

function find_product_id(PDO $pdo, string $productText): ?int
{
    $productColumns = get_table_columns($pdo, 'products');

    if (!in_array('id', $productColumns, true)) {
        return null;
    }

    $possibleNameColumns = [
        'product_name',
        'name',
        'title',
        'product_type',
        'type'
    ];

    foreach ($possibleNameColumns as $column) {
        if (in_array($column, $productColumns, true)) {
            $stmt = $pdo->prepare("SELECT id FROM products WHERE `$column` LIKE ? LIMIT 1");
            $stmt->execute(['%' . $productText . '%']);
            $product = $stmt->fetch();

            if ($product && isset($product['id'])) {
                return (int) $product['id'];
            }
        }
    }

    return null;
}

function find_fabric_id(PDO $pdo, string $fabricText): ?int
{
    $fabricColumns = get_table_columns($pdo, 'fabrics');

    if (!in_array('id', $fabricColumns, true)) {
        return null;
    }

    $possibleNameColumns = [
        'fabric_name',
        'name',
        'fabric',
        'type'
    ];

    foreach ($possibleNameColumns as $column) {
        if (in_array($column, $fabricColumns, true)) {
            $stmt = $pdo->prepare("SELECT id FROM fabrics WHERE `$column` LIKE ? LIMIT 1");
            $stmt->execute(['%' . $fabricText . '%']);
            $fabric = $stmt->fetch();

            if ($fabric && isset($fabric['id'])) {
                return (int) $fabric['id'];
            }
        }
    }

    return null;
}

function format_player_list(array $players): string
{
    if (count($players) === 0) {
        return 'No player list added.';
    }

    $lines = [];

    foreach ($players as $index => $player) {
        $surname = clean($player['surname'] ?? '');
        $number = clean($player['number'] ?? '');
        $size = clean($player['size'] ?? '');
        $gender = clean($player['gender'] ?? '');

        if ($surname === '' && $number === '') {
            continue;
        }

        $lines[] = ($index + 1) . ". " .
            ($surname !== '' ? $surname : 'N/A') .
            " | #" . ($number !== '' ? $number : 'N/A') .
            " | " . ($size !== '' ? $size : 'N/A') .
            " | " . ($gender !== '' ? $gender : 'N/A');
    }

    return count($lines) > 0 ? implode("\n", $lines) : 'No player list added.';
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    send_json(false, 'Invalid request method.', [], 405);
}

try {
    if (!isset($_POST['order_json'])) {
        send_json(false, 'Missing order data.', [], 400);
    }

    $payload = json_decode($_POST['order_json'], true);

    if (!is_array($payload)) {
        send_json(false, 'Invalid JSON data.', [], 400);
    }

    $client = $payload['client'] ?? [];
    $product = $payload['product'] ?? [];
    $order = $payload['order'] ?? [];
    $players = $payload['players'] ?? [];

    $clientName = clean($client['name'] ?? '');
    $contactNumber = clean($client['contact'] ?? '');
    $emailAddress = clean($client['email'] ?? '');
    $teamName = clean($client['team'] ?? '');
    $address = clean($client['address'] ?? '');

    $productSection = clean($product['section'] ?? '');
    $productType = clean($product['type'] ?? '');
    $fabricType = clean($product['fabric'] ?? '');
    $styleType = clean($product['style'] ?? '');
    $gender = clean($product['gender'] ?? '');
    $composition = clean($product['composition'] ?? '');
    $neckline = clean($product['neckline'] ?? '');
    $backCut = clean($product['backCut'] ?? '');
    $linings = clean($product['linings'] ?? '');
    $sidePanel = clean($product['sidePanel'] ?? '');
    $pattern = clean($product['pattern'] ?? '');

    $quantity = (int)($order['quantity'] ?? 0);
    $defaultSize = clean($order['defaultSize'] ?? '');
    $targetDate = nullable_date($order['targetDate'] ?? '');
    $designInstructions = clean($order['designInstructions'] ?? '');

    if ($clientName === '') {
        send_json(false, 'Client name is required.', [], 400);
    }

    if ($contactNumber === '') {
        send_json(false, 'Contact number is required.', [], 400);
    }

    if ($teamName === '') {
        send_json(false, 'Team or organization name is required.', [], 400);
    }

    if ($quantity < 1) {
        send_json(false, 'Quantity must be at least 1.', [], 400);
    }

    $referencePath = null;

    if (isset($_FILES['design_reference']) && $_FILES['design_reference']['error'] === UPLOAD_ERR_OK) {
        $uploadDir = __DIR__ . '/uploads/order_refs/';

        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0777, true);
        }

        $originalName = $_FILES['design_reference']['name'];
        $tmpName = $_FILES['design_reference']['tmp_name'];
        $extension = strtolower(pathinfo($originalName, PATHINFO_EXTENSION));

        $allowedExtensions = ['jpg', 'jpeg', 'png', 'webp', 'pdf'];

        if (!in_array($extension, $allowedExtensions, true)) {
            send_json(false, 'Invalid file type. Allowed: JPG, JPEG, PNG, WEBP, PDF.', [], 400);
        }

        $safeName = 'design_ref_' . time() . '_' . bin2hex(random_bytes(5)) . '.' . $extension;
        $destination = $uploadDir . $safeName;

        if (!move_uploaded_file($tmpName, $destination)) {
            send_json(false, 'Failed to upload design reference.', [], 400);
        }

        $referencePath = 'php/uploads/order_refs/' . $safeName;
    }

    $pdo->beginTransaction();

    /*
      Your database requires user_id in design_requests and orders.
      Since your quote form is public, this uses the first user in users table.
      Make sure your users table has at least one account.
    */
    $userId = get_first_user_id($pdo);

    $productId = find_product_id($pdo, $productType);
    $fabricId = find_fabric_id($pdo, $fabricType);

    $playerList = is_array($players) ? format_player_list($players) : 'No player list added.';

    $preferredColors = $designInstructions !== ''
        ? mb_substr($designInstructions, 0, 120)
        : mb_substr($pattern, 0, 120);

    $designBrief = "
CLIENT INFORMATION
Name: {$clientName}
Contact: {$contactNumber}
Email: " . ($emailAddress !== '' ? $emailAddress : 'N/A') . "
Team / Organization: {$teamName}
Address: " . ($address !== '' ? $address : 'N/A') . "

PRODUCT DETAILS
Product Section: {$productSection}
Product Type: {$productType}
Fabric: {$fabricType}
Style: {$styleType}
Gender: {$gender}
Order Composition: {$composition}
Neckline: {$neckline}
Back Cut: {$backCut}
Linings: {$linings}
Side Panel: {$sidePanel}
Pattern: {$pattern}

ORDER DETAILS
Quantity: {$quantity}
Default Size: {$defaultSize}
Target Date: " . ($targetDate !== null ? $targetDate : 'N/A') . "
Reference File: " . ($referencePath !== null ? $referencePath : 'No file uploaded') . "

PLAYER LIST
{$playerList}

DESIGN INSTRUCTIONS
" . ($designInstructions !== '' ? $designInstructions : 'N/A');

    $aiPrompt = "Create a Bossmerksph Apparel sublimation mockup for {$teamName}. Product: {$productType}. Fabric: {$fabricType}. Style: {$styleType}. Pattern: {$pattern}. Quantity: {$quantity}. Design brief: {$designInstructions}";

    $designRequestStmt = $pdo->prepare("
        INSERT INTO design_requests (
            user_id,
            product_id,
            fabric_id,
            preferred_colors,
            design_brief,
            ai_prompt,
            status
        )
        VALUES (
            :user_id,
            :product_id,
            :fabric_id,
            :preferred_colors,
            :design_brief,
            :ai_prompt,
            'submitted'
        )
    ");

    $designRequestStmt->execute([
        ':user_id' => $userId,
        ':product_id' => $productId,
        ':fabric_id' => $fabricId,
        ':preferred_colors' => $preferredColors,
        ':design_brief' => trim($designBrief),
        ':ai_prompt' => $aiPrompt
    ]);

    $designRequestId = (int)$pdo->lastInsertId();

    $orderStmt = $pdo->prepare("
        INSERT INTO orders (
            user_id,
            design_request_id,
            quantity,
            quoted_price,
            payment_status,
            production_status,
            target_deadline
        )
        VALUES (
            :user_id,
            :design_request_id,
            :quantity,
            NULL,
            'unpaid',
            'pending',
            :target_deadline
        )
    ");

    $orderStmt->execute([
        ':user_id' => $userId,
        ':design_request_id' => $designRequestId,
        ':quantity' => $quantity,
        ':target_deadline' => $targetDate
    ]);

    $orderId = (int)$pdo->lastInsertId();

    $pdo->commit();

    send_json(true, 'Order saved successfully.', [
        'order_id' => $orderId,
        'design_request_id' => $designRequestId,
        'order_code' => 'ORDER-' . str_pad((string)$orderId, 5, '0', STR_PAD_LEFT),
        'design_request_code' => 'REQ-' . str_pad((string)$designRequestId, 5, '0', STR_PAD_LEFT)
    ]);
} catch (Throwable $error) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }

    send_json(false, $error->getMessage(), [], 400);
}