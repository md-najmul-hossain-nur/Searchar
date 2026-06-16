<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Methods: GET, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/mobile_auth.php';

mobile_require_auth($pdo);

$limit = min(30, max(1, (int)($_GET['limit'] ?? 20)));
$hours = max(1, (int)($_GET['hours'] ?? 48));

$stmt = $pdo->prepare(
    "SELECT cr.crime_id, cr.case_ref, cr.report_type, cr.severity, cr.landmark,
            cr.description, cr.latitude, cr.longitude, cr.submitted_at, cr.status
     FROM crime_reports cr
     WHERE cr.submitted_at >= NOW() - INTERVAL :h HOUR
       AND cr.status NOT IN ('closed','resolved')
     ORDER BY
       CASE cr.severity WHEN 'critical' THEN 1 WHEN 'high' THEN 2 WHEN 'medium' THEN 3 ELSE 4 END,
       cr.submitted_at DESC
     LIMIT :lim"
);
$stmt->bindValue(':h',   $hours, PDO::PARAM_INT);
$stmt->bindValue(':lim', $limit, PDO::PARAM_INT);
$stmt->execute();
$rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

echo json_encode(['success' => true, 'data' => $rows, 'count' => count($rows)]);
