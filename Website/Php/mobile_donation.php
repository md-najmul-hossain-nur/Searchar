<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/mobile_auth.php';
require_once __DIR__ . '/db.php';

$user = mobile_require_auth($pdo);

function ensureDonationsTable(PDO $pdo): void {
    $pdo->exec("CREATE TABLE IF NOT EXISTS donations (
        donation_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        donor_name VARCHAR(150) NOT NULL,
        sender_mobile VARCHAR(30) DEFAULT NULL,
        receiver_number VARCHAR(30) DEFAULT NULL,
        tx_id VARCHAR(120) DEFAULT NULL,
        amount DECIMAL(12,2) NOT NULL DEFAULT 0,
        anonymous TINYINT(1) NOT NULL DEFAULT 0,
        message TEXT NULL,
        date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (donation_id),
        INDEX idx_donation_date (date),
        INDEX idx_tx_id (tx_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $raw  = file_get_contents('php://input');
    $data = json_decode((string)$raw, true);
    if (!is_array($data)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'Invalid request']);
        exit;
    }

    $donorName    = trim((string)($data['donor_name'] ?? ''));
    $senderMobile = trim((string)($data['donor_phone'] ?? ''));
    $txId         = trim((string)($data['tx_id'] ?? ''));
    $amount       = (float)($data['amount'] ?? 0);

    if ($donorName === '' || $senderMobile === '' || $txId === '' || $amount < 50) {
        http_response_code(422);
        echo json_encode(['success' => false, 'error' => 'Please provide name, mobile, amount (min ৳50) and TxID']);
        exit;
    }

    try {
        ensureDonationsTable($pdo);
        $receiverNumber = '01743094595';
        $message = 'TxID: ' . $txId . ' | Sent from: ' . $senderMobile . ' | Receiver: ' . $receiverNumber;
        $stmt = $pdo->prepare('INSERT INTO donations (donor_name, sender_mobile, receiver_number, tx_id, amount, anonymous, message, date) VALUES (:dn, :sm, :rn, :tx, :amt, 0, :msg, NOW())');
        $stmt->execute([':dn' => $donorName, ':sm' => $senderMobile, ':rn' => $receiverNumber, ':tx' => $txId, ':amt' => $amount, ':msg' => $message]);
        echo json_encode(['success' => true]);
    } catch (Throwable $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'error' => 'Failed to save donation']);
    }
    exit;
}

// GET — fetch user's own donation history
try {
    ensureDonationsTable($pdo);
    $stmt = $pdo->prepare('SELECT donation_id, donor_name, amount, tx_id, date FROM donations WHERE donor_name = :n ORDER BY date DESC LIMIT 20');
    $fullName = $user['full_name'] ?? '';
    $stmt->execute([':n' => $fullName]);
    $history = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode(['success' => true, 'history' => $history, 'receiver_number' => '01743094595']);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Failed to fetch donation history']);
}
