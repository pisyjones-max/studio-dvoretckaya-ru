<?php
require_once __DIR__ . '/lib.php';
function tg_call($method, $params) {
    if (cfg('dry_run', false)) { log_append('outbox', ['method' => $method, 'p' => $params]); return ['ok' => true]; }
    $token = (string)cfg('bot_token', '');
    if ($token === '') return ['ok' => false];
    $relay = rtrim((string)cfg('relay_url', ''), '/');
    $url = ($relay !== '' ? $relay . '/tg/bot' : 'https://api.telegram.org/bot') . $token . '/' . $method;
    $h = [];
    if ($relay !== '' && (string)cfg('relay_secret', '') !== '') $h[] = 'X-Relay-Secret: ' . cfg('relay_secret');
    $ch = curl_init($url);
    curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => http_build_query($params), CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 10, CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_HTTPHEADER => $h]);
    $r = curl_exec($ch);
    curl_close($ch);
    $d = json_decode((string)$r, true);
    return is_array($d) ? $d : ['ok' => false];
}
function tg_btn($chat_id, $text, $buttons) {
    return tg_call('sendMessage', ['chat_id' => $chat_id, 'text' => $text,
        'reply_markup' => json_encode(['inline_keyboard' => $buttons], JSON_UNESCAPED_UNICODE)]);
}
function log_read($name) {
    $f = store_path($name); $out = [];
    if (!is_file($f)) return $out;
    foreach (file($f, FILE_IGNORE_NEW_LINES) as $l) {
        if ($l !== '' && $l[0] === '{') { $x = json_decode($l, true); if (is_array($x)) $out[] = $x; }
    }
    return $out;
}
function bot_safe($s) { return str_replace(['http', 'www.', 't.me', '://'], ['hxxp', 'www[.]', 't[.]me', '[:]//'], $s); }
function bot_report_text($days = 7) {
    $from = time() - $days * 86400; $leads = 0; $flag = 0; $spam = 0; $ips = [];
    foreach (log_read('leads') as $r) {
        if (strtotime(isset($r['time']) ? $r['time'] : '') >= $from) { if (empty($r['suspicious'])) $leads++; else $flag++; }
    }
    foreach (log_read('spam') as $r) {
        if (strtotime(isset($r['time']) ? $r['time'] : '') >= $from) { $spam++; $ips[isset($r['ip']) ? $r['ip'] : ''] = 1; }
    }
    return "📊 Отчёт сайта за $days дн.\n✅ Заявок: $leads\n🛡 Спама заблокировано: $spam (адресов: " . count($ips) . ")" . ($flag ? "\n⚠️ Сомнительных, дошедших до вас: $flag" : '');
}
function bot_send_report($ids = null) {
    if ($ids === null) $ids = recipients();
    foreach ($ids as $id) tg_btn($id, bot_report_text(), [[['text' => '🛡 Показать спам', 'callback_data' => 'spam']]]);
}
function bot_spam_list() {
    $rows = array_slice(log_read('spam'), -10);
    if (!$rows) return 'Спама пока нет.';
    $o = [];
    foreach (array_reverse($rows) as $r) {
        $o[] = bot_safe((isset($r['time']) ? $r['time'] : '') . ' | ' . u_cut(isset($r['name']) ? $r['name'] : '', 30) . ' | ' . u_cut(isset($r['message']) ? $r['message'] : '', 80) . ' | ' . (isset($r['reasons'][0]) ? $r['reasons'][0] : ''));
    }
    return "Последний спам (до 10):\n\n" . implode("\n\n", $o);
}
function bot_callback($cq) {
    $id = isset($cq['id']) ? $cq['id'] : ''; $data = isset($cq['data']) ? (string)$cq['data'] : '';
    $chat = isset($cq['message']['chat']['id']) ? $cq['message']['chat']['id'] : null;
    tg_call('answerCallbackQuery', ['callback_query_id' => $id]);
    $ok = array_map('strval', array_merge(recipients(), store_read('admins', [])));
    if ($chat === null || !in_array((string)$chat, $ok, true)) return;
    if ($data === 'spam') tg_call('sendMessage', ['chat_id' => $chat, 'text' => bot_spam_list()]);
    if ($data === 'pryes' || $data === 'prno' || strpos($data, 'pr:') === 0) {
        if (!price_admin($chat)) { tg_call('sendMessage', ['chat_id' => $chat, 'text' => 'Менять цены может только администратор.']); return; }
        bot_price_callback($chat, $data);
    }
    if ($data === 'leads' || strpos($data, 'leads:') === 0 || strpos($data, 'lead:') === 0) {
        if (price_admin($chat)) bot_leads_callback($chat, $data);
    }
}

