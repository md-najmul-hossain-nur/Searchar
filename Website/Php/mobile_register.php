<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Methods: POST, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

require_once __DIR__ . '/db.php';

$body      = json_decode(file_get_contents('php://input'), true) ?? [];
$fullName  = trim($body['full_name'] ?? '');
$email     = trim($body['email'] ?? '');
$mobile    = trim($body['mobile'] ?? '');
$password  = $body['password'] ?? '';
$fcmToken  = trim($body['fcm_token'] ?? '');

if (!$fullName || !$password || (!$email && !$mobile)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'full_name, password, and email or mobile are required']);
    exit;
}

if (strlen($password) < 6) {
    http_response_code(422);
    echo json_encode(['success' => false, 'error' => 'Password must be at least 6 characters']);
    exit;
}

if ($email && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(422);
    echo json_encode(['success' => false, 'error' => 'Invalid email address']);
    exit;
}

// Check duplicate across all user tables
$checks = [
    ['users','email','mobile'],
    ['volunteers','email','mobile'],
    ['policemen','email','mobile'],
    ['camera_contributors','email','mobile'],
];
foreach ($checks as [$t, $ec, $mc]) {
    if ($email) {
        $s = $pdo->prepare("SELECT 1 FROM `$t` WHERE `$ec` = :v LIMIT 1");
        $s->execute([':v' => $email]);
        if ($s->fetchColumn()) {
            http_response_code(409);
            echo json_encode(['success' => false, 'error' => 'Email already registered']);
            exit;
        }
    }
    if ($mobile) {
        $s = $pdo->prepare("SELECT 1 FROM `$t` WHERE `$mc` = :v LIMIT 1");
        $s->execute([':v' => $mobile]);
        if ($s->fetchColumn()) {
            http_response_code(409);
            echo json_encode(['success' => false, 'error' => 'Mobile already registered']);
            exit;
        }
    }
}

$hash = password_hash($password, PASSWORD_BCRYPT);
$ins  = $pdo->prepare(
    'INSERT INTO users (full_name, email, mobile, password_hash, created_at)
     VALUES (:name, :email, :mobile, :hash, NOW())'
);
$ins->execute([
    ':name'   => $fullName,
    ':email'  => $email  ?: null,
    ':mobile' => $mobile ?: null,
    ':hash'   => $hash,
]);
$userId = (int)$pdo->lastInsertId();

// Auto-login: issue token
$pdo->exec("CREATE TABLE IF NOT EXISTS mobile_tokens (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id INT UNSIGNED NOT NULL,
    role VARCHAR(30) NOT NULL,
    token VARCHAR(128) NOT NULL,
    fcm_token VARCHAR(255) DEFAULT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME NOT NULL,
    is_revoked TINYINT(1) NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    UNIQUE KEY uq_mobile_token (token),
    KEY idx_mobile_user (user_id, role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

$token = bin2hex(random_bytes(40));
$pdo->prepare(
    'INSERT INTO mobile_tokens (user_id, role, token, fcm_token, expires_at)
     VALUES (:uid, :role, :token, :fcm, DATE_ADD(NOW(), INTERVAL 30 DAY))'
)->execute([':uid'=>$userId,':role'=>'user',':token'=>$token,':fcm'=>$fcmToken ?: null]);

echo json_encode([
    'success' => true,
    'token'   => $token,
    'user'    => [
        'id'            => $userId,
        'role'          => 'user',
        'full_name'     => $fullName,
        'email'         => $email,
        'mobile'        => $mobile,
        'profile_photo' => null,
    ],
]);
