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
$userId     = $mobileUser['id'];
$role       = $mobileUser['role'];

$body = json_decode(file_get_contents('php://input'), true) ?? [];
$currentPassword = $body['current_password'] ?? '';
$newPassword     = $body['new_password']     ?? '';

if (!$currentPassword || !$newPassword) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'current_password and new_password required']);
    exit;
}

if (strlen($newPassword) < 6) {
    http_response_code(422);
    echo json_encode(['success' => false, 'error' => 'New password must be at least 6 characters']);
    exit;
}

$map = [
    'user'        => ['users',              'user_id'],
    'volunteer'   => ['volunteers',         'volunteer_id'],
    'policeman'   => ['policemen',          'police_id'],
    'contributor' => ['camera_contributors','camera_id'],
];

if (!isset($map[$role])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Unknown role']);
    exit;
}

[$table, $idCol] = $map[$role];

$stmt = $pdo->prepare("SELECT password_hash FROM `$table` WHERE `$idCol` = :id LIMIT 1");
$stmt->execute([':id' => $userId]);
$row = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$row || !password_verify($currentPassword, $row['password_hash'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Current password is incorrect']);
    exit;
}

$newHash = password_hash($newPassword, PASSWORD_DEFAULT);
$pdo->prepare("UPDATE `$table` SET password_hash = :hash WHERE `$idCol` = :id")
    ->execute([':hash' => $newHash, ':id' => $userId]);

echo json_encode(['success' => true]);
