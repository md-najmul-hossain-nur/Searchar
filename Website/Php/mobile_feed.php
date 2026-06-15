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

$page    = max(1, (int)($_GET['page'] ?? 1));
$limit   = min(20, max(1, (int)($_GET['limit'] ?? 10)));
$offset  = ($page - 1) * $limit;
$category = $_GET['category'] ?? '';

$baseUrl     = (isset($_SERVER['HTTPS']) ? 'https' : 'http') . '://' . $_SERVER['HTTP_HOST'];
$uploadsBase = $baseUrl . '/Searchar/Website/uploads/posts/';

$where  = "p.status = 'approved'";
$params = [];
if ($category) {
    $where  .= ' AND p.category = :cat';
    $params[':cat'] = $category;
}

$stmt = $pdo->prepare("
    SELECT p.id, p.case_id, p.author_role, p.author_name, p.category,
           p.text, p.media_path, p.media_type, p.share_anonymous, p.created_at,
           (SELECT COUNT(*) FROM post_likes pl WHERE pl.post_id = p.id) AS likes_count,
           (SELECT COUNT(*) FROM post_comments pc WHERE pc.post_id = p.id) AS comments_count
    FROM posts p
    WHERE $where
    ORDER BY p.id DESC
    LIMIT :lim OFFSET :off
");
$stmt->bindValue(':lim', $limit, PDO::PARAM_INT);
$stmt->bindValue(':off', $offset, PDO::PARAM_INT);
foreach ($params as $k => $v) $stmt->bindValue($k, $v);
$stmt->execute();
$rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

foreach ($rows as &$r) {
    $r['media_url'] = $r['media_path'] ? $uploadsBase . basename($r['media_path']) : null;
    if ($r['share_anonymous']) { $r['author_name'] = 'Anonymous'; }
}
unset($r);

$countStmt = $pdo->prepare("SELECT COUNT(*) FROM posts p WHERE $where");
foreach ($params as $k => $v) $countStmt->bindValue($k, $v);
$countStmt->execute();
$total = (int)$countStmt->fetchColumn();

echo json_encode([
    'success'     => true,
    'data'        => $rows,
    'pagination'  => ['page' => $page, 'limit' => $limit, 'total' => $total, 'pages' => (int)ceil($total / $limit)],
]);
