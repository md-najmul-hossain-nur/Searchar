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
if ($mobileUser['role'] !== 'contributor') {
    http_response_code(403);
    echo json_encode(['success' => false, 'error' => 'Camera contributor role required']);
    exit;
}

$cameraId = $mobileUser['id'];
$action   = $_GET['action'] ?? ($_POST['action'] ?? 'feeds');

$baseUrl     = (isset($_SERVER['HTTPS']) ? 'https' : 'http') . '://' . $_SERVER['HTTP_HOST'];
$uploadsBase = $baseUrl . '/Searchar/Website/uploads/cctv/';

if ($action === 'feeds') {
    $stmt = $pdo->prepare(
        "SELECT feed_id, feed_label, camera_location, feed_type, is_active,
                allow_ai_detection, allow_public_viewing, video_path, accumulated_seconds
         FROM camera_cctv_feeds WHERE camera_id=:cid AND is_deleted=0 ORDER BY feed_id DESC"
    );
    $stmt->execute([':cid' => $cameraId]);
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($rows as &$r) {
        $r['video_url'] = $r['video_path'] ? $uploadsBase . basename($r['video_path']) : null;
    }
    echo json_encode(['success' => true, 'data' => $rows]);
    exit;
}

if ($action === 'upload_feed' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $feedLabel = trim($_POST['feed_label'] ?? '');
    $location  = trim($_POST['camera_location'] ?? '');
    $allowAI   = !empty($_POST['allow_ai_detection']) ? 1 : 0;
    $allowPub  = !empty($_POST['allow_public_viewing']) ? 1 : 0;

    if (!$feedLabel || !$location) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'feed_label and camera_location required']);
        exit;
    }

    $videoFilename = null;
    if (!empty($_FILES['video']['tmp_name'])) {
        $ext = strtolower(pathinfo($_FILES['video']['name'], PATHINFO_EXTENSION));
        if (!in_array($ext, ['mp4','mov','avi','webm'])) {
            http_response_code(422);
            echo json_encode(['success' => false, 'error' => 'Video must be mp4, mov, avi, or webm']);
            exit;
        }
        $videoFilename = 'feed_' . $cameraId . '_' . time() . '.' . $ext;
        $dest = __DIR__ . '/../uploads/cctv/' . $videoFilename;
        if (!move_uploaded_file($_FILES['video']['tmp_name'], $dest)) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Video upload failed']);
            exit;
        }
    }

    $stmt = $pdo->prepare(
        "INSERT INTO camera_cctv_feeds
            (camera_id, feed_label, camera_location, feed_type, video_path,
             allow_ai_detection, allow_public_viewing, is_active)
         VALUES (:cid, :label, :loc, 'video', :video, :ai, :pub, 1)"
    );
    $stmt->execute([
        ':cid'   => $cameraId,
        ':label' => $feedLabel,
        ':loc'   => $location,
        ':video' => $videoFilename,
        ':ai'    => $allowAI,
        ':pub'   => $allowPub,
    ]);
    echo json_encode(['success' => true, 'feed_id' => (int)$pdo->lastInsertId()]);
    exit;
}

if ($action === 'toggle_feed' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $body   = json_decode(file_get_contents('php://input'), true) ?? [];
    $feedId = (int)($body['feed_id'] ?? 0);
    if (!$feedId) { echo json_encode(['success' => false, 'error' => 'feed_id required']); exit; }
    $pdo->prepare("UPDATE camera_cctv_feeds SET is_active = 1-is_active WHERE feed_id=:id AND camera_id=:cid")
        ->execute([':id' => $feedId, ':cid' => $cameraId]);
    echo json_encode(['success' => true]);
    exit;
}

if ($action === 'earnings') {
    $stmt = $pdo->prepare(
        "SELECT SUM(accumulated_seconds) AS total_seconds, COUNT(*) AS total_feeds
         FROM camera_cctv_feeds WHERE camera_id=:cid AND is_deleted=0"
    );
    $stmt->execute([':cid' => $cameraId]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    $hours = round((int)($row['total_seconds'] ?? 0) / 3600, 2);
    echo json_encode(['success' => true, 'data' => ['total_hours' => $hours, 'total_feeds' => (int)$row['total_feeds']]]);
    exit;
}

echo json_encode(['success' => false, 'error' => 'Unknown action']);
