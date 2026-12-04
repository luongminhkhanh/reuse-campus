// Kiểm thử giao diện tự động (E2E) các ca M-01 … M-09 trong docs/TEST-REPORT.md.
// Chạy: npm run test:ui
// - Điều khiển trình duyệt Microsoft Edge có sẵn trên máy bằng playwright-core.
// - Server chạy với CSDL tạm (dữ liệu mẫu), không ảnh hưởng data/reuse.db.
// - Ảnh chụp lưu ở docs/evidence/, kết quả ở docs/evidence/ui-results.json.

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { chromium, devices } = require('playwright-core');

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'reuse-ui-'));
process.env.DB_PATH = path.join(TMP, 'ui.db');
process.env.UPLOAD_DIR = path.join(TMP, 'uploads');

const app = require('../../server');
const { db } = require('../../db');

const OUT = path.join(__dirname, '..', '..', 'docs', 'evidence');
fs.mkdirSync(OUT, { recursive: true });

const CHANNEL = process.env.BROWSER_CHANNEL || 'msedge';
const DESKTOP = { viewport: { width: 1366, height: 860 }, locale: 'vi-VN' };

let base, server, browser;
let currentCase = 'chuẩn bị';
const results = [];
const consoleErrors = [];
const alerts = [];
// Lỗi 404 có chủ đích: khách mở tin đã bị ẩn (M-05) → API trả 404 đúng thiết kế
const isExpectedError = (e) => e.case === 'M-05' && e.text.includes('404') && e.page.includes('listing.html?id=4');

/* ---------- Tiện ích ---------- */

function check(condition, message) {
  if (!condition) throw new Error(message);
}

async function shot(page, name, options = {}) {
  const file = `${name}.jpg`;
  await page.screenshot({ path: path.join(OUT, file), type: 'jpeg', quality: 82, ...options });
  return file;
}

async function newPage(contextOptions = DESKTOP) {
  const context = await browser.newContext(contextOptions);
  const page = await context.newPage();
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push({ case: currentCase, page: page.url(), text: msg.text() });
  });
  page.on('pageerror', (err) => consoleErrors.push({ case: currentCase, page: page.url(), text: err.message }));
  page.on('dialog', (d) => {
    if (d.type() === 'alert') alerts.push(d.message());
    d.accept();
  });
  return page;
}

async function login(email, password = '123456', contextOptions) {
  const page = await newPage(contextOptions);
  await page.goto(`${base}/auth.html`);
  await page.fill('#login-form input[name=email]', email);
  await page.fill('#login-form input[name=password]', password);
  await page.click('#login-form button[type=submit]');
  await page.waitForURL((u) => !u.pathname.startsWith('/auth'));
  return page;
}

async function register(name, email) {
  const page = await newPage();
  await page.goto(`${base}/auth.html#register`);
  await page.fill('#register-form input[name=name]', name);
  await page.fill('#register-form input[name=email]', email);
  await page.fill('#register-form input[name=password]', '123456');
  await page.click('#register-form button[type=submit]');
  await page.waitForURL((u) => !u.pathname.startsWith('/auth'));
  return page;
}

async function waitResults(page) {
  await page.waitForFunction(() => {
    const t = document.querySelector('#result-count')?.textContent || '';
    return t && !t.startsWith('Đang');
  });
}

async function cardPrices(page) {
  const texts = await page.$$eval('#results .card .price', (els) => els.map((e) => e.textContent.trim()));
  return texts.map((t) => Number(t.replace(/[^\d]/g, '')) || 0);
}

async function noHorizontalScroll(page) {
  return page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
}

const listing = (id) => db.prepare('SELECT * FROM listings WHERE id = ?').get(id);

async function runCase(id, title, fn) {
  const t0 = Date.now();
  const shots = [];
  currentCase = id;
  try {
    const notes = await fn(shots);
    results.push({ id, title, result: 'Đạt', notes: notes || '', shots, ms: Date.now() - t0 });
    console.log(`✔ ${id} ${title}`);
  } catch (err) {
    results.push({ id, title, result: 'Không đạt', notes: err.message.split('\n')[0], shots, ms: Date.now() - t0 });
    console.log(`✘ ${id} ${title}\n    ${err.message.split('\n')[0]}`);
  }
}

/* ---------- Các ca kiểm thử ---------- */

