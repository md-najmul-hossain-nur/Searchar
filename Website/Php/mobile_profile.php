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

$baseUrl = (isset($_SERVER['HTTPS']) ? 'https' : 'http') . '://' . $_SERVER['HTTP_HOST'];
$uploadsBase = $baseUrl . '/Searchar/Website/uploads/';

function buildPhotoUrl(string $base, string $folder, ?string $file): ?string {
    if (!$file) return null;
    return $base . $folder . '/' . basename($file);
}

// Role → table mapping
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

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $pdo->prepare("SELECT * FROM `$table` WHERE `$idCol` = :id LIMIT 1");
    $stmt->execute([':id' => $userId]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$row) {
        http_response_code(404);
        echo json_encode(['success' => false, 'error' => 'Profile not found']);
        exit;
    }

    unset($row['password_hash'], $row['nid_photo']);
    $row['profile_photo_url'] = buildPhotoUrl($uploadsBase, $role, $row['profile_photo'] ?? null);
    $row['cover_photo_url']   = buildPhotoUrl($uploadsBase, $role, $row['cover_photo'] ?? null);

    echo json_encode(['success' => true, 'data' => $row]);
    exit;
}

// POST: update profile fields
$body = json_decode(file_get_contents('php://input'), true) ?? [];
$allowed = ['full_name','bio','date_of_birth','gender','street','city','postal_code','country'];
$sets = []; $params = [':id' => $userId];

foreach ($allowed as $field) {
    if (array_key_exists($field, $body)) {
        $sets[] = "`$field` = :$field";
        $params[":$field"] = $body[$field];
    }
}

if (!$sets) {
    echo json_encode(['success' => false, 'error' => 'No updatable fields provided']);
    exit;
}

$pdo->prepare("UPDATE `$table` SET " . implode(', ', $sets) . " WHERE `$idCol` = :id")
    ->execute($params);

echo json_encode(['success' => true]);
