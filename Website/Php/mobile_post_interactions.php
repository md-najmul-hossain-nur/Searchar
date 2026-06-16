<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/mobile_auth.php';

$me     = mobile_require_auth($pdo);
$myId   = (int)$me['id'];
$myRole = (string)$me['role'];

// Ensure interaction tables exist
$pdo->exec("CREATE TABLE IF NOT EXISTS post_likes (
    like_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    post_id INT UNSIGNED NOT NULL,
    actor_role VARCHAR(50) NOT NULL,
    actor_id INT UNSIGNED NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (like_id),
    UNIQUE KEY uq_post_actor (post_id, actor_role, actor_id),
    KEY idx_post_likes_post (post_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

$pdo->exec("CREATE TABLE IF NOT EXISTS post_comments (
    comment_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    post_id INT UNSIGNED NOT NULL,
    parent_comment_id BIGINT UNSIGNED DEFAULT NULL,
    actor_role VARCHAR(50) NOT NULL,
    actor_id INT UNSIGNED NOT NULL,
    is_anonymous TINYINT(1) NOT NULL DEFAULT 0,
    comment_text TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (comment_id),
    KEY idx_post_comments_post (post_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

// GET — fetch likes + comments for a post
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $postId = (int)($_GET['post_id'] ?? 0);
    if ($postId <= 0) { http_response_code(400); echo json_encode(['success'=>false,'error'=>'post_id required']); exit; }

    $likesCount = (int)$pdo->prepare('SELECT COUNT(*) FROM post_likes WHERE post_id=:id')->execute([':id'=>$postId]) ? 0 : 0;
    $ls = $pdo->prepare('SELECT COUNT(*) FROM post_likes WHERE post_id=:id'); $ls->execute([':id'=>$postId]); $likesCount=(int)$ls->fetchColumn();
    $lm = $pdo->prepare('SELECT COUNT(*) FROM post_likes WHERE post_id=:id AND actor_role=:r AND actor_id=:uid'); $lm->execute([':id'=>$postId,':r'=>$myRole,':uid'=>$myId]); $likedByMe=(bool)$lm->fetchColumn();

    $cs = $pdo->prepare('SELECT c.comment_id, c.post_id, c.parent_comment_id, c.actor_role, c.actor_id, c.is_anonymous, c.comment_text, c.created_at FROM post_comments c WHERE c.post_id=:id ORDER BY c.created_at ASC');
    $cs->execute([':id'=>$postId]);
    $rawComments = $cs->fetchAll(PDO::FETCH_ASSOC);

    $roleTableMap = ['user'=>['users','user_id'],'volunteer'=>['volunteers','volunteer_id'],'policeman'=>['policemen','police_id'],'contributor'=>['camera_contributors','camera_id']];
    $comments = [];
    foreach ($rawComments as $c) {
        $role = (string)$c['actor_role'];
        $actorId = (int)$c['actor_id'];
        $name = 'User';
        if (!$c['is_anonymous'] && isset($roleTableMap[$role])) {
            [$tbl,$idCol] = $roleTableMap[$role];
            $ns = $pdo->prepare("SELECT full_name FROM `$tbl` WHERE `$idCol`=:id LIMIT 1");
            $ns->execute([':id'=>$actorId]);
            $name = $ns->fetchColumn() ?: 'User';
        }
        $comments[] = [
            'comment_id'    => (int)$c['comment_id'],
            'actor_name'    => $c['is_anonymous'] ? 'Anonymous' : $name,
            'actor_role'    => $role,
            'is_anonymous'  => (bool)$c['is_anonymous'],
            'comment_text'  => $c['comment_text'],
            'created_at'    => $c['created_at'],
        ];
    }

    echo json_encode(['success'=>true,'likes_count'=>$likesCount,'liked_by_me'=>$likedByMe,'comments'=>$comments]);
    exit;
}

// POST — toggle_like or add_comment
$body   = json_decode(file_get_contents('php://input'), true) ?? [];
$action = trim((string)($body['action'] ?? ''));
$postId = (int)($body['post_id'] ?? 0);
if ($postId <= 0) { http_response_code(400); echo json_encode(['success'=>false,'error'=>'post_id required']); exit; }

if ($action === 'toggle_like') {
    $check = $pdo->prepare('SELECT like_id FROM post_likes WHERE post_id=:pid AND actor_role=:r AND actor_id=:uid LIMIT 1');
    $check->execute([':pid'=>$postId,':r'=>$myRole,':uid'=>$myId]);
    $existingId = (int)($check->fetchColumn() ?: 0);

    if ($existingId > 0) {
        $pdo->prepare('DELETE FROM post_likes WHERE like_id=:id')->execute([':id'=>$existingId]);
        $likedByMe = false;
    } else {
        $pdo->prepare('INSERT INTO post_likes (post_id,actor_role,actor_id) VALUES (:pid,:r,:uid)')->execute([':pid'=>$postId,':r'=>$myRole,':uid'=>$myId]);
        $likedByMe = true;
    }

    $lc = $pdo->prepare('SELECT COUNT(*) FROM post_likes WHERE post_id=:pid'); $lc->execute([':pid'=>$postId]);
    echo json_encode(['success'=>true,'liked_by_me'=>$likedByMe,'likes_count'=>(int)$lc->fetchColumn()]);
    exit;
}

if ($action === 'add_comment') {
    $text = trim((string)($body['comment_text'] ?? ''));
    if ($text === '') { http_response_code(400); echo json_encode(['success'=>false,'error'=>'Comment cannot be empty']); exit; }
    if (mb_strlen($text) > 1000) { http_response_code(400); echo json_encode(['success'=>false,'error'=>'Comment too long']); exit; }

    $ins = $pdo->prepare('INSERT INTO post_comments (post_id, actor_role, actor_id, is_anonymous, comment_text) VALUES (:pid,:r,:uid,0,:txt)');
    $ins->execute([':pid'=>$postId,':r'=>$myRole,':uid'=>$myId,':txt'=>$text]);
    $commentId = (int)$pdo->lastInsertId();

    $roleTableMap = ['user'=>['users','user_id'],'volunteer'=>['volunteers','volunteer_id'],'policeman'=>['policemen','police_id'],'contributor'=>['camera_contributors','camera_id']];
    $name = 'User';
    if (isset($roleTableMap[$myRole])) {
        [$tbl,$idCol] = $roleTableMap[$myRole];
        $ns = $pdo->prepare("SELECT full_name FROM `$tbl` WHERE `$idCol`=:id LIMIT 1");
        $ns->execute([':id'=>$myId]); $name = $ns->fetchColumn() ?: 'User';
    }

    $cc = $pdo->prepare('SELECT COUNT(*) FROM post_comments WHERE post_id=:pid'); $cc->execute([':pid'=>$postId]);
    echo json_encode(['success'=>true,'comment'=>['comment_id'=>$commentId,'actor_name'=>$name,'actor_role'=>$myRole,'is_anonymous'=>false,'comment_text'=>$text,'created_at'=>date('Y-m-d H:i:s')],'comments_count'=>(int)$cc->fetchColumn()]);
    exit;
}

http_response_code(400);
echo json_encode(['success'=>false,'error'=>'Unknown action']);
