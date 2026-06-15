<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/mobile_auth.php';

$mobileUser = mobile_require_auth($pdo);
$userId     = $mobileUser['id'];
$role       = $mobileUser['role'];

$action = $_GET['action'] ?? 'list';

if ($action === 'unread_count') {
    $stmt = $pdo->prepare(
        "SELECT COUNT(*) FROM user_notifications
         WHERE recipient_entity = :role AND recipient_id = :uid AND is_read = 0"
    );
    $stmt->execute([':role' => $role, ':uid' => $userId]);
    echo json_encode(['success' => true, 'count' => (int)$stmt->fetchColumn()]);
    exit;
}

if ($action === 'mark_all_read' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $pdo->prepare(
        "UPDATE user_notifications SET is_read=1
         WHERE recipient_entity=:role AND recipient_id=:uid AND is_read=0"
    )->execute([':role' => $role, ':uid' => $userId]);
    echo json_encode(['success' => true]);
    exit;
}

if ($action === 'mark_read' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $body = json_decode(file_get_contents('php://input'), true) ?? [];
    $nid  = (int)($body['notification_id'] ?? 0);
    if ($nid > 0) {
        $pdo->prepare("UPDATE user_notifications SET is_read=1 WHERE notification_id=:id AND recipient_id=:uid")
            ->execute([':id' => $nid, ':uid' => $userId]);
    }
    echo json_encode(['success' => true]);
    exit;
}

// Default: list notifications
$page   = max(1, (int)($_GET['page'] ?? 1));
$limit  = min(30, max(1, (int)($_GET['limit'] ?? 20)));
$offset = ($page - 1) * $limit;

$stmt = $pdo->prepare(
    "SELECT notification_id, title, message, level, is_read, meta_json, created_at
     FROM user_notifications
     WHERE recipient_entity = :role AND recipient_id = :uid
     ORDER BY notification_id DESC
     LIMIT :lim OFFSET :off"
);
$stmt->bindValue(':role', $role);
$stmt->bindValue(':uid', $userId, PDO::PARAM_INT);
$stmt->bindValue(':lim', $limit, PDO::PARAM_INT);
$stmt->bindValue(':off', $offset, PDO::PARAM_INT);
$stmt->execute();
$rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

foreach ($rows as &$r) {
    $r['meta'] = $r['meta_json'] ? json_decode($r['meta_json'], true) : null;
    unset($r['meta_json']);
    $r['is_read'] = (bool)$r['is_read'];
}
unset($r);

echo json_encode(['success' => true, 'data' => $rows]);
