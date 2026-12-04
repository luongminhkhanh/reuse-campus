// Kiểm thử API tự động: chạy bằng `npm test`.
// Dùng CSDL tạm (có dữ liệu mẫu từ seed.js), không ảnh hưởng data/reuse.db.
//
// Dữ liệu mẫu (id): users 1=admin, 2=An, 3=Bình, 4=Chi
// listings 1-4 của An (3 = bàn phím "trao đổi", 4 = tin iPhone nghi lừa đảo),
// 5-8 của Bình (7 = tai nghe "trao đổi"), 9-12 của Chi (12 = nồi cơm đã giao dịch với An)
// offer 1: Bình đem tin 7 đổi tin 3 của An (đang chờ) ; report 1: Bình báo cáo tin 4

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'reuse-test-'));
process.env.DB_PATH = path.join(TMP, 'test.db');
process.env.UPLOAD_DIR = path.join(TMP, 'uploads');

const app = require('../server');
const { db } = require('../db');

let server;
let base;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  server.close();
  db.close();
  fs.rmSync(TMP, { recursive: true, force: true });
});

// Trình duyệt giả lập: tự giữ cookie phiên đăng nhập
function client() {
  let cookie = '';
  return async function call(method, url, body) {
    const headers = {};
    if (cookie) headers.cookie = cookie;
    let payload;
    if (body instanceof FormData) payload = body;
    else if (body !== undefined) {
      headers['content-type'] = 'application/json';
      payload = JSON.stringify(body);
    }
    const res = await fetch(base + url, { method, headers, body: payload });
    const setCookie = res.headers.getSetCookie();
    if (setCookie.length) cookie = setCookie.map((c) => c.split(';')[0]).join('; ');
    const data = await res.json().catch(() => null);
    return { status: res.status, data };
  };
}

async function loginAs(email, password = '123456') {
  const call = client();
  const r = await call('POST', '/api/auth/login', { email, password });
  assert.equal(r.status, 200, `đăng nhập ${email}`);
  return call;
}

const guest = () => client();
const listing = (id) => db.prepare('SELECT * FROM listings WHERE id = ?').get(id);

/* ============ Tài khoản ============ */

test('TC-01 Đăng ký tài khoản mới và tự đăng nhập', async () => {
  const call = client();
  const r = await call('POST', '/api/auth/register', { name: 'Sinh Viên Test', email: 'Test@SV.edu.vn', password: 'matkhau1' });
  assert.equal(r.status, 201);
  assert.equal(r.data.user.email, 'test@sv.edu.vn', 'email được chuẩn hoá chữ thường');
  const me = await call('GET', '/api/auth/me');
  assert.equal(me.data.user.name, 'Sinh Viên Test');
});

test('TC-02 Không cho đăng ký trùng email', async () => {
  const r = await guest()('POST', '/api/auth/register', { name: 'Ai Đó', email: 'an@sv.edu.vn', password: '123456' });
  assert.equal(r.status, 409);
});

test('TC-03 Kiểm tra dữ liệu đăng ký (mật khẩu ngắn, email sai)', async () => {
  const call = guest();
  assert.equal((await call('POST', '/api/auth/register', { name: 'Ai Đó', email: 'x@y.vn', password: '123' })).status, 400);
  assert.equal((await call('POST', '/api/auth/register', { name: 'Ai Đó', email: 'khong-phai-email', password: '123456' })).status, 400);
});

test('TC-04 Đăng nhập sai mật khẩu bị từ chối; mật khẩu không lưu dạng rõ', async () => {
  const r = await guest()('POST', '/api/auth/login', { email: 'an@sv.edu.vn', password: 'sai-mat-khau' });
  assert.equal(r.status, 401);
  const stored = db.prepare('SELECT password_hash FROM users WHERE id = 2').get().password_hash;
  assert.notEqual(stored, '123456');
  assert.match(stored, /^[0-9a-f]{32}:[0-9a-f]{128}$/);
});

/* ============ Đăng tin ============ */

test('TC-05 Chưa đăng nhập thì không đăng tin được', async () => {
  const form = new FormData();
  form.set('title', 'Tin không đăng nhập');
  const r = await guest()('POST', '/api/listings', form);
  assert.equal(r.status, 401);
});

