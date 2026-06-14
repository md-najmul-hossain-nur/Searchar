<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
session_start();
require_once __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed']);
    exit;
}

$payload = json_decode(file_get_contents('php://input'), true);
if (!$payload) {
    $payload = $_POST;
}

$caseId = trim((string)($payload['case_id'] ?? ''));
$status = trim((string)($payload['status'] ?? ''));

if ($caseId === '' || $status === '') {
    echo json_encode(['success' => false, 'error' => 'Missing case_id or status']);
    exit;
}

try {
    global $pdo;
    $stmt = $pdo->prepare("UPDATE crime_reports SET status = :status, updated_at = NOW() WHERE case_ref = :case_id");
    $stmt->execute([
        ':status' => strtolower($status),
        ':case_id' => $caseId
    ]);

    // If it's a number-like ID and no rows affected, also try updating by crime_id
    if ($stmt->rowCount() === 0 && is_numeric($caseId)) {
        $stmt2 = $pdo->prepare("UPDATE crime_reports SET status = :status, updated_at = NOW() WHERE crime_id = :crime_id");
        $stmt2->execute([
            ':status' => strtolower($status),
            ':crime_id' => (int)$caseId
        ]);
    }

    echo json_encode(['success' => true]);
} catch (Throwable $e) {
    error_log("admin_update_crime_status error: " . $e->getMessage());
    echo json_encode(['success' => false, 'error' => 'Database error']);
}
