<?php
/* Стена студии. Всё присланное ждёт проверки и не видно никому, пока модератор не одобрит.
   Хранение: data/wall/ (закрыто от веба и не затирается деплоем). */
declare(strict_types=1);
const KEY_HASH = '3e64571fcafce45cc6d7ae489d0462336f8a0b2dc350cf406f0932be1a2d0644';
$DIR = getenv('WALL_DIR') ?: __DIR__ . '/../data/wall';
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');

function out(array $d, int $code = 200): void {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($d, JSON_UNESCAPED_UNICODE);
    exit;
}
function fail(string $m, int $code = 400): void { out(['ok' => false, 'error' => $m], $code); }

if (!is_dir("$DIR/img") && !@mkdir("$DIR/img", 0755, true)) fail('Стена временно недоступна', 500);
if (!is_file("$DIR/.htaccess")) @file_put_contents("$DIR/.htaccess", "<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n");

/* чтение и изменение списка под блокировкой */
function db(string $DIR, callable $fn) {
    $h = fopen("$DIR/lock", 'c');
    flock($h, LOCK_EX);
    $raw = is_file("$DIR/items.json") ? file_get_contents("$DIR/items.json") : '';
    $db = json_decode((string)$raw, true);
    if (!is_array($db)) $db = ['items' => [], 'rate' => []];
    $before = json_encode($db);
    $res = $fn($db);
    if (json_encode($db) !== $before) {
        file_put_contents("$DIR/items.tmp", json_encode($db, JSON_UNESCAPED_UNICODE));
        rename("$DIR/items.tmp", "$DIR/items.json");
    }
    flock($h, LOCK_UN);
    fclose($h);
    return $res;
}
function admin(): bool {
    $k = (string)($_SERVER['HTTP_X_WALL_KEY'] ?? '');
    return $k !== '' && hash_equals(KEY_HASH, hash('sha256', $k));
}
function clean(string $s, int $max, bool $multi = false): string {
    if (!preg_match('//u', $s)) return '';
    $s = preg_replace($multi ? '/[^\P{C}\n]/u' : '/\p{C}/u', '', str_replace("\r", '', $s));
    $s = trim(preg_replace('/\n{3,}/', "\n\n", $s));
    preg_match('/^.{0,' . $max . '}/us', $s, $m);
    return $m[0] ?? '';
}
function pub(array $i): array { return ['id' => $i['id'], 'type' => $i['type'], 'name' => $i['name'], 'text' => $i['text'], 'toy' => $i['toy'], 'img' => $i['img'], 't' => $i['t']]; }

$a = (string)($_GET['a'] ?? '');

if ($a === 'list') {
    $off = max(0, (int)($_GET['offset'] ?? 0));
    out(db($DIR, function (&$db) use ($off) {
        $ok = array_values(array_filter($db['items'], fn($i) => $i['ok']));
        usort($ok, fn($x, $y) => $y['seq'] <=> $x['seq']);
        $wall = array_values(array_filter($ok, fn($i) => $i['type'] !== 'toy'));
        $toys = array_values(array_filter($ok, fn($i) => $i['type'] === 'toy'));
        return ['ok' => true, 'items' => array_map('pub', array_slice($wall, $off, 24)), 'more' => count($wall) > $off + 24,
                'total' => count($wall), 'toys' => array_map('pub', array_slice($toys, 0, 70)), 'toysTotal' => count($toys)];
    }));
}

