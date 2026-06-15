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
if ($mobileUser['role'] !== 'policeman') {
    http_response_code(403);
    echo json_encode(['success' => false, 'error' => 'Police role required']);
    exit;
}

$policeId = $mobileUser['id'];
$action   = $_GET['action'] ?? ($_POST['action'] ?? 'cases');

if ($action === 'cases') {
    $page   = max(1, (int)($_GET['page'] ?? 1));
    $limit  = min(20, max(1, (int)($_GET['limit'] ?? 10)));
    $offset = ($page - 1) * $limit;
    $status = $_GET['status'] ?? '';

    $where  = '1=1';
    $params = [];
    if ($status) { $where .= ' AND status = :status'; $params[':status'] = $status; }

    $stmt = $pdo->prepare(
        "SELECT crime_id, case_ref, report_type, severity, status, landmark,
                description, submitted_at
         FROM crime_reports WHERE $where
         ORDER BY crime_id DESC
         LIMIT :lim OFFSET :off"
    );
    $stmt->bindValue(':lim', $limit, PDO::PARAM_INT);
    $stmt->bindValue(':off', $offset, PDO::PARAM_INT);
    foreach ($params as $k => $v) $stmt->bindValue($k, $v);
    $stmt->execute();
    echo json_encode(['success' => true, 'data' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
    exit;
}

if ($action === 'request_broadcast' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $body    = json_decode(file_get_contents('php://input'), true) ?? [];
    $message = trim($body['message'] ?? '');
    $area    = trim($body['area'] ?? '');
    if (!$message) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'message required']);
        exit;
    }
    $meta = json_encode(['police_id' => $policeId, 'area' => $area]);
    $pdo->prepare(
        "INSERT INTO user_notifications (recipient_entity, recipient_id, title, message, meta_json, level)
         VALUES ('admin', 0, 'Broadcast Request', :msg, :meta, 'urgent')"
    )->execute([':msg' => $message, ':meta' => $meta]);
    echo json_encode(['success' => true]);
    exit;
}

if ($action === 'resolve_case' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $body    = json_decode(file_get_contents('php://input'), true) ?? [];
    $caseRef = trim($body['case_ref'] ?? '');
    $note    = trim($body['note'] ?? '');
    if (!$caseRef) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'case_ref required']);
        exit;
    }
    $pdo->prepare("UPDATE crime_reports SET status='closed', closed_at=NOW() WHERE case_ref=:ref")
        ->execute([':ref' => $caseRef]);
    echo json_encode(['success' => true]);
    exit;
}

echo json_encode(['success' => false, 'error' => 'Unknown action']);
