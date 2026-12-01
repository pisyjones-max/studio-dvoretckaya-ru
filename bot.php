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
        if (!price_owner($chat)) { tg_call('sendMessage', ['chat_id' => $chat, 'text' => 'Менять цены может только администратор (Ольга).']); return; }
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
    prices_ensure();
    $st = store_read('botstate', []);
    $r = tg_call('getUpdates', ['offset' => isset($st['offset']) ? $st['offset'] : 0, 'timeout' => 0, 'limit' => 20, 'allowed_updates' => json_encode(['message', 'callback_query'])]);
    if (empty($r['ok']) || !isset($r['result']) || !is_array($r['result'])) return -1;
    $off = null;
    foreach ($r['result'] as $u) { bot_handle_update($u); $off = $u['update_id'] + 1; }
    if ($off !== null) { $st = store_read('botstate', []); $st['offset'] = $off; store_write('botstate', $st); }
    return count($r['result']);
}

// ---------- Единый абонемент: цены (prices.json) ----------
// Канонические данные живут в data/prices.php (store 'prices'); бот пересобирает
// prices.json на хостинге при каждом изменении. Файл prices.json исключён из
// деплоя, поэтому push не затирает правки бота. Стартовый набор — prices_seed.php.
// Доступ к изменению: cfg('price_owner_chat') (chat_id Ольги). Копия каждого
// изменения уходит в cfg('price_notify_chat') (или всем получателям, если не задан).
function prices_file() { return __DIR__ . '/prices.json'; }
function prices_seed_load() {
    $f = __DIR__ . '/prices_seed.php';
    $d = is_file($f) ? require $f : [];
    return is_array($d) ? $d : [];
}
function prices_publish($d) {
    if (!isset($d['meta']) || !is_array($d['meta'])) $d['meta'] = [];
    $d['meta']['updated'] = date('Y-m-d');
    $json = json_encode($d, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    return @file_put_contents(prices_file(), $json . "\n", LOCK_EX) !== false;
}
function prices_read() {
    $d = store_read('prices', null);
    if (!is_array($d) || empty($d['categories'])) {
        $d = prices_seed_load();
        if (empty($d['categories'])) return [];
        store_write('prices', $d);
        prices_publish($d);
    }
    return $d;
}
function prices_write($d) {
    if (!isset($d['meta']) || !is_array($d['meta'])) $d['meta'] = [];
    $d['meta']['updated'] = date('Y-m-d');
    store_write('prices', $d);
    $json = json_encode($d, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    return @file_put_contents(prices_file(), $json . "\n", LOCK_EX) !== false;
}
// Гарантирует, что на хостинге лежит prices.json новой структуры (вызывается из
// subscribe.php и bot_poll). Сеет из prices_seed.php при первом запуске.
// Как только prices.json стал v2, он принадлежит боту и больше не перезаписывается
// здесь (правки бот публикует сам через prices_write).
function prices_ensure() {
    $live = json_decode((string)@file_get_contents(prices_file()), true);
    $liveV2 = is_array($live) && isset($live['meta']['version']) && (int)$live['meta']['version'] === 2;
    $store = store_read('prices', null);
    if (is_array($store) && !empty($store['categories'])) {
        if (!$liveV2) prices_publish($store);
        return;
    }
    if ($liveV2) { store_write('prices', $live); return; }
    $seed = prices_seed_load();
    if (!empty($seed['categories'])) { store_write('prices', $seed); prices_publish($seed); }
}
function price_admin($chat) {
    return in_array((string)$chat, array_map('strval', store_read('admins', [])), true);
}
function price_owner($chat) {
    $o = cfg('price_owner_chat', '');
    if ($o === '' || $o === null) $o = '1383747941'; // владелец по умолчанию (chat_id Ольги, задан 2026-12-01); config.php переопределяет
    return (string)$chat === (string)$o;
}
function price_notify_copy($actor, $text) {
    $n = cfg('price_notify_chat', '');
    if ($n === '' || $n === null) $n = '1383747941'; // копия владельцу по умолчанию (задан 2026-12-01); config.php переопределяет
    foreach ([(string)$n] as $id) { if ((string)$id !== (string)$actor) tg_send($id, $text); }
}
function price_find_cat($d, $cat) {
    foreach ((isset($d['categories']) ? $d['categories'] : []) as $c) if ($c['id'] === $cat) return $c;
    return null;
}
function price_find_tar($d, $cat, $tar) {
    $c = price_find_cat($d, $cat);
    if (!$c) return null;
    foreach ($c['tariffs'] as $t) if ($t['id'] === $tar) return $t;
    return null;
}
function price_per($t) { return ($t['lessons'] > 0) ? (int)round($t['price'] / $t['lessons']) : (int)$t['price']; }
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
    $d = prices_read();
    $eff = isset($d['meta']['effective_from']) ? $d['meta']['effective_from'] : '—';
    $lines = ['💰 Единый абонемент ' . (isset($d['meta']['academic_year']) ? $d['meta']['academic_year'] : ''),
              'Действует с: ' . $eff, '', 'Выберите, что изменить:'];
    $btns = [];
    foreach ($d['categories'] as $c) {
        $btns[] = [['text' => $c['name'] . ' ' . $c['age'], 'callback_data' => 'pr:cat:' . $c['id']]];
    }
    $btns[] = [['text' => '👨‍👩‍👧 Семейный абонемент', 'callback_data' => 'pr:family']];
    $btns[] = [['text' => '% Скидка за продление', 'callback_data' => 'pr:discount'], ['text' => '📅 Дата действия', 'callback_data' => 'pr:date']];
    $btns[] = [['text' => '🔄 Пересобрать prices.json', 'callback_data' => 'pr:rebuild']];
    tg_btn($chat, implode("\n", $lines), $btns);
}
function bot_price_category_menu($chat, $cat) {
    $d = prices_read();
    $c = price_find_cat($d, $cat);
    if (!$c) { tg_send($chat, 'Категория не найдена. Начните заново: «Цены».'); return; }
    $lines = ['💰 ' . $c['name'] . ' ' . $c['age'] . ' · ' . $c['duration'], ''];
    $btns = [];
    foreach ($c['tariffs'] as $t) {
        $per = price_per($t);
        $lines[] = $t['name'] . ' — ' . $t['price'] . ' ₽' . ($t['lessons'] > 1 ? ' (' . $per . ' ₽/зан)' : '');
        $btns[] = [['text' => $t['name'] . ' — ' . $t['price'] . ' ₽', 'callback_data' => 'pr:set:' . $cat . ':' . $t['id']]];
    }
    $lines[] = '';
    $lines[] = 'Нажмите тариф, чтобы изменить цену. Цена за занятие считается автоматически.';
    $btns[] = [['text' => '⬅️ Назад', 'callback_data' => 'pr:menu']];
    tg_btn($chat, implode("\n", $lines), $btns);
}
function bot_price_callback($chat, $data) {
    if ($data === 'prno') { price_state_clear($chat); tg_send($chat, 'Изменение отменено.'); return; }
    if ($data === 'pryes') { bot_price_apply($chat); return; }
    if ($data === 'pr:menu') { price_state_clear($chat); bot_prices_menu($chat); return; }
    if ($data === 'pr:rebuild') {
        $d = prices_read();
        if (prices_publish($d)) tg_send($chat, '🔄 prices.json пересобран на хостинге. Цены на сайте обновлены.');
        else tg_send($chat, 'Не удалось записать prices.json — проверьте права на файл на хостинге.');
        return;
    }
    if (strpos($data, 'pr:cat:') === 0) { price_state_clear($chat); bot_price_category_menu($chat, substr($data, 7)); return; }
    if (strpos($data, 'pr:set:') === 0) {
        $p = explode(':', substr($data, 7));
        if (count($p) !== 2) return;
        $d = prices_read(); $t = price_find_tar($d, $p[0], $p[1]);
        if (!$t) return;
        price_state_set($chat, ['step' => 'input', 'kind' => 'tariff', 'cat' => $p[0], 'tar' => $p[1]]);
        tg_send($chat, $t['name'] . ' (' . price_find_cat($d, $p[0])['name'] . ")\nТекущая цена: " . $t['price'] . " ₽\nВведите новую цену цифрами (например, 4400). Отмена — «Отмена».");
        return;
    }
    if ($data === 'pr:family') {
        $d = prices_read(); $cur = isset($d['family']['price']) ? (int)$d['family']['price'] : 0;
        price_state_set($chat, ['step' => 'input', 'kind' => 'family']);
        tg_send($chat, "👨‍👩‍👧 Семейный абонемент\nТекущая цена: $cur ₽\nВведите новую цену цифрами. Отмена — «Отмена».");
        return;
    }
    if ($data === 'pr:discount') {
        $d = prices_read(); $cur = isset($d['discount']['percent']) ? (int)$d['discount']['percent'] : 0;
        price_state_set($chat, ['step' => 'input', 'kind' => 'discount']);
        tg_send($chat, "% Скидка за продление\nТекущий процент: $cur%\nВведите новый процент (0–100). Отмена — «Отмена».");
        return;
    }
    if ($data === 'pr:date') {
        $d = prices_read(); $cur = isset($d['meta']['effective_from']) ? $d['meta']['effective_from'] : '—';
        price_state_set($chat, ['step' => 'input', 'kind' => 'date']);
        tg_send($chat, "📅 Дата действия новых цен\nСейчас: $cur\nВведите дату в формате ГГГГ-ММ-ДД (например, 2027-01-01). Отмена — «Отмена».");
        return;
    }
}
function bot_price_apply($chat) {
    $s = price_state_get($chat);
    if (!$s || (isset($s['step']) ? $s['step'] : '') !== 'confirm' || !isset($s['kind'], $s['val'])) {
        tg_send($chat, 'Нет ожидающего изменения. Начните заново: «Цены».');
        return;
    }
    $d = prices_read();
    $kind = $s['kind']; $val = $s['val'];
    $label = ''; $old = ''; $new = ''; $extra = '';
    if ($kind === 'tariff') {
        $c = price_find_cat($d, $s['cat']); $t = price_find_tar($d, $s['cat'], $s['tar']);
        if (!$c || !$t) { tg_send($chat, 'Тариф не найден. Начните заново: «Цены».'); price_state_clear($chat); return; }
        $label = $c['name'] . ' · ' . $t['name'];
        $old = (string)$t['price']; $new = (string)$val;
        foreach ($d['categories'] as &$cc) { if ($cc['id'] === $s['cat']) { foreach ($cc['tariffs'] as &$tt) { if ($tt['id'] === $s['tar']) { $tt['price'] = (int)$val; } } } } unset($cc, $tt);
        $extra = 'Цена за занятие: ' . price_per(['price' => (int)$val, 'lessons' => $t['lessons']]) . ' ₽';
    } elseif ($kind === 'family') {
        $label = 'Семейный абонемент';
        $old = (string)(isset($d['family']['price']) ? $d['family']['price'] : 0); $new = (string)$val;
        $d['family']['price'] = (int)$val;
    } elseif ($kind === 'discount') {
        $label = 'Скидка за продление';
        $old = (isset($d['discount']['percent']) ? $d['discount']['percent'] : 0) . '%'; $new = $val . '%';
        $d['discount']['percent'] = (int)$val;
    } elseif ($kind === 'date') {
        $label = 'Дата действия цен';
        $old = isset($d['meta']['effective_from']) ? $d['meta']['effective_from'] : '—'; $new = $val;
        $d['meta']['effective_from'] = $val;
    } else { tg_send($chat, 'Неизвестный тип изменения.'); price_state_clear($chat); return; }

    if (!prices_write($d)) { tg_send($chat, 'Не удалось записать prices.json — проверьте права на файл на хостинге.'); return; }
    price_state_clear($chat);
    $msg = "✅ $label\nБыло: $old → Стало: $new" . ($extra ? "\n$extra" : '') . "\nЦена на сайте обновлена (действует с " . (isset($d['meta']['effective_from']) ? $d['meta']['effective_from'] : '—') . ").";
    tg_send($chat, $msg);
    price_notify_copy($chat, "🔔 Изменение цен на сайте\n" . $msg);
}
function bot_price_text($chat, $text) {
    if (preg_match('~^(?:/cancel|отмена)$~ui', $text)) {
        if (price_state_get($chat)) { price_state_clear($chat); tg_send($chat, 'Изменение отменено.'); }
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
    if ($step === 'confirm') { tg_send($chat, 'Нажмите «Да, записать» или «Нет» под сообщением с подтверждением.'); return; }
    if ($step !== 'input') return;
    $kind = isset($s['kind']) ? $s['kind'] : '';
    $d = prices_read();

    if ($kind === 'tariff' || $kind === 'family') {
        if (!preg_match('~^\d{1,7}$~', $text) || (int)$text <= 0) {
            tg_send($chat, 'Нужно ввести только цифры, например 4400. Отмена — «Отмена».');
            return;
        }
        $val = (int)$text;
        if ($kind === 'tariff') {
            $t = price_find_tar($d, $s['cat'], $s['tar']); $c = price_find_cat($d, $s['cat']);
            if (!$t || !$c) { price_state_clear($chat); tg_send($chat, 'Тариф не найден. Начните заново: «Цены».'); return; }
            $label = $c['name'] . ' · ' . $t['name']; $cur = (string)$t['price'];
            $extra = "\nЦена за занятие станет: " . price_per(['price' => $val, 'lessons' => $t['lessons']]) . ' ₽';
        } else {
            $label = 'Семейный абонемент'; $cur = (string)(isset($d['family']['price']) ? $d['family']['price'] : 0); $extra = '';
        }
        price_state_set($chat, ['step' => 'confirm', 'kind' => $kind, 'cat' => isset($s['cat']) ? $s['cat'] : '', 'tar' => isset($s['tar']) ? $s['tar'] : '', 'val' => $val]);
        tg_btn($chat, $label . "\nБыло: $cur ₽\nСтанет: $val ₽" . $extra . "\n\nЗаписать?", [
            [['text' => '✅ Да, записать', 'callback_data' => 'pryes'], ['text' => '✖ Нет', 'callback_data' => 'prno']],
        ]);
        return;
    }
    if ($kind === 'discount') {
        if (!preg_match('~^\d{1,3}$~', $text) || (int)$text > 100) {
            tg_send($chat, 'Введите процент от 0 до 100, например 5. Отмена — «Отмена».');
            return;
        }
        $val = (int)$text; $cur = isset($d['discount']['percent']) ? (int)$d['discount']['percent'] : 0;
        price_state_set($chat, ['step' => 'confirm', 'kind' => 'discount', 'val' => $val]);
        tg_btn($chat, "Скидка за продление\nБыло: $cur%\nСтанет: $val%\n\nЗаписать?", [
            [['text' => '✅ Да, записать', 'callback_data' => 'pryes'], ['text' => '✖ Нет', 'callback_data' => 'prno']],
        ]);
        return;
    }
    if ($kind === 'date') {
        if (!preg_match('~^(\d{4})-(\d{2})-(\d{2})$~', $text, $m) || !checkdate((int)$m[2], (int)$m[3], (int)$m[1])) {
            tg_send($chat, 'Введите корректную дату в формате ГГГГ-ММ-ДД, например 2027-01-01. Отмена — «Отмена».');
            return;
        }
        $cur = isset($d['meta']['effective_from']) ? $d['meta']['effective_from'] : '—';
        price_state_set($chat, ['step' => 'confirm', 'kind' => 'date', 'val' => $text]);
        tg_btn($chat, "Дата действия цен\nБыло: $cur\nСтанет: $text\n\nЗаписать?", [
            [['text' => '✅ Да, записать', 'callback_data' => 'pryes'], ['text' => '✖ Нет', 'callback_data' => 'prno']],
        ]);
        return;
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
    if (price_owner($chat)) { bot_price_text($chat, $t); return; }
    if (preg_match('~^(?:цены|/ceny|/prices)(?:@\w+)?$~ui', $t)) {
        tg_send($chat, 'Менять цены может только администратор (Ольга).');
    }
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
function bot_lead_category($r) {
    $cat = isset($r['category']) ? $r['category'] : '';
    $tar = isset($r['tariff']) ? $r['tariff'] : '';
    if ($cat === '') return '';
    $seed = prices_seed_load();
    $cn = $cat; $tn = $tar;
    foreach ((isset($seed['categories']) ? $seed['categories'] : []) as $c) {
        if ($c['id'] === $cat) { $cn = $c['name'] . ' ' . $c['age'];
            foreach ($c['tariffs'] as $t) if ($t['id'] === $tar) { $tn = $t['name']; break; }
            break;
        }
    }
    return $cn . ($tar !== '' ? ' · ' . $tn : '');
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
    $cat = bot_lead_category($r);
    if ($cat !== '') $t .= '🎯 Категория/тариф: ' . $cat . "\n";
    if (!empty($r['rules_consent'])) $t .= "✅ Правила единого абонемента: приняты\n";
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