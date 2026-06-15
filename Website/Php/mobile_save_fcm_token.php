<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Methods: POST, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/mobile_auth.php';

$mobileUser = mobile_require_auth($pdo);

$body     = json_decode(file_get_contents('php://input'), true) ?? [];
$fcmToken = trim($body['fcm_token'] ?? '');

if (!$fcmToken) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'fcm_token required']);
    exit;
}

$pdo->prepare('UPDATE mobile_tokens SET fcm_token=:fcm WHERE id=:id')
    ->execute([':fcm' => $fcmToken, ':id' => $mobileUser['token_row_id']]);

echo json_encode(['success' => true]);
