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
if ($mobileUser['role'] !== 'contributor') {
    http_response_code(403);
    echo json_encode(['success' => false, 'error' => 'Camera contributor role required']);
    exit;
}
$cameraId = $mobileUser['id'];

// Earnings summary
$earStmt = $pdo->prepare(
    "SELECT SUM(accumulated_seconds) AS total_seconds, COUNT(*) AS total_feeds
     FROM camera_cctv_feeds WHERE camera_id=:cid AND is_deleted=0"
);
$earStmt->execute([':cid' => $cameraId]);
$ear = $earStmt->fetch(PDO::FETCH_ASSOC);
$totalHours = round((float)($ear['total_seconds'] ?? 0) / 3600, 2);

// Per-feed rate (1 cam=20, 2=15, 3=10, 4+=5)
$feedCount = (int)($ear['total_feeds'] ?? 0);
$rate = match(true) {
    $feedCount >= 4 => 5,
    $feedCount === 3 => 10,
    $feedCount === 2 => 15,
    default         => 20,
};
$totalEarned = round($totalHours * $rate, 2);

// Withdrawn total
$wdStmt = $pdo->prepare(
    "SELECT COALESCE(SUM(amount),0) AS withdrawn
     FROM withdrawal_requests WHERE camera_id=:cid AND status IN ('approved','paid')"
);
$wdStmt->execute([':cid' => $cameraId]);
$withdrawn = (float)$wdStmt->fetchColumn();

$available = max(0, $totalEarned - $withdrawn);

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // History
    $hist = $pdo->prepare(
        "SELECT id, method, amount, status, created_at
         FROM withdrawal_requests WHERE camera_id=:cid ORDER BY id DESC LIMIT 20"
    );
    $hist->execute([':cid' => $cameraId]);
    echo json_encode([
        'success' => true,
        'data' => [
            'total_feeds'    => $feedCount,
            'total_earned'   => $totalEarned,
            'withdrawn'      => $withdrawn,
            'available'      => $available,
            'rate_per_hour'  => $rate,
            'total_hours'    => $totalHours,
            'history'        => $hist->fetchAll(PDO::FETCH_ASSOC),
        ],
    ]);
    exit;
}

// POST: submit withdrawal
$body   = json_decode(file_get_contents('php://input'), true) ?? [];
$method = trim($body['method'] ?? '');
$account= trim($body['account'] ?? '');
$amount = (float)($body['amount'] ?? 0);

if (!in_array($method, ['bKash','Nagad'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Method must be bKash or Nagad']);
    exit;
}
if (!$account) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Account number required']);
    exit;
}
if ($amount < 200) {
    http_response_code(422);
    echo json_encode(['success' => false, 'error' => 'Minimum withdrawal is BDT 200']);
    exit;
}
if ($amount > $available) {
    http_response_code(422);
    echo json_encode(['success' => false, 'error' => "Available balance is only BDT $available"]);
    exit;
}

$pdo->prepare(
    "INSERT INTO withdrawal_requests (camera_id, method, account_number, amount, status, created_at)
     VALUES (:cid, :method, :acc, :amt, 'pending', NOW())"
)->execute([':cid'=>$cameraId,':method'=>$method,':acc'=>$account,':amt'=>$amount]);

echo json_encode(['success' => true, 'message' => 'Withdrawal request submitted']);
