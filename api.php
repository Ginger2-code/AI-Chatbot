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

// curl_init - create cURL
$ch = curl_init($API_URL);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true); // Tells cURL to return the response as a string
curl_setopt($ch, CURLOPT_POST, true); // Tells cURL to send the request as a POST request instead of the default GET request
curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']); // Lets you set custom HTTP headers for the request, passed as an array of strings. 
curl_setopt($ch, CURLOPT_POSTFIELDS, $requestBody); // This is where you put the actual data you're sending in the POST request body.
curl_setopt($ch, CURLOPT_TIMEOUT, 15);
curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 5);


$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);

http_response_code($httpCode);
echo $response;