function bot_handle_update($u) {
    if (isset($u['callback_query'])) { bot_callback($u['callback_query']); return; }
    $m = isset($u['message']) ? $u['message'] : null;
    $chat = isset($m['chat']['id']) ? $m['chat']['id'] : null;
    $type = isset($m['chat']['type']) ? $m['chat']['type'] : '';
    $text = isset($m['text']) && is_string($m['text']) ? trim($m['text']) : '';
    if ($chat === null || $type !== 'private') return;
    $pw = (string)cfg('subscribe_password', ''); $ap = (string)cfg('admin_pass', '');
    $subs = store_read('subscribers', []);
    if ($pw !== '' && preg_match('~^/start(?:@\w+)?\s+(\S+)$~u', $text, $x) && hash_equals($pw, $x[1])) {
        if (!in_array($chat, $subs)) { $subs[] = $chat; store_write('subscribers', array_values($subs)); }
        tg_send($chat, 'Вы подписаны на уведомления о новых заявках. Отписаться: /stop');
        if (price_admin($chat)) bot_menu_keyboard($chat);
    } elseif ($ap !== '' && preg_match('~^/admin(?:@\w+)?\s+(\S+)$~u', $text, $x) && hash_equals($ap, $x[1])) {
        $ad = store_read('admins', []);
        if (!in_array($chat, $ad)) { $ad[] = $chat; store_write('admins', array_values($ad)); }
        tg_send($chat, 'Вы подключены как администратор: заказы будут приходить вам.');
        bot_menu_keyboard($chat);
    } elseif (preg_match('~^/stop(?:@\w+)?$~u', $text) && in_array($chat, $subs)) {
        store_write('subscribers', array_values(array_diff($subs, [$chat])));
        tg_send($chat, 'Вы отписаны от уведомлений.');
    } elseif (price_admin($chat)) {
        bot_admin_text($chat, $text);
    }
}
function bot_poll() {
    $st = store_read('botstate', []);
    $r = tg_call('getUpdates', ['offset' => isset($st['offset']) ? $st['offset'] : 0, 'timeout' => 0, 'limit' => 20, 'allowed_updates' => json_encode(['message', 'callback_query'])]);
    if (empty($r['ok']) || !isset($r['result']) || !is_array($r['result'])) return -1;
    $off = null;
    foreach ($r['result'] as $u) { bot_handle_update($u); $off = $u['update_id'] + 1; }
    if ($off !== null) { $st = store_read('botstate', []); $st['offset'] = $off; store_write('botstate', $st); }
    return count($r['result']);
}