test('TC-06 Đăng tin bán/trao đổi/tặng và kiểm tra ràng buộc', async () => {
  const call = await loginAs('chi@sv.edu.vn');
  const make = (fields) => {
    const f = new FormData();
    for (const [k, v] of Object.entries(fields)) f.set(k, v);
    return call('POST', '/api/listings', f);
  };

  assert.equal((await make({ title: 'Bán không có giá', category: 'sach', type: 'sell' })).status, 400);
  assert.equal((await make({ title: 'Đổi mà không nói đổi gì', category: 'sach', type: 'exchange' })).status, 400);
  assert.equal((await make({ title: 'Sai danh mục', category: 'khong-co', type: 'give' })).status, 400);

  const sell = await make({ title: 'Sách Lập trình Web', category: 'sach', type: 'sell', price: '45.000' });
  assert.equal(sell.status, 201);
  assert.equal(listing(sell.data.id).price, 45000, 'giá nhập "45.000" được hiểu là 45000');

  const give = await make({ title: 'Tặng móc treo quần áo', category: 'phong-tro', type: 'give', price: '99000' });
  assert.equal(listing(give.data.id).price, 0, 'tin tặng luôn có giá 0');

  const swap = await make({ title: 'Đổi ô dù', category: 'khac', type: 'exchange', wanted: 'Bình nước' });
  assert.equal(listing(swap.data.id).wanted, 'Bình nước');
});

test('TC-07 Tải ảnh: nhận ảnh PNG, từ chối file không phải ảnh', async () => {
  const call = await loginAs('chi@sv.edu.vn');
  const png = new FormData();
  png.set('title', 'Tin có ảnh');
  png.set('category', 'khac');
  png.set('type', 'give');
  png.set('image', new Blob([Buffer.from('89504e470d0a1a0a', 'hex')], { type: 'image/png' }), 'a.png');
  const ok = await call('POST', '/api/listings', png);
  assert.equal(ok.status, 201);
  assert.match(listing(ok.data.id).image, /\.png$/);

  const txt = new FormData();
  txt.set('title', 'Tin kèm file lạ');
  txt.set('category', 'khac');
  txt.set('type', 'give');
  txt.set('image', new Blob(['hello'], { type: 'text/plain' }), 'a.txt');
  assert.equal((await call('POST', '/api/listings', txt)).status, 400);
});

/* ============ Tìm kiếm ============ */

test('TC-08 Tìm theo danh mục và hình thức', async () => {
  const r = await guest()('GET', '/api/listings?category=dien-tu&type=exchange');
  assert.equal(r.status, 200);
  assert.ok(r.data.items.length > 0);
  for (const l of r.data.items) {
    assert.equal(l.category, 'dien-tu');
    assert.equal(l.type, 'exchange');
  }
});

test('TC-09 Tìm theo khoảng giá và sắp xếp giá tăng dần', async () => {
  const r = await guest()('GET', '/api/listings?min=50000&max=400000&sort=price_asc');
  const prices = r.data.items.map((l) => l.price);
  assert.ok(prices.length > 0);
  assert.ok(prices.every((p) => p >= 50000 && p <= 400000), `giá ngoài khoảng: ${prices}`);
  assert.deepEqual(prices, [...prices].sort((a, b) => a - b));
});

test('TC-10 Tìm theo từ khoá; chỉ trả về tin đang hiển thị', async () => {
  const r = await guest()('GET', '/api/listings?q=' + encodeURIComponent('Casio'));
  assert.equal(r.data.total, 1);
  const all = await guest()('GET', '/api/listings');
  assert.ok(all.data.items.every((l) => l.status === 'active'));
  assert.ok(!all.data.items.some((l) => l.id === 12), 'tin đã giao dịch không xuất hiện');
});

test('TC-11 Chuỗi tìm kiếm chứa ký tự SQL không gây lỗi', async () => {
  const r = await guest()('GET', "/api/listings?q=" + encodeURIComponent("' OR 1=1; DROP TABLE users; --"));
  assert.equal(r.status, 200);
  assert.equal(r.data.total, 0);
  assert.ok(db.prepare('SELECT COUNT(*) AS c FROM users').get().c > 0, 'bảng users vẫn còn');
});

/* ============ Đề xuất trao đổi ============ */

test('TC-12 Ràng buộc khi gửi đề xuất trao đổi', async () => {
  const chi = await loginAs('chi@sv.edu.vn');
  // tin 1 là tin "bán" -> không nhận đề xuất đổi
  assert.equal((await chi('POST', '/api/listings/1/offers', { offered_listing_id: 9 })).status, 400);
  // đem đồ của người khác (tin 5 của Bình) đi đổi
  assert.equal((await chi('POST', '/api/listings/3/offers', { offered_listing_id: 5 })).status, 400);
  // đổi với tin của chính mình (tin 11)
  assert.equal((await chi('POST', '/api/listings/11/offers', { offered_listing_id: 9 })).status, 400);
  // Bình đã có đề xuất đang chờ cho tin 3
  const binh = await loginAs('binh@sv.edu.vn');
  assert.equal((await binh('POST', '/api/listings/3/offers', { offered_listing_id: 8 })).status, 409);
});

