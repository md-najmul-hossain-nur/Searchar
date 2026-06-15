<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Methods: POST, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

require_once __DIR__ . '/db.php';

$body = json_decode(file_get_contents('php://input'), true) ?? [];
$identifier = trim($body['identifier'] ?? ''); // email or phone
$password   = $body['password'] ?? '';
$fcmToken   = trim($body['fcm_token'] ?? '');

if (!$identifier || !$password) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'identifier and password are required']);
    exit;
}

// Normalise mobile numbers (01xxx → +880xxxxxxxxxx)
function normaliseMobile(string $m): string {
    $m = preg_replace('/\D/', '', $m);
    if (strlen($m) === 11 && str_starts_with($m, '0')) return '+880' . substr($m, 1);
    if (strlen($m) === 10) return '+8801' . substr($m, 0); // just in case
    if (strlen($m) === 13 && str_starts_with($m, '880')) return '+' . $m;
    return $m;
}

// Role tables: [table, id_col, email_col, mobile_col]
$roleTables = [
    'user'        => ['users',              'user_id',       'email', 'mobile'],
    'volunteer'   => ['volunteers',         'volunteer_id',  'email', 'mobile'],
    'policeman'   => ['policemen',          'police_id',     'email', 'mobile'],
    'contributor' => ['camera_contributors','camera_id',     'email', 'mobile'],
];

$foundUser = null;
$foundRole = null;

$normIdent = normaliseMobile($identifier);

foreach ($roleTables as $role => [$table, $idCol, $emailCol, $mobileCol]) {
    $stmt = $pdo->prepare(
        "SELECT {$idCol} AS uid, full_name, email, mobile, password_hash, profile_photo
         FROM `{$table}`
         WHERE {$emailCol} = :email OR {$mobileCol} = :mob
         LIMIT 1"
    );
    $stmt->execute([':email' => $identifier, ':mob' => $normIdent]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    if ($row && password_verify($password, $row['password_hash'])) {
        $foundUser = $row;
        $foundRole = $role;
        break;
    }
}

if (!$foundUser) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Invalid credentials']);
    exit;
}

// Ensure mobile_tokens table exists
$pdo->exec("CREATE TABLE IF NOT EXISTS mobile_tokens (
    id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id     INT UNSIGNED NOT NULL,
    role        VARCHAR(30)  NOT NULL,
    token       VARCHAR(128) NOT NULL,
    fcm_token   VARCHAR(255) DEFAULT NULL,
    created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at  DATETIME     NOT NULL,
    is_revoked  TINYINT(1)   NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    UNIQUE KEY uq_mobile_token (token),
    KEY idx_mobile_user (user_id, role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

// Generate token
$token = bin2hex(random_bytes(40));
$userId = (int)$foundUser['uid'];

// Revoke old tokens for this user+role (keep only last 3 devices)
$pdo->prepare('UPDATE mobile_tokens SET is_revoked=1 WHERE user_id=:uid AND role=:role AND id NOT IN (
    SELECT id FROM (SELECT id FROM mobile_tokens WHERE user_id=:uid2 AND role=:role2 ORDER BY created_at DESC LIMIT 2) t
)')
->execute([':uid'=>$userId,':role'=>$foundRole,':uid2'=>$userId,':role2'=>$foundRole]);

$ins = $pdo->prepare(
    'INSERT INTO mobile_tokens (user_id, role, token, fcm_token, expires_at)
     VALUES (:uid, :role, :token, :fcm, DATE_ADD(NOW(), INTERVAL 30 DAY))'
);
$ins->execute([':uid'=>$userId,':role'=>$foundRole,':token'=>$token,':fcm'=>$fcmToken ?: null]);

// Build profile photo URL
$baseUrl = (isset($_SERVER['HTTPS']) ? 'https' : 'http') . '://' . $_SERVER['HTTP_HOST'];
$photoPath = $foundUser['profile_photo'] ?? '';
$photoUrl  = $photoPath ? $baseUrl . '/Searchar/Website/uploads/' . $foundRole . '/' . basename($photoPath) : null;

echo json_encode([
    'success' => true,
    'token'   => $token,
    'user'    => [
        'id'            => $userId,
        'role'          => $foundRole,
        'full_name'     => $foundUser['full_name'],
        'email'         => $foundUser['email'],
        'mobile'        => $foundUser['mobile'],
        'profile_photo' => $photoUrl,
    ],
]);