// ---------- Цены услуг на главной (prices.json) ----------
// Доступ — только админам из store_read('admins') (как /admin в bot_handle_update).
function prices_file() { return __DIR__ . '/prices.json'; }
function prices_services() {
    return [
        'zhivopis_abonement'      => 'Живопись: абонемент',
        'zhivopis_kurs'           => 'Живопись: курс',
        'zhivopis_kurs_abonement' => 'Живопись: абонемент курса',
        'zhivopis_individual'     => 'Живопись: индивидуальные',
        'ebru_abonement'          => 'Эбру: абонемент',
        'ebru_mk'                 => 'Эбру: мастер-класс',
        'ebru_individual'         => 'Эбру: индивидуальные',
        'pesok_abonement'         => 'Песок: абонемент',
        'pesok_individual'        => 'Песок: индивидуальные',
        'pesok_mk'                => 'Песок: мастер-классы',
        'pesok_terapiya'          => 'Песок: терапия',
    ];
}
function prices_read() {
    $d = json_decode((string)@file_get_contents(prices_file()), true);
    return is_array($d) ? $d : [];
}
function prices_write($data) {
    $json = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    return @file_put_contents(prices_file(), $json . "\n", LOCK_EX) !== false;
}
function price_admin($chat) {
    return in_array((string)$chat, array_map('strval', store_read('admins', [])), true);
}
function price_state_get($chat) {
    $all = store_read('pricestate', []);
    $s = isset($all[(string)$chat]) ? $all[(string)$chat] : null;
    if (!is_array($s)) return null;
    if (time() - (int)(isset($s['t']) ? $s['t'] : 0) > 600) { price_state_clear($chat); return null; }
    return $s;
}
function price_state_set($chat, $s) {
    $all = store_read('pricestate', []);
    $s['t'] = time();
    $all[(string)$chat] = $s;
    store_write('pricestate', $all);
}
function price_state_clear($chat) {
    $all = store_read('pricestate', []);
    unset($all[(string)$chat]);
    store_write('pricestate', $all);
}
function bot_prices_menu($chat) {
    $p = prices_read();
    $lines = ['💰 Цены услуг на главной:', ''];
    $btns = [];
    foreach (prices_services() as $k => $name) {
        $cur = isset($p[$k]) ? (int)$p[$k] : 0;
        $lines[] = $name . ' — от ' . $cur . ' ₽';
        $btns[] = [['text' => $name, 'callback_data' => 'pr:' . $k]];
    }
    $lines[] = '';
    $lines[] = 'Нажмите кнопку услуги, чтобы изменить цену.';
    tg_btn($chat, implode("\n", $lines), $btns);
}
function bot_price_callback($chat, $data) {
    $services = prices_services();
    if ($data === 'prno') {
        price_state_clear($chat);
        tg_send($chat, 'Изменение цены отменено.');
        return;
    }
    if ($data === 'pryes') {
        $s = price_state_get($chat);
        if (!$s || (isset($s['step']) ? $s['step'] : '') !== 'confirm' || !isset($s['key'], $s['val']) || !isset($services[$s['key']])) {
            tg_send($chat, 'Нет ожидающей цены. Начните заново: «Цены».');
            return;
        }
        $p = prices_read();
        $p[$s['key']] = (int)$s['val'];
        if (!prices_write($p)) { tg_send($chat, 'Не удалось записать prices.json — проверьте права на файл на хостинге.'); return; }
        price_state_clear($chat);
        tg_send($chat, '✅ ' . $services[$s['key']] . ': теперь от ' . (int)$s['val'] . ' ₽. Цена на сайте обновлена.');
        return;
    }
    $key = substr($data, 3);
    if (!isset($services[$key])) return;
    $p = prices_read();
    $cur = isset($p[$key]) ? (int)$p[$key] : 0;
    price_state_set($chat, ['step' => 'input', 'key' => $key]);
    tg_send($chat, $services[$key] . "\nТекущая цена: от $cur ₽\nВведите новую цену цифрами (например, 3500). Отмена — «Отмена».");
}
function bot_price_text($chat, $text) {
    if (preg_match('~^(?:/cancel|отмена)$~ui', $text)) {
        if (price_state_get($chat)) { price_state_clear($chat); tg_send($chat, 'Изменение цены отменено.'); }
        return;
    }
    if (preg_match('~^(?:цены|/ceny|/prices)(?:@\w+)?$~ui', $text)) {
        price_state_clear($chat);
        bot_prices_menu($chat);
        return;
    }
    $s = price_state_get($chat);
    if (!$s) return;   // прочие сообщения админа — молча, как раньше
    $step = isset($s['step']) ? $s['step'] : '';
    if ($step === 'input') {
        if (!preg_match('~^\d{1,7}$~', $text) || (int)$text <= 0) {
            tg_send($chat, 'Нужно ввести только цифры, например 3500. Отмена — «Отмена».');
            return;
        }
        $val = (int)$text;
        $services = prices_services();
        $p = prices_read();
        $cur = isset($p[$s['key']]) ? (int)$p[$s['key']] : 0;
        price_state_set($chat, ['step' => 'confirm', 'key' => $s['key'], 'val' => $val]);
        tg_btn($chat, $services[$s['key']] . "\nБыло: от $cur ₽\nСтанет: от $val ₽\n\nЗаписать новую цену?", [
            [['text' => '✅ Да, записать', 'callback_data' => 'pryes'], ['text' => '✖ Нет', 'callback_data' => 'prno']],
        ]);
        return;
    }
    if ($step === 'confirm') {
        tg_send($chat, 'Нажмите «Да, записать» или «Нет» под сообщением с подтверждением.');
    }
}

// ---------- Постоянное меню администратора ----------
function bot_menu_keyboard($chat) {
    tg_call('sendMessage', ['chat_id' => $chat, 'text' => 'Меню администратора. Кнопки ниже доступны всегда.',
        'reply_markup' => json_encode(['keyboard' => [[['text' => '📩 Заявки'], ['text' => '💰 Цены']]],
            'resize_keyboard' => true, 'is_persistent' => true], JSON_UNESCAPED_UNICODE)]);
}
function bot_admin_text($chat, $text) {
    $t = trim(preg_replace('~^(?:📩|💰)\s*~u', '', $text));
    if (preg_match('~^заявки$~ui', $t)) { bot_leads_list($chat, 0); return; }
    bot_price_text($chat, $t);   // управление ценами — без изменений
}