if ($a === 'img') {
    $id = (string)($_GET['id'] ?? '');
    if (!preg_match('/^[a-f0-9]{24}$/', $id)) fail('Нет такой картинки', 404);
    $item = db($DIR, function (&$db) use ($id) { foreach ($db['items'] as $i) if ($i['id'] === $id) return $i; return null; });
    if (!$item || !$item['img'] || (!$item['ok'] && !admin()) || !is_file("$DIR/img/$id.jpg")) fail('Нет такой картинки', 404);
    header('Content-Type: image/jpeg');
    header($item['ok'] ? 'Cache-Control: public, max-age=3600' : 'Cache-Control: no-store');
    readfile("$DIR/img/$id.jpg");
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Неверный запрос', 405);

if ($a === 'add') {
    if (!empty($_POST['website'])) out(['ok' => true]); // ловушка для ботов
    if (($_POST['consent'] ?? '') !== '1') fail('Нужно согласие на публикацию');
    $type = (string)($_POST['type'] ?? '');
    if (!in_array($type, ['note', 'photo', 'toy', 'bill'], true)) fail('Неизвестный вид записи');
    $name = clean((string)($_POST['name'] ?? ''), 30);
    $text = clean((string)($_POST['text'] ?? ''), $type === 'toy' || $type === 'bill' ? 80 : 300, true);
    if ($name === '') fail('Напишите имя');
    if ($type === 'note' && $text === '') fail('Напишите пару слов');
    if (preg_match('~https?://|www\.|<[a-z/]|\.(ru|com|net|xyz|top)\b~iu', "$name $text")) fail('Ссылки на стену вешать нельзя');
    $toy = max(0, min(11, (int)($_POST['toy'] ?? 0)));
    $jpg = null;
    $f = $_FILES['image'] ?? null;
    if ($type === 'photo') {
        if (!$f || $f['error'] !== UPLOAD_ERR_OK || $f['size'] > 4 * 1024 * 1024) fail('Прикрепите фото до 4 МБ');
        $info = @getimagesize($f['tmp_name']);
        if (!$info || !in_array($info[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP], true) || $info[0] * $info[1] > 12000000) fail('Это фото не подходит');
        if (!function_exists('imagecreatefromstring')) fail('Фото пока не принимаются', 500);
        $src = @imagecreatefromstring((string)file_get_contents($f['tmp_name']));
        if (!$src) fail('Не получилось прочитать фото');
        $k = min(1, 1200 / max($info[0], $info[1]));
        $w = max(1, (int)round($info[0] * $k)); $h = max(1, (int)round($info[1] * $k));
        $dst = imagecreatetruecolor($w, $h);
        imagefill($dst, 0, 0, imagecolorallocate($dst, 255, 255, 255));
        imagecopyresampled($dst, $src, 0, 0, 0, 0, $w, $h, $info[0], $info[1]);
        ob_start(); imagejpeg($dst, null, 82); $jpg = ob_get_clean(); // пересохранение убирает геометки и всё лишнее
    }
    $ip = hash('sha256', 'wall' . ($_SERVER['REMOTE_ADDR'] ?? ''));
    $err = db($DIR, function (&$db) use ($DIR, $ip, $type, $name, $text, $toy, $jpg) {
        $now = time();
        foreach ($db['rate'] as $k => $v) { $db['rate'][$k] = array_values(array_filter($v, fn($t) => $t > $now - 3600)); if (!$db['rate'][$k]) unset($db['rate'][$k]); }
        if (count($db['rate'][$ip] ?? []) >= 8) return 'Слишком много за час. Загляните позже';
        if (count(array_filter($db['items'], fn($i) => !$i['ok'])) >= 200) return 'Очередь на проверку переполнена, загляните позже';
        $id = bin2hex(random_bytes(12));
        if ($jpg !== null && file_put_contents("$DIR/img/$id.jpg", $jpg) === false) return 'Не получилось сохранить фото';
        $seq = 1; foreach ($db['items'] as $i) $seq = max($seq, $i['seq'] + 1);
        $db['items'][] = ['id' => $id, 'seq' => $seq, 'type' => $type, 'name' => $name, 'text' => $text, 'toy' => $toy, 'img' => $jpg !== null, 't' => $now, 'ok' => false];
        $db['rate'][$ip][] = $now;
        return null;
    });
    $err ? fail($err, 429) : out(['ok' => true]);
}

if ($a === 'admin') {
    if (!admin()) { sleep(1); fail('Неверный ключ', 403); }
    $op = (string)($_POST['op'] ?? 'list'); $id = (string)($_POST['id'] ?? '');
    out(db($DIR, function (&$db) use ($DIR, $op, $id) {
        foreach ($db['items'] as $n => $i) {
            if ($i['id'] !== $id) continue;
            if ($op === 'approve') $db['items'][$n]['ok'] = true;
            if ($op === 'hide') $db['items'][$n]['ok'] = false;
            if ($op === 'delete') { @unlink("$DIR/img/$id.jpg"); array_splice($db['items'], $n, 1); }
            break;
        }
        $all = $db['items']; usort($all, fn($x, $y) => $y['seq'] <=> $x['seq']);
        return ['ok' => true, 'items' => array_map(fn($i) => pub($i) + ['ok' => $i['ok']], $all)];
    }));
}
fail('Неверный запрос');
