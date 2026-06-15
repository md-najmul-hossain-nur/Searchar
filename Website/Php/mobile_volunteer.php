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

$action = $_GET['action'] ?? ($_POST['action'] ?? 'missions');

// Get volunteer_id for this user (combo roles supported)
function getVolunteerId(PDO $pdo, int $userId, string $role): ?int {
    if ($role === 'volunteer') return $userId;
    $stmt = $pdo->prepare("SELECT volunteer_id FROM user_combo_roles WHERE user_id=:uid AND status='active' LIMIT 1");
    $stmt->execute([':uid' => $userId]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    return $row ? (int)$row['volunteer_id'] : null;
}

if ($action === 'missions') {
    $vid = getVolunteerId($pdo, $userId, $role);
    if (!$vid) {
        echo json_encode(['success' => true, 'data' => [], 'message' => 'Not a volunteer']);
        exit;
    }
    $stmt = $pdo->prepare(
        "SELECT mission_id, mission_title, mission_details, mission_location,
                status, response_status, case_ref, proof_file, assigned_at, completed_at
         FROM volunteer_missions
         WHERE volunteer_id = :vid
         ORDER BY mission_id DESC"
    );
    $stmt->execute([':vid' => $vid]);
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode(['success' => true, 'data' => $rows]);
    exit;
}

if ($action === 'respond' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $body      = json_decode(file_get_contents('php://input'), true) ?? [];
    $missionId = (int)($body['mission_id'] ?? 0);
    $response  = $body['response'] ?? ''; // 'accepted' | 'declined'

    if (!$missionId || !in_array($response, ['accepted','declined'])) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'mission_id and response (accepted/declined) required']);
        exit;
    }
    $pdo->prepare("UPDATE volunteer_missions SET response_status=:r WHERE mission_id=:id")
        ->execute([':r' => $response, ':id' => $missionId]);
    echo json_encode(['success' => true]);
    exit;
}

if ($action === 'submit_proof' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $missionId = (int)($_POST['mission_id'] ?? 0);
    if (!$missionId || empty($_FILES['proof']['tmp_name'])) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'mission_id and proof file required']);
        exit;
    }
    $ext = strtolower(pathinfo($_FILES['proof']['name'], PATHINFO_EXTENSION));
    if (!in_array($ext, ['jpg','jpeg','png','webp','mp4','mov'])) {
        http_response_code(422);
        echo json_encode(['success' => false, 'error' => 'Invalid file type']);
        exit;
    }
    $filename = 'proof_' . $missionId . '_' . time() . '.' . $ext;
    $dest = __DIR__ . '/../uploads/mission_proofs/' . $filename;
    if (!move_uploaded_file($_FILES['proof']['tmp_name'], $dest)) {
        http_response_code(500);
        echo json_encode(['success' => false, 'error' => 'Upload failed']);
        exit;
    }
    $pdo->prepare("UPDATE volunteer_missions SET proof_file=:f, proof_submitted_at=NOW(), status='proof_submitted' WHERE mission_id=:id")
        ->execute([':f' => $filename, ':id' => $missionId]);
    echo json_encode(['success' => true]);
    exit;
}

if ($action === 'achievements') {
    $vid = getVolunteerId($pdo, $userId, $role);
    $stats = ['total' => 0, 'completed' => 0, 'pending' => 0];
    if ($vid) {
        $stmt = $pdo->prepare("SELECT status, COUNT(*) as cnt FROM volunteer_missions WHERE volunteer_id=:vid GROUP BY status");
        $stmt->execute([':vid' => $vid]);
        foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
            $stats['total'] += (int)$row['cnt'];
            if ($row['status'] === 'completed') $stats['completed'] += (int)$row['cnt'];
            else $stats['pending'] += (int)$row['cnt'];
        }
    }
    echo json_encode(['success' => true, 'data' => $stats]);
    exit;
}

echo json_encode(['success' => false, 'error' => 'Unknown action']);
