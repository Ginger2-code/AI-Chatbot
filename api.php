<?php
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$config = require 'config.php';
$API_KEY = $config['API_KEY'];
$API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=" . $API_KEY;

$requestBody = file_get_contents('php://input');

$ch = curl_init($API_URL);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true); // Tells cURL to return the response as a string
curl_setopt($ch, CURLOPT_POST, true); // Tells cURL to send the request as a POST request instead of the default GET request
curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
curl_setopt($ch, CURLOPT_POSTFIELDS, $requestBody); // This is where you put the actual data you're sending in the POST request body.
curl_setopt($ch, CURLOPT_TIMEOUT, 20);
curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 5);

// Retry a temporary Gemini 503 twice, with a short pause between attempts.
$response = false;
$httpCode = 0;
for ($attempt = 0; $attempt < 3; $attempt++) {
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);

    if ($response !== false && $httpCode !== 503) {
        break;
    }

    if ($attempt < 2) {
        usleep(500000 * ($attempt + 1));
    }
}

if ($response === false) {
    $curlError = curl_error($ch);
    unset($ch); // CurlHandle is released automatically when no longer referenced.
    http_response_code(502);
    echo json_encode(['error' => 'Could not reach Gemini API: ' . $curlError]);
    exit;
}

unset($ch); // curl_close() is deprecated in PHP 8.5 and has had no effect since PHP 8.0.

http_response_code($httpCode);
echo $response;