test('TC-13 Chỉ chủ tin mới được chấp nhận đề xuất', async () => {
  const binh = await loginAs('binh@sv.edu.vn');
  assert.equal((await binh('POST', '/api/offers/1/accept')).status, 403);
  const chi = await loginAs('chi@sv.edu.vn');
  assert.equal((await chi('POST', '/api/offers/1/reject')).status, 403);
});

test('TC-14 Chấp nhận trao đổi: hai tin "đã giao dịch", đề xuất khác bị từ chối', async () => {
  // Chi gửi thêm một đề xuất cạnh tranh cho tin 3 bằng tin 9 của mình
  const chi = await loginAs('chi@sv.edu.vn');
  const competing = await chi('POST', '/api/listings/3/offers', { offered_listing_id: 9, message: 'Đổi Casio nhé' });
  assert.equal(competing.status, 201);

  const an = await loginAs('an@sv.edu.vn');
  assert.equal((await an('POST', '/api/offers/1/accept')).status, 200);

  const target = listing(3), offered = listing(7);
  assert.equal(target.status, 'done');
  assert.equal(target.partner_id, 3, 'tin của An giao dịch với Bình');
  assert.equal(offered.status, 'done');
  assert.equal(offered.partner_id, 2, 'tin của Bình giao dịch với An');
  const other = db.prepare('SELECT status FROM offers WHERE id = ?').get(competing.data.id);
  assert.equal(other.status, 'rejected');
  // xử lý lại đề xuất đã xong
  assert.equal((await an('POST', '/api/offers/1/accept')).status, 400);
});

test('TC-15 Người gửi được huỷ đề xuất đang chờ', async () => {
  const an = await loginAs('an@sv.edu.vn');
  const r = await an('POST', '/api/listings/11/offers', { offered_listing_id: 2 });
  assert.equal(r.status, 201);
  const binh = await loginAs('binh@sv.edu.vn');
  assert.equal((await binh('POST', `/api/offers/${r.data.id}/cancel`)).status, 403);
  assert.equal((await an('POST', `/api/offers/${r.data.id}/cancel`)).status, 200);
});

/* ============ Đánh dấu đã giao dịch ============ */

test('TC-16 Đánh dấu đã giao dịch: quyền, email người mua, lịch sử', async () => {
  const binh = await loginAs('binh@sv.edu.vn');
  assert.equal((await binh('POST', '/api/listings/1/done', {})).status, 403, 'không phải chủ tin');

  const an = await loginAs('an@sv.edu.vn');
  assert.equal((await an('POST', '/api/listings/1/done', { buyer_email: 'khong-ton-tai@sv.edu.vn' })).status, 400);
  assert.equal((await an('POST', '/api/listings/1/done', { buyer_email: 'an@sv.edu.vn' })).status, 400, 'không tự giao dịch');
  assert.equal((await an('POST', '/api/listings/1/done', { buyer_email: 'chi@sv.edu.vn' })).status, 200);
  assert.equal(listing(1).status, 'done');
  assert.equal(listing(1).partner_id, 4);
  assert.equal((await an('POST', '/api/listings/1/done', {})).status, 400, 'không đánh dấu hai lần');
  assert.equal((await an('DELETE', '/api/listings/1')).status, 400, 'tin đã giao dịch không xoá được');
});

/* ============ Đánh giá ============ */

test('TC-17 Đánh giá chỉ dành cho người trong giao dịch đã hoàn tất', async () => {
  const chi = await loginAs('chi@sv.edu.vn');
  assert.equal((await chi('POST', '/api/reviews', { listing_id: 2, rating: 5 })).status, 400, 'tin chưa giao dịch');
  assert.equal((await chi('POST', '/api/reviews', { listing_id: 3, rating: 5 })).status, 403, 'Chi không tham gia giao dịch tin 3');
  assert.equal((await chi('POST', '/api/reviews', { listing_id: 1, rating: 6 })).status, 400, 'sao ngoài 1-5');
});

