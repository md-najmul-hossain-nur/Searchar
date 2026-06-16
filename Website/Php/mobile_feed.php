<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Methods: GET, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/mobile_auth.php';

$mobileUser = mobile_require_auth($pdo);
$myId   = (int)$mobileUser['id'];
$myRole = (string)$mobileUser['role'];

// Ensure author_id column exists (one-time migration)
try {
    $hasAuthorId = $pdo->query("SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='posts' AND COLUMN_NAME='author_id' LIMIT 1")->fetchColumn();
    if (!$hasAuthorId) {
        $pdo->exec("ALTER TABLE posts ADD COLUMN author_id INT UNSIGNED DEFAULT NULL AFTER author_role, ADD INDEX idx_posts_author (author_role, author_id)");
    }
} catch (Throwable $e) {}

$page     = max(1, (int)($_GET['page'] ?? 1));
$limit    = min(20, max(1, (int)($_GET['limit'] ?? 10)));
$offset   = ($page - 1) * $limit;
$category = $_GET['category'] ?? '';
$myPosts  = ($_GET['my_posts'] ?? '') === '1';

$baseUrl     = (isset($_SERVER['HTTPS']) ? 'https' : 'http') . '://' . $_SERVER['HTTP_HOST'];
$uploadsBase = $baseUrl . '/Searchar/Website/uploads/posts/';

$where  = "p.status = 'approved'";
$params = [];

if ($myPosts) {
    // All own posts regardless of status — match by author_id OR by name+role (old posts without author_id)
    // First resolve the user's full name for the name-fallback
    $roleTableMap = ['user'=>['users','user_id'],'volunteer'=>['volunteers','volunteer_id'],'policeman'=>['policemen','police_id'],'contributor'=>['camera_contributors','camera_id']];
    $myName = '';
    if (isset($roleTableMap[$myRole])) {
        [$tbl,$idCol] = $roleTableMap[$myRole];
        $ns = $pdo->prepare("SELECT full_name FROM `$tbl` WHERE `$idCol`=:id LIMIT 1");
        $ns->execute([':id' => $myId]);
        $myName = (string)($ns->fetchColumn() ?: '');
    }
    $where = "p.author_role = :my_role AND (p.author_id = :my_id OR ((p.author_id IS NULL OR p.author_id = 0) AND p.author_name = :my_name AND p.share_anonymous = 0))";
    $params[':my_role'] = $myRole;
    $params[':my_id']   = $myId;
    $params[':my_name'] = $myName;
} elseif ($category) {
    $where .= ' AND p.category = :cat';
    $params[':cat'] = $category;
}

$stmt = $pdo->prepare("
    SELECT p.id, p.case_id, p.author_role, p.author_id, p.author_name, p.category,
           p.text, p.media_path, p.media_type, p.share_anonymous, p.status, p.created_at,
           (SELECT COUNT(*) FROM post_likes pl WHERE pl.post_id = p.id) AS likes_count,
           (SELECT COUNT(*) FROM post_comments pc WHERE pc.post_id = p.id) AS comments_count,
           (SELECT COUNT(*) FROM post_likes pl2 WHERE pl2.post_id = p.id AND pl2.actor_role = :my_role2 AND pl2.actor_id = :my_id2) AS liked_by_me
    FROM posts p
    WHERE $where
    ORDER BY p.id DESC
    LIMIT :lim OFFSET :off
");
$stmt->bindValue(':my_role2', $myRole);
$stmt->bindValue(':my_id2', $myId, PDO::PARAM_INT);
$stmt->bindValue(':lim', $limit, PDO::PARAM_INT);
$stmt->bindValue(':off', $offset, PDO::PARAM_INT);
foreach ($params as $k => $v) $stmt->bindValue($k, $v);
$stmt->execute();
$rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

foreach ($rows as &$r) {
    $r['media_url']   = $r['media_path'] ? $uploadsBase . basename($r['media_path']) : null;
    $r['liked_by_me'] = (bool)$r['liked_by_me'];
    $r['author_id']   = (int)($r['author_id'] ?? 0);
    if ($r['share_anonymous']) { $r['author_name'] = 'Anonymous'; }
    unset($r['media_path']);
}
unset($r);

$countStmt = $pdo->prepare("SELECT COUNT(*) FROM posts p WHERE $where");
foreach ($params as $k => $v) $countStmt->bindValue($k, $v);
$countStmt->execute();
$total = (int)$countStmt->fetchColumn();

echo json_encode([
    'success'    => true,
    'data'       => $rows,
    'pagination' => ['page' => $page, 'limit' => $limit, 'total' => $total, 'pages' => (int)ceil($total / $limit)],
]);
