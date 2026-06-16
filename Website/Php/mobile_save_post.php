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

// Ensure author_id column exists
try {
    $has = $pdo->query("SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='posts' AND COLUMN_NAME='author_id' LIMIT 1")->fetchColumn();
    if (!$has) {
        $pdo->exec("ALTER TABLE posts ADD COLUMN author_id INT UNSIGNED DEFAULT NULL AFTER author_role, ADD INDEX idx_posts_author (author_role, author_id)");
    }
} catch (Throwable $e) {}

// Map role to author_name source table
$roleTableMap = [
    'user'        => ['users',              'user_id'],
    'volunteer'   => ['volunteers',         'volunteer_id'],
    'policeman'   => ['policemen',          'police_id'],
    'contributor' => ['camera_contributors','camera_id'],
];

$text      = trim($_POST['text'] ?? '');
$category  = trim($_POST['category'] ?? 'general');
$anonymous = ($_POST['share_anonymous'] ?? '0') === '1';

$allowed = ['alert','missing_person','criminal_found','disaster','mission','general'];
if (!in_array($category, $allowed)) $category = 'general';

if ($text === '') {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Post text is required']);
    exit;
}

if (mb_strlen($text) > 5000) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Text too long (max 5000 chars)']);
    exit;
}

// Get author name
$authorName = 'Anonymous';
if (!$anonymous && isset($roleTableMap[$role])) {
    [$table, $idCol] = $roleTableMap[$role];
    $s = $pdo->prepare("SELECT full_name FROM `$table` WHERE `$idCol`=:id LIMIT 1");
    $s->execute([':id' => $userId]);
    $authorName = $s->fetchColumn() ?: 'User';
}

// Handle optional media upload
$mediaPath = null;
$mediaType = null;
if (!empty($_FILES['media']['tmp_name'])) {
    $ext   = strtolower(pathinfo($_FILES['media']['name'], PATHINFO_EXTENSION));
    $isImg = in_array($ext, ['jpg','jpeg','png','webp','gif']);
    $isVid = in_array($ext, ['mp4','mov','avi','webm']);
    if (!$isImg && !$isVid) {
        http_response_code(422);
        echo json_encode(['success' => false, 'error' => 'Unsupported media type']);
        exit;
    }
    $uploadDir = __DIR__ . '/../uploads/posts/';
    if (!is_dir($uploadDir)) mkdir($uploadDir, 0777, true);
    $filename = 'post_' . $userId . '_' . time() . '.' . $ext;
    if (!move_uploaded_file($_FILES['media']['tmp_name'], $uploadDir . $filename)) {
        http_response_code(500);
        echo json_encode(['success' => false, 'error' => 'Media upload failed']);
        exit;
    }
    $mediaPath = $filename;
    $mediaType = $isImg ? 'image' : 'video';
}

$stmt = $pdo->prepare(
    "INSERT INTO posts (author_role, author_id, author_name, category, text, media_path, media_type, share_anonymous, status, created_at)
     VALUES (:role, :uid, :name, :cat, :text, :media, :mtype, :anon, 'pending', NOW())"
);
$stmt->execute([
    ':role'  => $role,
    ':uid'   => $userId,
    ':name'  => $anonymous ? 'Anonymous' : $authorName,
    ':cat'   => $category,
    ':text'  => $text,
    ':media' => $mediaPath,
    ':mtype' => $mediaType,
    ':anon'  => $anonymous ? 1 : 0,
]);

echo json_encode(['success' => true, 'post_id' => (int)$pdo->lastInsertId(), 'status' => 'pending']);
