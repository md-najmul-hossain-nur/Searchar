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
if ($mobileUser['role'] !== 'user') {
    http_response_code(403);
    echo json_encode(['success' => false, 'error' => 'Only users can apply as volunteer']);
    exit;
}
$userId = $mobileUser['id'];

// GET: check application status
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // Check existing application
    $stmt = $pdo->prepare(
        "SELECT va.status, va.review_note, va.created_at, va.reviewed_at
         FROM volunteer_applications va WHERE va.user_id=:uid ORDER BY va.application_id DESC LIMIT 1"
    );
    $stmt->execute([':uid' => $userId]);
    $app = $stmt->fetch(PDO::FETCH_ASSOC);

    // Check if already approved as volunteer via combo role
    $combo = $pdo->prepare(
        "SELECT volunteer_id FROM user_combo_roles WHERE user_id=:uid AND status='active' LIMIT 1"
    );
    $combo->execute([':uid' => $userId]);
    $hasCombo = (bool)$combo->fetchColumn();

    echo json_encode([
        'success'   => true,
        'status'    => $hasCombo ? 'approved' : ($app ? $app['status'] : 'not_applied'),
        'application'=> $app ?: null,
        'has_combo' => $hasCombo,
    ]);
    exit;
}

// POST: submit application
$body = json_decode(file_get_contents('php://input'), true) ?? [];
$note = trim($body['note'] ?? '');

// Check existing pending application
$exist = $pdo->prepare(
    "SELECT status FROM volunteer_applications WHERE user_id=:uid ORDER BY application_id DESC LIMIT 1"
);
$exist->execute([':uid' => $userId]);
$existing = $exist->fetchColumn();
if ($existing && in_array($existing, ['pending','approved'])) {
    echo json_encode(['success' => false, 'error' => "Application already $existing"]);
    exit;
}

// Get user profile info
$userRow = $pdo->prepare("SELECT full_name, email, mobile, city, country FROM users WHERE user_id=:id LIMIT 1");
$userRow->execute([':id' => $userId]);
$u = $userRow->fetch(PDO::FETCH_ASSOC);
if (!$u) {
    http_response_code(404);
    echo json_encode(['success' => false, 'error' => 'User not found']);
    exit;
}

$pdo->exec("CREATE TABLE IF NOT EXISTS volunteer_applications (
    application_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id INT UNSIGNED NOT NULL,
    full_name VARCHAR(150),
    email VARCHAR(255),
    mobile VARCHAR(30),
    city VARCHAR(120),
    country VARCHAR(120),
    note TEXT,
    status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
    volunteer_id INT UNSIGNED DEFAULT NULL,
    review_note TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    reviewed_at DATETIME DEFAULT NULL,
    PRIMARY KEY (application_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

$pdo->prepare(
    "INSERT INTO volunteer_applications (user_id, full_name, email, mobile, city, country, note, status)
     VALUES (:uid,:name,:email,:mob,:city,:country,:note,'pending')"
)->execute([
    ':uid'     => $userId,
    ':name'    => $u['full_name'],
    ':email'   => $u['email'],
    ':mob'     => $u['mobile'],
    ':city'    => $u['city'],
    ':country' => $u['country'],
    ':note'    => $note,
]);

echo json_encode(['success' => true, 'message' => 'Volunteer application submitted. Awaiting admin review.']);
