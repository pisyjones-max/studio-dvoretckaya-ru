<?php
// ============================================================
// Webhook Telegram-бота. Подписаться на заявки можно только с паролем:
//   /start ВАШ_ПАРОЛЬ      — подписаться
//   /stop                  — отписаться
// Любые другие сообщения игнорируются (бот молчит).
// Пароль задаётся в config.php → subscribe_password.
// ============================================================
require_once __DIR__ . '/lib.php';

header('Content-Type: application/json; charset=utf-8');
http_response_code(200);      // Telegram всегда должен получать 200

// Единый источник цен: при первом запуске сеет prices.json новой структуры.
require_once __DIR__ . '/bot.php';
prices_ensure();

$input = json_decode((string)file_get_contents('php://input'), true);
if (isset($input['callback_query'])) {
    require_once __DIR__ . '/bot.php';
    bot_callback($input['callback_query']);
    echo json_encode(['status' => 'ok']);
    exit;
}
if (isset($input['channel_post'])) {
    $sec = (string)cfg('news_secret', '');
    $hdr = (string)($_SERVER['HTTP_X_TELEGRAM_BOT_API_SECRET_TOKEN'] ?? '');
    if ($sec === '' || !hash_equals($sec, $hdr)) { echo json_encode(['status' => 'forbidden']); exit; }
    $cp = $input['channel_post'];
    if (($cp['chat']['username'] ?? '') === 'studio_olgadvoretckaya') {
        require_once __DIR__ . '/newsphoto.php';
        $lk = fopen(data_dir() . '/news.lock', 'c');
        if ($lk) flock($lk, LOCK_EX);
        $news = store_read('news', []);
        $mid = (string)$cp['message_id'];
        $mg = isset($cp['media_group_id']) ? (string)$cp['media_group_id'] : '';
        $key = $mid;
        if ($mg !== '') { foreach ($news as $kk => $nn) { if (($nn['mg'] ?? '') === $mg) { $key = (string)$kk; break; } } }
        $e = $news[$key] ?? ['id' => $cp['message_id'], 'date' => $cp['date'], 'text' => '', 'photos' => [], 'mg' => $mg];
        $txt = (string)($cp['text'] ?? ($cp['caption'] ?? ''));
        if ($txt !== '' && ($e['text'] ?? '') === '') $e['text'] = $txt;
        if (isset($cp['photo'])) {
            $fid = end($cp['photo'])['file_id'];
            $cnt = count($e['photos'] ?? []) + 1;
            $rel = 'img/news/' . $key . '-' . $cnt . '.jpg';
            if (news_photo_fetch($fid, __DIR__ . '/' . $rel)) { $e['photos'][] = $rel; }
            $e['photo'] = $fid;
        }
        $news[$key] = $e;
        store_write('news', $news);
        if ($lk) { flock($lk, LOCK_UN); fclose($lk); }
    }
    echo json_encode(['status' => 'ok']);
    exit;
}
$chat_id = isset($input['message']['chat']['id']) ? $input['message']['chat']['id'] : null;
$chat_type = isset($input['message']['chat']['type']) ? $input['message']['chat']['type'] : '';
$text = isset($input['message']['text']) && is_string($input['message']['text']) ? trim($input['message']['text']) : '';
$password = (string)cfg('subscribe_password', '');

if ($chat_id === null || $chat_type !== 'private' || $password === '') {
    echo json_encode(['status' => 'ignored']);
    exit;
}

$subs = store_read('subscribers', []);

if (preg_match('~^/start(?:@\w+)?\s+(\S+)$~u', $text, $m) && hash_equals($password, $m[1])) {
    if (!in_array($chat_id, $subs)) {
        $subs[] = $chat_id;
        store_write('subscribers', array_values($subs));
    }
    tg_send($chat_id, 'Вы подписаны на уведомления о новых заявках. Отписаться: /stop');
    if (in_array($chat_id, store_read('admins', []))) {
        require_once __DIR__ . '/bot.php';
        bot_menu_keyboard($chat_id);
    }
} elseif (preg_match('~^/admin(?:@\w+)?\s+(\S+)$~u', $text, $m) && (string)cfg('admin_pass', '') !== '' && hash_equals((string)cfg('admin_pass', ''), $m[1])) {
    $ad = store_read('admins', []);
    if (!in_array($chat_id, $ad)) { $ad[] = $chat_id; store_write('admins', array_values($ad)); }
    tg_send($chat_id, 'Вы подключены как администратор: заказы будут приходить вам.');
    require_once __DIR__ . '/bot.php';
    bot_menu_keyboard($chat_id);
} elseif (preg_match('~^/stop(?:@\w+)?$~u', $text) && in_array($chat_id, $subs)) {
    $subs = array_values(array_diff($subs, [$chat_id]));
    store_write('subscribers', $subs);
    tg_send($chat_id, 'Вы отписаны от уведомлений.');
} elseif (in_array($chat_id, store_read('admins', []))) {
    // Тексты админов («Цены», ввод новой цены) — в бота.
    // /start, /admin, /stop и callback_query обработаны выше и сюда не попадают.
    require_once __DIR__ . '/bot.php';
    bot_handle_update($input);
}
// всё остальное — молча игнорируем

echo json_encode(['status' => 'ok']);