test('TC-18 Gửi đánh giá, cập nhật điểm trung bình, không đánh giá hai lần', async () => {
  const before = (await guest()('GET', '/api/users/2')).data.user;
  const chi = await loginAs('chi@sv.edu.vn');
  assert.equal((await chi('POST', '/api/reviews', { listing_id: 1, rating: 3, comment: 'Ổn' })).status, 201);
  assert.equal((await chi('POST', '/api/reviews', { listing_id: 1, rating: 5 })).status, 409);
  const afterUser = (await guest()('GET', '/api/users/2')).data.user;
  assert.equal(afterUser.reviewCount, before.reviewCount + 1);
  assert.equal(afterUser.rating, 3.5, '(4 + 3) / 2');
});

test('TC-19 Thông tin liên hệ chỉ hiện khi đã đăng nhập', async () => {
  const anon = await guest()('GET', '/api/listings/2');
  assert.equal(anon.data.owner.phone, undefined);
  const chi = await loginAs('chi@sv.edu.vn');
  const logged = await chi('GET', '/api/listings/2');
  assert.equal(logged.data.owner.phone, '0901234567');
});

/* ============ Báo cáo & kiểm duyệt ============ */

test('TC-20 Ràng buộc báo cáo tin', async () => {
  const an = await loginAs('an@sv.edu.vn');
  assert.equal((await an('POST', '/api/listings/4/report', { reason: 'fake' })).status, 400, 'tự báo cáo tin mình');
  const binh = await loginAs('binh@sv.edu.vn');
  assert.equal((await binh('POST', '/api/listings/4/report', { reason: 'fake' })).status, 409, 'báo cáo trùng');
  const chi = await loginAs('chi@sv.edu.vn');
  assert.equal((await chi('POST', '/api/listings/4/report', { reason: 'khong-co' })).status, 400);
  assert.equal((await chi('POST', '/api/listings/4/report', { reason: 'other' })).status, 400, 'lý do khác cần mô tả');
});

test('TC-21 Đủ 3 báo cáo thì tin tự ẩn; người khác không xem được, chủ tin vẫn xem được', async () => {
  const chi = await loginAs('chi@sv.edu.vn');
  const r2 = await chi('POST', '/api/listings/4/report', { reason: 'fake', details: 'Giá phi lý' });
  assert.equal(r2.data.autoHidden, false);
  const reporter = client();
  await reporter('POST', '/api/auth/register', { name: 'Người Báo Cáo', email: 'bc@sv.edu.vn', password: '123456' });
  const r3 = await reporter('POST', '/api/listings/4/report', { reason: 'spam' });
  assert.equal(r3.data.autoHidden, true);
  assert.equal(listing(4).status, 'hidden');
  assert.equal((await guest()('GET', '/api/listings/4')).status, 404);
  const an = await loginAs('an@sv.edu.vn');
  assert.equal((await an('GET', '/api/listings/4')).status, 200);
});

test('TC-22 Chỉ quản trị viên vào được trang kiểm duyệt', async () => {
  assert.equal((await guest()('GET', '/api/admin/reports')).status, 403);
  const an = await loginAs('an@sv.edu.vn');
  assert.equal((await an('GET', '/api/admin/reports')).status, 403);
  assert.equal((await an('POST', '/api/admin/listings/4/moderate', { action: 'dismiss' })).status, 403);
});

test('TC-23 Quản trị viên bỏ qua báo cáo thì tin hiện lại; xác nhận vi phạm thì tin bị ẩn', async () => {
  const admin = await loginAs('admin@reusecampus.vn', 'admin123');
  const list = await admin('GET', '/api/admin/reports');
  assert.equal(list.status, 200);
  assert.equal(list.data.stats.open_reports, 3);

  assert.equal((await admin('POST', '/api/admin/listings/4/moderate', { action: 'dismiss' })).status, 200);
  assert.equal(listing(4).status, 'active');
  assert.equal(db.prepare("SELECT COUNT(*) AS c FROM reports WHERE listing_id = 4 AND status = 'open'").get().c, 0);

  assert.equal((await admin('POST', '/api/admin/listings/4/moderate', { action: 'hide' })).status, 200);
  assert.equal(listing(4).status, 'hidden');
  assert.equal((await admin('POST', '/api/admin/listings/4/moderate', { action: 'xoa-het' })).status, 400);
});

test('TC-24 API không tồn tại trả về lỗi JSON 404', async () => {
  const r = await guest()('GET', '/api/khong-co');
  assert.equal(r.status, 404);
  assert.ok(r.data.error);
  assert.equal((await guest()('GET', '/api/listings/abc')).status, 404);
});
