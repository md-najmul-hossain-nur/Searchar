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

$baseUrl     = (isset($_SERVER['HTTPS']) ? 'https' : 'http') . '://' . $_SERVER['HTTP_HOST'];
$uploadsBase = $baseUrl . '/Searchar/Website/uploads/missing_person/';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $action = $_GET['action'] ?? 'list';

    if ($action === 'my') {
        $stmt = $pdo->prepare(
            "SELECT report_id, full_name, gender, age, last_seen_location, photo_filename, status, created_at
             FROM missing_person_reports WHERE reporter_user_id = :uid ORDER BY report_id DESC"
        );
        $stmt->execute([':uid' => $userId]);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        foreach ($rows as &$r) {
            $r['photo_url'] = $r['photo_filename'] ? $uploadsBase . basename($r['photo_filename']) : null;
        }
        echo json_encode(['success' => true, 'data' => $rows]);
        exit;
    }

    // Public list
    $page   = max(1, (int)($_GET['page'] ?? 1));
    $limit  = min(20, max(1, (int)($_GET['limit'] ?? 10)));
    $offset = ($page - 1) * $limit;
    $status = $_GET['status'] ?? 'active';

    $stmt = $pdo->prepare(
        "SELECT report_id, full_name, nickname, gender, age, last_seen_location,
                last_seen_date, photo_filename, status, created_at
         FROM missing_person_reports
         WHERE status = :status
         ORDER BY report_id DESC
         LIMIT :lim OFFSET :off"
    );
    $stmt->bindValue(':status', $status);
    $stmt->bindValue(':lim', $limit, PDO::PARAM_INT);
    $stmt->bindValue(':off', $offset, PDO::PARAM_INT);
    $stmt->execute();
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($rows as &$r) {
        $r['photo_url'] = $r['photo_filename'] ? $uploadsBase . basename($r['photo_filename']) : null;
    }

    echo json_encode(['success' => true, 'data' => $rows]);
    exit;
}

// POST: submit missing person report
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $fullName    = trim($_POST['full_name'] ?? '');
    $gender      = trim($_POST['gender'] ?? '');
    $age         = (int)($_POST['age'] ?? 0);
    $lastSeenLoc = trim($_POST['last_seen_location'] ?? '');
    $lastSeenDate = trim($_POST['last_seen_date'] ?? '');
    $description = trim($_POST['physical_description'] ?? '');
    $reporterName= trim($_POST['reporter_name'] ?? '');
    $reporterPhone=trim($_POST['reporter_phone'] ?? '');

    if (!$fullName || !$lastSeenLoc) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'full_name and last_seen_location are required']);
        exit;
    }

    $photoFilename = null;
    if (!empty($_FILES['photo']['tmp_name'])) {
        $ext = strtolower(pathinfo($_FILES['photo']['name'], PATHINFO_EXTENSION));
        if (!in_array($ext, ['jpg','jpeg','png','webp'])) {
            http_response_code(422);
            echo json_encode(['success' => false, 'error' => 'Photo must be jpg, png, or webp']);
            exit;
        }
        $photoFilename = 'mp_' . $userId . '_' . time() . '.' . $ext;
        $dest = __DIR__ . '/../uploads/missing_person/' . $photoFilename;
        if (!move_uploaded_file($_FILES['photo']['tmp_name'], $dest)) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to save photo']);
            exit;
        }
    }

    $stmt = $pdo->prepare(
        "INSERT INTO missing_person_reports
            (reporter_user_id, full_name, gender, age, physical_description,
             last_seen_location, last_seen_date, photo_filename,
             reporter_name, reporter_phone, status, created_at)
         VALUES (:uid, :name, :gender, :age, :desc, :loc, :date, :photo, :rname, :rphone, 'active', NOW())"
    );
    $stmt->execute([
        ':uid'    => $userId,
        ':name'   => $fullName,
        ':gender' => $gender,
        ':age'    => $age ?: null,
        ':desc'   => $description,
        ':loc'    => $lastSeenLoc,
        ':date'   => $lastSeenDate ?: null,
        ':photo'  => $photoFilename,
        ':rname'  => $reporterName,
        ':rphone' => $reporterPhone,
    ]);

    echo json_encode(['success' => true, 'report_id' => (int)$pdo->lastInsertId()]);
}
