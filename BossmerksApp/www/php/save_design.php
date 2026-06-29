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

function get_columns(PDO $pdo, string $table): array
{
    $stmt = $pdo->query("SHOW COLUMNS FROM `$table`");
    return array_column($stmt->fetchAll(PDO::FETCH_ASSOC), 'Field');
}

function get_first_user_id(PDO $pdo): int
{
    $columns = get_columns($pdo, 'users');

    if (in_array('id', $columns, true)) {
        $stmt = $pdo->query("SELECT id FROM users ORDER BY id ASC LIMIT 1");
        $user = $stmt->fetch();

        if ($user && isset($user['id'])) {
            return (int) $user['id'];
        }
    }

    if (in_array('user_id', $columns, true)) {
        $stmt = $pdo->query("SELECT user_id FROM users ORDER BY user_id ASC LIMIT 1");
        $user = $stmt->fetch();

        if ($user && isset($user['user_id'])) {
            return (int) $user['user_id'];
        }
    }

    throw new Exception('No user found. Please register or add at least one user first.');
}

function find_id_by_name(PDO $pdo, string $table, string $searchText): ?int
{
    $columns = get_columns($pdo, $table);

    if (!in_array('id', $columns, true)) {
        return null;
    }

    $possibleNameColumns = [
        'name',
        'title',
        'product_name',
        'product_type',
        'fabric_name',
        'fabric',
        'type'
    ];

    foreach ($possibleNameColumns as $column) {
        if (in_array($column, $columns, true)) {
            $stmt = $pdo->prepare("SELECT id FROM `$table` WHERE `$column` LIKE ? LIMIT 1");
            $stmt->execute(['%' . $searchText . '%']);
            $row = $stmt->fetch();

            if ($row && isset($row['id'])) {
                return (int) $row['id'];
            }
        }
    }

    return null;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    send_json(false, 'Invalid request method.', [], 405);
}

try {
    $rawInput = file_get_contents('php://input');
    $payload = json_decode($rawInput, true);

    if (!is_array($payload)) {
        send_json(false, 'Invalid JSON data.', [], 400);
    }

    $jerseySection = clean($payload['jerseySection'] ?? '');
    $jerseyType = clean($payload['jerseyType'] ?? '');
    $fabricType = clean($payload['fabricType'] ?? '');
    $jerseyStyle = clean($payload['jerseyStyle'] ?? '');
    $neckline = clean($payload['neckline'] ?? '');
    $backCut = clean($payload['backCut'] ?? '');
    $linings = clean($payload['linings'] ?? '');
    $sidePanel = clean($payload['sidePanel'] ?? '');
    $pattern = clean($payload['pattern'] ?? '');

    $primaryColor = clean($payload['primaryColor'] ?? '');
    $secondaryColor = clean($payload['secondaryColor'] ?? '');
    $accentColor = clean($payload['accentColor'] ?? '');

    $teamName = clean($payload['teamName'] ?? '');
    $surname = clean($payload['surname'] ?? '');
    $number = clean($payload['number'] ?? '');
    $quantity = clean($payload['quantity'] ?? '');
    $designBriefInput = clean($payload['designBrief'] ?? '');

    if ($jerseySection === '') {
        send_json(false, 'Jersey section is required.', [], 400);
    }

    if ($jerseyType === '') {
        send_json(false, 'Jersey type is required.', [], 400);
    }

    if ($fabricType === '') {
        send_json(false, 'Fabric type is required.', [], 400);
    }

    $userId = get_first_user_id($pdo);
    $productId = find_id_by_name($pdo, 'products', $jerseyType);
    $fabricId = find_id_by_name($pdo, 'fabrics', $fabricType);

    $preferredColors = trim($primaryColor . ', ' . $secondaryColor . ', ' . $accentColor);

    $designBrief = "
DESIGN STUDIO SUBMISSION

JERSEY DETAILS
Jersey Section: {$jerseySection}
Jersey Type: {$jerseyType}
Fabric Type: {$fabricType}
Jersey Style: {$jerseyStyle}
Neckline: {$neckline}
Back Cut: {$backCut}
Linings: {$linings}
Side Panel Style: {$sidePanel}
Pattern Selection: {$pattern}

COLOR DETAILS
Primary Color: {$primaryColor}
Secondary Color: {$secondaryColor}
Accent Color: {$accentColor}

PERSONALIZATION
Team / Brand Name: " . ($teamName !== '' ? $teamName : 'N/A') . "
Surname: " . ($surname !== '' ? $surname : 'N/A') . "
Number: " . ($number !== '' ? $number : 'N/A') . "
Quantity: " . ($quantity !== '' ? $quantity : 'N/A') . "

CLIENT DESIGN BRIEF
" . ($designBriefInput !== '' ? $designBriefInput : 'N/A');

    $aiPrompt = "Create a realistic Bossmerksph Apparel sublimation mockup. Product: {$jerseySection}, {$jerseyType}. Fabric: {$fabricType}. Style: {$jerseyStyle}. Neckline: {$neckline}. Back cut: {$backCut}. Linings: {$linings}. Side panel: {$sidePanel}. Pattern: {$pattern}. Colors: {$preferredColors}. Team name: {$teamName}. Surname: {$surname}. Number: {$number}. Additional brief: {$designBriefInput}";

    $stmt = $pdo->prepare("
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

    $stmt->execute([
        ':user_id' => $userId,
        ':product_id' => $productId,
        ':fabric_id' => $fabricId,
        ':preferred_colors' => mb_substr($preferredColors, 0, 120),
        ':design_brief' => trim($designBrief),
        ':ai_prompt' => $aiPrompt
    ]);

    $designRequestId = (int) $pdo->lastInsertId();

    send_json(true, 'Design submitted successfully.', [
        'design_request_id' => $designRequestId,
        'design_request_code' => 'REQ-' . str_pad((string) $designRequestId, 5, '0', STR_PAD_LEFT)
    ]);
} catch (Throwable $error) {
    send_json(false, $error->getMessage(), [], 400);
}