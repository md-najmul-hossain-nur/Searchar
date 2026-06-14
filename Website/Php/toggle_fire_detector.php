<?php
session_start();
session_write_close(); // Prevent session lock
header('Content-Type: application/json; charset=utf-8');

$input = json_decode(file_get_contents('php://input'), true);
$action = $input['action'] ?? 'status';

if ($action === 'start') {
    $batPath = realpath(__DIR__ . '/../../start_fire.bat');
    if ($batPath && file_exists($batPath)) {
        try {
            $WshShell = new COM("WScript.Shell");
            $WshShell->Run("cmd /c \"$batPath\"", 0, false);
            echo json_encode(['success' => true, 'message' => 'Fire Engine started', 'status' => 'starting']);
        } catch (Throwable $e) {
            pclose(popen("start /B \"\" \"cmd\" /c \"$batPath\" > NUL 2> NUL", "r"));
            echo json_encode(['success' => true, 'message' => 'Fire Engine started via popen', 'status' => 'starting']);
        }
    } else {
        echo json_encode(['success' => false, 'error' => 'Batch script not found']);
    }
    exit;
}

// Using port 5002 for the dedicated fire_detector.py engine
$url = 'http://127.0.0.1:5002/api/fire_detect/' . $action;
$ch = curl_init($url);
if ($action !== 'status') {
    curl_setopt($ch, CURLOPT_POST, true);
}
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_TIMEOUT, 2);
$res = curl_exec($ch);
$code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if($code == 200 && $res) {
    echo $res;
} else {
    echo json_encode(['success' => false, 'error' => 'Could not connect to AI Engine', 'status' => 'offline']);
}
?>