// ---------- Раздел «Заявки» (data/leads.php через log_read) ----------
function bot_lead_sig($r) {
    return substr(md5((isset($r['time']) ? $r['time'] : '') . '|' . (isset($r['phone']) ? $r['phone'] : '')), 0, 6);
}
function bot_lead_phone($r) {
    $raw = isset($r['phone']) ? $r['phone'] : '';
    $d = normalize_phone($raw);
    return phone_valid($d) ? phone_pretty($d) : $raw;
}
function bot_leads_list($chat, $page) {
    $rows = log_read('leads');
    $n = count($rows);
    if (!$n) { tg_send($chat, 'Заявок пока нет.'); return; }
    $per = 10; $pages = (int)ceil($n / $per);
    if ($page < 0) $page = 0;
    if ($page >= $pages) $page = $pages - 1;
    $lines = ['📩 Заявки: всего ' . $n . ', стр. ' . ($page + 1) . '/' . $pages, ''];
    $btns = [];
    for ($i = $n - 1 - $page * $per; $i >= max(0, $n - ($page + 1) * $per); $i--) {
        $r = $rows[$i];
        $name = (isset($r['name']) && $r['name'] !== '') ? $r['name'] : 'Без имени';
        $time = isset($r['time']) ? $r['time'] : '';
        $lines[] = ($i + 1) . '. ' . $name . ' | ' . bot_lead_phone($r) . ' | ' . $time;
        $btns[] = [['text' => ($i + 1) . '. ' . u_cut($name, 20) . ' (' . substr($time, 5, 5) . ')',
            'callback_data' => 'lead:' . $i . ':' . bot_lead_sig($r) . ':' . $page]];
    }
    $nav = [];
    if ($page > 0) $nav[] = ['text' => '⬅️ Новее', 'callback_data' => 'leads:' . ($page - 1)];
    if ($page < $pages - 1) $nav[] = ['text' => 'Старее ➡️', 'callback_data' => 'leads:' . ($page + 1)];
    if ($nav) $btns[] = $nav;
    tg_btn($chat, implode("\n", $lines), $btns);
}
function bot_lead_view($chat, $idx, $sig, $page) {
    $rows = log_read('leads');
    if (!isset($rows[$idx]) || bot_lead_sig($rows[$idx]) !== $sig) {
        tg_send($chat, 'Заявка не найдена — список обновился. Откройте «📩 Заявки» заново.');
        return;
    }
    $r = $rows[$idx];
    $t = '📩 Заявка №' . ($idx + 1) . "\n"
        . '🕒 Время: ' . (isset($r['time']) ? $r['time'] : '') . "\n"
        . '👤 Имя: ' . (isset($r['name']) ? $r['name'] : '') . "\n"
        . '📞 Телефон: ' . bot_lead_phone($r) . "\n";
    if (!empty($r['age'])) $t .= '🎂 Возраст: ' . $r['age'] . "\n";
    if (isset($r['message']) && $r['message'] !== '') $t .= '💬 Сообщение: ' . u_cut($r['message'], 2000) . "\n";
    if (!empty($r['ref'])) $t .= '🔗 Откуда: ' . u_cut($r['ref'], 200) . "\n";
    $t .= '🌐 IP: ' . (isset($r['ip']) ? $r['ip'] : '') . "\n";
    if (!empty($r['ua'])) $t .= '📱 Браузер: ' . u_cut($r['ua'], 150) . "\n";
    if (!empty($r['suspicious'])) $t .= '⚠️ Подозрительная: ' . implode('; ', (array)$r['suspicious']) . "\n";
    tg_btn($chat, $t, [[['text' => '⬅️ К списку', 'callback_data' => 'leads:' . $page]]]);
}
function bot_leads_callback($chat, $data) {
    if ($data === 'leads') { bot_leads_list($chat, 0); return; }
    if (strpos($data, 'leads:') === 0) { bot_leads_list($chat, (int)substr($data, 6)); return; }
    $p = explode(':', $data);
    if (count($p) === 4 && $p[0] === 'lead') bot_lead_view($chat, (int)$p[1], $p[2], (int)$p[3]);
}
