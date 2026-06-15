<?php
/**
 * Mobile Authentication Middleware
 * Include this file in any mobile API endpoint that requires authentication.
 * Sets: $mobileUser['id'], $mobileUser['role'], $mobileUser['token_row_id']
 */
declare(strict_types=1);

if (!isset($pdo)) {
    require_once __DIR__ . '/db.php';
}

function mobile_require_auth(PDO $pdo): array {
    $headers = getallheaders();
    $authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? '';

    if (!preg_match('/^Bearer\s+(.+)$/i', $authHeader, $m)) {
        http_response_code(401);
        echo json_encode(['success' => false, 'error' => 'No token provided']);
        exit;
    }
    $token = trim($m[1]);

    $stmt = $pdo->prepare(
        'SELECT mt.id, mt.user_id, mt.role, mt.fcm_token
         FROM mobile_tokens mt
         WHERE mt.token = :token
           AND mt.is_revoked = 0
           AND mt.expires_at > NOW()
         LIMIT 1'
    );
    $stmt->execute([':token' => $token]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$row) {
        http_response_code(401);
        echo json_encode(['success' => false, 'error' => 'Invalid or expired token']);
        exit;
    }

    // Slide expiry 7 days on activity
    $pdo->prepare('UPDATE mobile_tokens SET expires_at = DATE_ADD(NOW(), INTERVAL 30 DAY) WHERE id = :id')
        ->execute([':id' => $row['id']]);

    return [
        'token_row_id' => (int)$row['id'],
        'id'           => (int)$row['user_id'],
        'role'         => $row['role'],
        'fcm_token'    => $row['fcm_token'],
    ];
}