async function main() {
  server = app.listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch({ channel: CHANNEL });
  const version = browser.version();

  // Ảnh mẫu để đăng tin: chụp một khối màu do trình duyệt vẽ
  const imgPath = path.join(TMP, 'sach.png');
  {
    const p = await newPage();
    await p.setContent(`<div id="a" style="width:480px;height:360px;display:grid;place-items:center;
      font:600 64px system-ui;color:#fff;background:linear-gradient(135deg,#831843,#e11d48)">📘 CTDL&GT</div>`);
    await p.locator('#a').screenshot({ path: imgPath });
    await p.context().close();
  }

  let chi;

  await runCase('M-01', 'Lọc theo khoảng giá, sắp xếp và danh mục trên trang chủ', async (shots) => {
    const p = await newPage();
    await p.goto(base + '/');
    await waitResults(p);
    shots.push(await shot(p, 'M-01a-trang-chu'));

    await p.click('#price-presets .chip:has-text("Dưới 100k")');
    await p.waitForFunction(() => location.search.includes('max=100000'));
    await waitResults(p);
    let prices = await cardPrices(p);
    check(prices.length > 0, 'Không có kết quả dưới 100k');
    check(prices.every((x) => x <= 100000), `Có giá vượt 100k: ${prices}`);

    await p.selectOption('#search-form select[name=sort]', 'price_desc');
    await p.waitForFunction(() => location.search.includes('sort=price_desc'));
    await waitResults(p);
    prices = await cardPrices(p);
    check(prices.join() === [...prices].sort((a, b) => b - a).join(), `Chưa sắp xếp giảm dần: ${prices}`);

    await p.click('#cat-chips .chip[data-cat="sach"]');
    await p.waitForFunction(() => location.search.includes('category=sach'));
    await waitResults(p);
    const cards = await p.locator('#results .card').count();
    const expected = db.prepare("SELECT COUNT(*) AS c FROM listings WHERE status='active' AND category='sach' AND price <= 100000").get().c;
    check(cards === expected, `Hiện ${cards} tin, CSDL có ${expected}`);
    check(await p.locator('#cat-chips .chip.active[data-cat="sach"]').count() === 1, 'Chip danh mục không được đánh dấu');
    shots.push(await shot(p, 'M-01b-loc-sach-duoi-100k', { fullPage: true }));
    const url = new URL(p.url());
    await p.context().close();
    return `URL: ${url.search}; ${cards} tin, khớp CSDL; giá ≤ 100.000 và giảm dần`;
  });

  await runCase('M-02', 'Đăng tin bán có ảnh', async (shots) => {
    chi = await login('chi@sv.edu.vn');
    await chi.goto(base + '/post.html');
    await chi.fill('#post-form input[name=title]', 'Giáo trình Cấu trúc dữ liệu và giải thuật');
    await chi.selectOption('#post-form select[name=category]', 'sach');
    await chi.selectOption('#post-form select[name=item_condition]', 'like_new');
    await chi.fill('#post-form input[name=price]', '70000');
    await chi.fill('#post-form input[name=location]', 'Hòa Lạc');
    await chi.fill('#post-form textarea[name=description]', 'Sách học kỳ 3, còn mới, không ghi chú.');
    await chi.setInputFiles('#post-form input[name=image]', imgPath);
    await chi.waitForSelector('#preview:not(.hidden)');
    shots.push(await shot(chi, 'M-02a-form-dang-tin', { fullPage: true }));

    await chi.click('#submit-btn');
    await chi.waitForURL(/listing\.html\?id=\d+&new=1/);
    await chi.waitForSelector('.detail h1');
    await chi.waitForFunction(() => {
      const img = document.querySelector('.detail-media img');
      return img && img.complete && img.naturalWidth > 0;
    });
    const notice = await chi.textContent('.panel.notice');
    check(notice.includes('Đăng tin thành công'), 'Không thấy thông báo đăng tin thành công');
    shots.push(await shot(chi, 'M-02b-chi-tiet-tin-moi', { fullPage: true }));
    const id = new URL(chi.url()).searchParams.get('id');
    const row = listing(Number(id));
    check(row.price === 70000 && row.image, 'Dữ liệu lưu không đúng');
    return `Tin #${id} lưu giá 70.000 đ, ảnh ${row.image} hiển thị được`;
  });

  await runCase('M-03', 'Gửi đề xuất trao đổi và chủ tin đồng ý đổi', async (shots) => {
    // Chi đem máy tính Casio (#9) đổi bàn phím của An (#3); Bình đã có đề xuất đang chờ cho #3 (dữ liệu mẫu)
    await chi.goto(base + '/listing.html?id=3');
    await chi.waitForSelector('#offer-form');
    await chi.selectOption('#offer-form select[name=offered_listing_id]', '9');
    await chi.fill('#offer-form textarea[name=message]', 'Mình đổi Casio fx-580VN X lấy bàn phím nhé.');
    shots.push(await shot(chi, 'M-03a-gui-de-xuat', { fullPage: true }));
    await chi.click('#offer-form button[type=submit]');
    await chi.waitForSelector('text=Đề xuất của bạn');

    const an = await login('an@sv.edu.vn');
    await an.goto(base + '/me.html#incoming');
    await an.waitForSelector('[data-action=accept]');
    check(await an.locator('.offer').count() >= 2, 'An không thấy đủ 2 đề xuất');
    shots.push(await shot(an, 'M-03b-de-xuat-nhan-duoc', { fullPage: true }));

    await an.locator('.offer', { hasText: 'Lê Minh Chi' }).locator('[data-action=accept]').click();
    await an.waitForSelector('.offer:has-text("Lê Minh Chi") .badge.o-accepted');
    const t = listing(3), o = listing(9);
    const binhOffer = db.prepare('SELECT status FROM offers WHERE id = 1').get().status;
    check(t.status === 'done' && t.partner_id === 4, 'Tin #3 chưa chuyển đã giao dịch với Chi');
    check(o.status === 'done' && o.partner_id === 2, 'Tin #9 chưa chuyển đã giao dịch với An');
    check(binhOffer === 'rejected', `Đề xuất của Bình phải bị từ chối, đang là ${binhOffer}`);
    shots.push(await shot(an, 'M-03c-sau-khi-dong-y', { fullPage: true }));

    await an.goto(base + '/listing.html?id=3');
    await an.waitForSelector('text=Món đồ đã được giao dịch');
    shots.push(await shot(an, 'M-03d-tin-da-giao-dich'));
    await an.context().close();
    return 'Tin #3 và #9 → đã giao dịch; đề xuất cạnh tranh của Bình tự chuyển "Bị từ chối"';
  });

  await runCase('M-04', 'Đánh giá người cùng giao dịch', async (shots) => {
    const an = await login('an@sv.edu.vn');
    await an.goto(base + '/me.html#reviews');
    const form = an.locator('.review-form').first();
    await form.waitFor();
    const reviewee = await form.locator('.review-head b').textContent();
    await form.locator('label[title="5 sao"]').click();
    await form.locator('textarea[name=comment]').fill('Đổi đồ nhanh gọn, đúng hẹn.');
    shots.push(await shot(an, 'M-04a-form-danh-gia', { fullPage: true }));
    await form.locator('button[type=submit]').click();
    await an.waitForSelector('.toast:has-text("Cảm ơn")');

    await an.goto(base + '/user.html?id=4');
    await an.waitForSelector('text=Đổi đồ nhanh gọn, đúng hẹn.');
    const score = (await an.textContent('.rating-box .score')).trim();
    const r = db.prepare('SELECT ROUND(AVG(rating),1) AS avg, COUNT(*) AS c FROM reviews WHERE reviewee_id = 4').get();
    check(Number(score) === r.avg, `Điểm hiển thị ${score} khác CSDL ${r.avg}`);
    shots.push(await shot(an, 'M-04b-ho-so-sau-danh-gia', { fullPage: true }));
    await an.context().close();
    return `Đánh giá ${reviewee} 5 sao; hồ sơ hiện ${score} (${r.c} đánh giá), khớp CSDL`;
  });

  await runCase('M-05', 'Ba tài khoản báo cáo thì tin tự ẩn', async (shots) => {
    // Bình đã báo cáo tin #4 trong dữ liệu mẫu; thêm Chi và một tài khoản mới
    await chi.goto(base + '/listing.html?id=4');
    await chi.click('details.report summary');
    await chi.selectOption('#report-form select[name=reason]', 'fake');
    await chi.fill('#report-form textarea[name=details]', 'Giá quá rẻ, đòi chuyển khoản trước.');
    shots.push(await shot(chi, 'M-05a-form-bao-cao', { fullPage: true }));
    await chi.click('#report-form button[type=submit]');
    await chi.waitForSelector('text=Bạn đã báo cáo tin này');
    check(listing(4).status === 'active', 'Mới 2 báo cáo mà tin đã ẩn');

    const dung = await register('Phạm Dũng', 'dung@sv.edu.vn');
    await dung.goto(base + '/listing.html?id=4');
    await dung.click('details.report summary');
    await dung.selectOption('#report-form select[name=reason]', 'spam');
    await dung.click('#report-form button[type=submit]');
    await dung.waitForSelector('.toast:has-text("tạm ẩn")');
    check(listing(4).status === 'hidden', 'Tin chưa bị ẩn sau 3 báo cáo');
    await dung.context().close();

    const guest = await newPage();
    await guest.goto(base + '/');
    await waitResults(guest);
    check(await guest.locator('a.card[href="/listing.html?id=4"]').count() === 0, 'Tin #4 vẫn còn trên trang chủ');
    await guest.goto(base + '/listing.html?id=4');
    await guest.waitForSelector('text=đã bị ẩn');
    shots.push(await shot(guest, 'M-05b-khach-xem-tin-bi-an'));
    await guest.context().close();
    return 'Báo cáo thứ 3 → tin #4 ẩn khỏi trang chủ; khách mở link thấy "đã bị ẩn"';
  });

  await runCase('M-06', 'Quản trị viên bỏ qua báo cáo, tin hiện lại', async (shots) => {
    const admin = await login('admin@reusecampus.vn', 'admin123');
    await admin.goto(base + '/admin.html');
    const btn = admin.locator('[data-action=dismiss][data-id="4"]');
    await btn.waitFor();
    shots.push(await shot(admin, 'M-06a-trang-kiem-duyet', { fullPage: true }));
    await btn.click();
    await admin.waitForSelector('.toast:has-text("Đã xử lý")');
    check(listing(4).status === 'active', 'Tin #4 chưa hiện lại');
    await admin.context().close();

    const guest = await newPage();
    await guest.goto(base + '/');
    await waitResults(guest);
    check(await guest.locator('a.card[href="/listing.html?id=4"]').count() === 1, 'Tin #4 chưa có lại trên trang chủ');
    await guest.context().close();
    return 'Sau khi bỏ qua: báo cáo chuyển "Đã bỏ qua", tin #4 hiện lại trên trang chủ';
  });

  await runCase('M-07', 'Tiêu đề chứa mã HTML/JS không được thực thi (XSS)', async (shots) => {
    const payload = '<img src=x onerror=alert("XSS")>';
    const before = alerts.length;
    await chi.goto(base + '/post.html');
    await chi.click('label[for=t-give]');
    await chi.fill('#post-form input[name=title]', payload);
    await chi.selectOption('#post-form select[name=category]', 'khac');
    await chi.click('#submit-btn');
    await chi.waitForURL(/listing\.html\?id=\d+/);
    await chi.waitForSelector('.detail h1');
    const h1 = await chi.textContent('.detail h1');
    check(h1 === payload, 'Tiêu đề không hiển thị đúng dạng chữ');
    check(await chi.locator('.detail h1 img').count() === 0, 'Thẻ <img> bị chèn vào trang');
    await chi.goto(base + '/');
    await waitResults(chi);
    await chi.waitForTimeout(300);
    check(alerts.length === before, `Có hộp thoại alert bật lên: ${alerts.slice(before)}`);
    shots.push(await shot(chi, 'M-07-xss-hien-dang-chu'));
    await chi.context().close();
    return 'Tiêu đề hiện nguyên văn ở trang chi tiết và trang chủ; không có alert nào';
  });

  await runCase('M-08', 'Giao diện điện thoại (giả lập iPhone 13, 390×844)', async (shots) => {
    const mobile = { ...devices['iPhone 13'], locale: 'vi-VN' };
    const p = await newPage(mobile);
    await p.goto(base + '/');
    await waitResults(p);
    check(await noHorizontalScroll(p), 'Trang chủ bị tràn ngang');
    check(await p.isVisible('.menu-toggle'), 'Không thấy nút menu ☰');
    check(!(await p.isVisible('.nav')), 'Menu đang mở sẵn');
    shots.push(await shot(p, 'M-08a-mobile-trang-chu'));
    await p.click('.menu-toggle');
    await p.waitForSelector('.nav.open');
    // Menu đè lên hero: nền phải đặc để chữ phía sau không lộ ra (lỗi B-05)
    const navAlpha = await p.$eval('.nav', (el) => {
      const m = getComputedStyle(el).backgroundColor.match(/rgba?\(([^)]+)\)/);
      const parts = m ? m[1].split(',').map(Number) : [];
      return parts.length === 4 ? parts[3] : 1;
    });
    check(navAlpha >= 0.98, `Nền menu ☰ còn trong suốt (alpha ${navAlpha}), chữ phía sau bị lộ`);
    shots.push(await shot(p, 'M-08b-mobile-menu'));
    await p.context().close();

    const m = await login('binh@sv.edu.vn', '123456', mobile);
    const pages = ['/post.html', '/listing.html?id=5', '/me.html', '/user.html?id=3'];
    for (const url of pages) {
      await m.goto(base + url);
      await m.waitForLoadState('networkidle');
      check(await noHorizontalScroll(m), `Tràn ngang ở ${url}`);
    }
    await m.goto(base + '/post.html');
    const h = (await m.locator('#submit-btn').boundingBox()).height;
    check(h >= 44, `Nút "Đăng tin" chỉ cao ${h}px (< 44px)`);
    shots.push(await shot(m, 'M-08c-mobile-dang-tin', { fullPage: true }));
    await m.goto(base + '/listing.html?id=5');
    await m.waitForSelector('.detail h1');
    shots.push(await shot(m, 'M-08d-mobile-chi-tiet', { fullPage: true }));
    await m.context().close();
    return `Không tràn ngang ở 5 trang; menu ☰ mở được; nút chính cao ${Math.round(h)}px`;
  });

  await runCase('M-09', 'Dùng phím Tab: mọi phần tử được focus đều có vòng focus', async (shots) => {
    const p = await newPage();
    await p.goto(base + '/');
    await waitResults(p);
    const visited = [];
    for (let i = 0; i < 14; i++) {
      await p.keyboard.press('Tab');
      await p.waitForTimeout(300); // chờ hiệu ứng chuyển (120–260ms) chạy xong rồi mới đọc kiểu
      const info = await p.evaluate(() => {
        const el = document.activeElement;
        const cs = getComputedStyle(el);
        const isField = ['INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName);
        // Không chỉ kiểm tra "có box-shadow" vì nút luôn có bóng trang trí:
        // phải có đúng vòng focus màu #831843 (rgb 131,24,67), hoặc viền + quầng hồng của ô nhập
        const ring = cs.boxShadow.includes('rgb(131, 24, 67)')
          || (isField && cs.boxShadow.includes('rgba(225, 29, 72') && cs.borderColor === 'rgb(225, 29, 72)')
          || (cs.outlineStyle !== 'none' && cs.outlineWidth !== '0px');
        return {
          label: (el.getAttribute('aria-label') || el.textContent || el.getAttribute('placeholder') || el.name || el.tagName).trim().slice(0, 24),
          ring,
        };
      });
      visited.push(info);
      if (i === 3) shots.push(await shot(p, 'M-09-vong-focus-ban-phim'));
    }
    const missing = visited.filter((v) => !v.ring);
    check(missing.length === 0, `Không thấy vòng focus ở: ${missing.map((v) => v.label).join(', ')}`);
    await p.context().close();
    return `14 lần Tab, cả 14 phần tử có vòng focus (${visited.slice(0, 5).map((v) => v.label).join(' → ')} …)`;
  });

  await browser.close();
  return version;
}

main()
  .then((version) => {
    const passed = results.filter((r) => r.result === 'Đạt').length;
    const unexpected = consoleErrors.filter((e) => !isExpectedError(e));
    const expected = consoleErrors.filter(isExpectedError);
    const summary = {
      date: new Date().toISOString(),
      browser: `${CHANNEL} ${version}`,
      node: process.version,
      passed,
      total: results.length,
      consoleErrorsUnexpected: unexpected,
      consoleErrorsExpected: expected,
      results,
    };
    fs.writeFileSync(path.join(OUT, 'ui-results.json'), JSON.stringify(summary, null, 2));
    console.log(`\n${passed}/${results.length} ca đạt · ${CHANNEL} ${version}`);
    console.log(`Lỗi console ngoài dự kiến: ${unexpected.length} · 404 có chủ đích (tin bị ẩn): ${expected.length}`);
    for (const e of unexpected) console.log(`  [${e.case}] ${e.page} → ${e.text}`);
    process.exitCode = passed === results.length && !unexpected.length ? 0 : 1;
  })
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (browser?.isConnected()) await browser.close();
    server?.close();
    db.close();
    fs.rmSync(TMP, { recursive: true, force: true });
  });
