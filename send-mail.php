<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Metodo non consentito.']);
    exit;
}

$rawInput = file_get_contents('php://input');
$data = json_decode($rawInput ?: '', true);
if (!is_array($data)) {
    $data = $_POST;
}

// Honeypot anti-spam check
$honeypot = trim((string)($data['website'] ?? ''));
if ($honeypot !== '') {
    echo json_encode(['ok' => true, 'message' => 'Messaggio inviato correttamente.']);
    exit;
}

// Simple per-IP cooldown (30s) to prevent automated abuse
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$rateFile = sys_get_temp_dir() . '/sl_contact_' . md5($ip);
if (is_file($rateFile) && (time() - filemtime($rateFile)) < 30) {
    http_response_code(429);
    echo json_encode(['ok' => false, 'error' => 'Attendi qualche secondo prima di inviare un altro messaggio.']);
    exit;
}

$name = trim(strip_tags((string)($data['name'] ?? '')));
$email = trim((string)($data['email'] ?? ''));
$subjectTopic = trim(strip_tags((string)($data['subject'] ?? 'Contatto dal sito')));
$message = trim(strip_tags((string)($data['message'] ?? '')));

// Prevent header injection
$name = str_replace(["\r", "\n"], ' ', $name);
$subjectTopic = str_replace(["\r", "\n"], ' ', $subjectTopic);

if ($name === '' || mb_strlen($name) < 2) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Inserisci il tuo nome.']);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Inserisci un indirizzo email valido.']);
    exit;
}

if ($message === '' || mb_strlen($message) < 5) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Scrivi un messaggio più dettagliato.']);
    exit;
}

$to = 'info@stefanolanda.it';
$subject = '=?UTF-8?B?' . base64_encode('[stefanolanda.it] ' . $subjectTopic . ' — da ' . $name) . '?=';

$bodyLines = [
    "Hai ricevuto un nuovo messaggio dal modulo contatti di stefanolanda.it",
    "----------------------------------------------------------------",
    "Nome:      " . $name,
    "Email:     " . $email,
    "Argomento: " . $subjectTopic,
    "Data:      " . date('d/m/Y H:i:s'),
    "----------------------------------------------------------------",
    "",
    $message,
    ""
];
$body = implode("\r\n", $bodyLines);

$headers = [
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'From: Sito stefanolanda.it <info@stefanolanda.it>',
    'Reply-To: ' . $name . ' <' . $email . '>',
    'X-Mailer: stefanolanda.it'
];

$sent = @mail($to, $subject, $body, implode("\r\n", $headers));

if ($sent) {
    @touch($rateFile);
    echo json_encode(['ok' => true, 'message' => 'Grazie! Il tuo messaggio è stato inviato correttamente.']);
} else {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'error' => 'Impossibile inviare il messaggio in questo momento. Puoi scrivere direttamente a info@stefanolanda.it.'
    ]);
}
