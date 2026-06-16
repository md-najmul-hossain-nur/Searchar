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
if ($mobileUser['role'] !== 'policeman') {
    http_response_code(403);
    echo json_encode(['success' => false, 'error' => 'Police role required']);
    exit;
}

$baseUrl = (isset($_SERVER['HTTPS']) ? 'https' : 'http') . '://' . $_SERVER['HTTP_HOST'];

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $pdo->prepare(
        "SELECT vm.mission_id, vm.mission_title, vm.case_ref, vm.proof_file,
                vm.proof_submitted_at, vm.status,
                v.full_name AS volunteer_name
         FROM volunteer_missions vm
         LEFT JOIN volunteers v ON v.volunteer_id = vm.volunteer_id
         WHERE vm.status = 'proof_submitted'
         ORDER BY vm.proof_submitted_at DESC
         LIMIT 30"
    );
    $stmt->execute();
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($rows as &$r) {
        $r['proof_url'] = $r['proof_file']
            ? $baseUrl . '/Searchar/Website/uploads/mission_proofs/' . basename($r['proof_file'])
            : null;
    }
    echo json_encode(['success' => true, 'data' => $rows]);
    exit;
}

// POST: accept or reject proof
$body      = json_decode(file_get_contents('php://input'), true) ?? [];
$missionId = (int)($body['mission_id'] ?? 0);
$action    = $body['action'] ?? ''; // 'accept' | 'reject'

if (!$missionId || !in_array($action, ['accept','reject'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'mission_id and action (accept/reject) required']);
    exit;
}

$newStatus = $action === 'accept' ? 'completed' : 'proof_rejected';
$pdo->prepare("UPDATE volunteer_missions SET status=:s, completed_at=NOW() WHERE mission_id=:id")
    ->execute([':s' => $newStatus, ':id' => $missionId]);

if ($action === 'accept') {
    // Close related crime case if case_ref exists
    $m = $pdo->prepare("SELECT case_ref FROM volunteer_missions WHERE mission_id=:id LIMIT 1");
    $m->execute([':id' => $missionId]);
    $caseRef = $m->fetchColumn();
    if ($caseRef) {
        $pdo->prepare("UPDATE crime_reports SET status='closed', closed_at=NOW() WHERE case_ref=:ref")
            ->execute([':ref' => $caseRef]);
    }
}

echo json_encode(['success' => true]);
