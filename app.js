/* ============================================================
   4조 2교대 근무표 — app.js  (바닐라 JS, 빌드 없음)

   명단은 아래 seedCrews() 가 배포 기준값이고, 사용자가 앱에서 고치면
   그 기기의 localStorage 값이 우선한다.
   ============================================================ */
(function () {
  'use strict';

  /* ==== CORE:START ==== 근무 패턴 계산 (검증 테스트가 이 블록을 그대로 실행) */

  var TEAMS = ['A', 'B', 'C', 'D'];
  var ANCHOR = Date.UTC(2026, 7, 27); // 2026-08-27 = 사이클 0일차
  var DAY = 86400000;
  var BLOCKS = [
    ['D', 'B'], // block 0 → 주간 D, 야간 B
    ['C', 'A'], // block 1 → 주간 C, 야간 A
    ['B', 'D'], // block 2 → 주간 B, 야간 D
    ['A', 'C']  // block 3 → 주간 A, 야간 C
  ];

  function mod(n, m) { return ((n % m) + m) % m; }

  function shiftOf(utcMidnight) {
    var n = Math.round((utcMidnight - ANCHOR) / DAY);
    var b = mod(Math.floor(n / 3), 4);
    var pair = BLOCKS[b];
    var day = pair[0];
    var night = pair[1];
    return {
      day: day,
      night: night,
      nth: mod(n, 3) + 1,
      off: TEAMS.filter(function (t) { return t !== day && t !== night; })
    };
  }

  /* ==== CORE:END ==== */

  /* ========== KST(UTC+9) 고정 ========== */

  var KST = 9 * 3600000;
  var DOW = ['일', '월', '화', '수', '목', '금', '토'];

  function kstParts(ts) {
    var d = new Date((ts === undefined ? Date.now() : ts) + KST);
    return {
      y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(),
      h: d.getUTCHours(), mi: d.getUTCMinutes(), s: d.getUTCSeconds(), dow: d.getUTCDay()
    };
  }
  function keyOf(y, m, d) { return Date.UTC(y, m, d); }
  function todayKey(ts) { var p = kstParts(ts); return keyOf(p.y, p.m, p.d); }
  function partsOfKey(k) {
    var d = new Date(k);
    return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), dow: d.getUTCDay() };
  }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function fmtDot(k) {
    var p = partsOfKey(k);
    return p.y + '.' + pad2(p.m + 1) + '.' + pad2(p.d) + ' (' + DOW[p.dow] + ')';
  }
  function fmtMD(k) {
    var p = partsOfKey(k);
    return (p.m + 1) + '월 ' + p.d + '일 ' + DOW[p.dow] + '요일';
  }
  function fmtMDShort(k) {
    var p = partsOfKey(k);
    return (p.m + 1) + '월 ' + p.d + '일';
  }

  /* ========== 배포 기준 데이터 ==========
     명단을 바꿔 배포할 때는 SEED_VERSION 을, 공지를 바꿀 때는
     NOTICES 만 고치고 sw.js 의 CACHE_VERSION 을 올린다. */

  var SEED_VERSION = 14;

  function seedCrews() {
    // 조직도 기준. 각 공장 안의 순서는 Board → Field 1 → Field 2 → Field 3.
    // 상근 인원과 병가 · 육아휴직자는 교대 명단에서 제외했다.
    // ※ 이름은 전원 확인 완료.
    // ※ 상근(교대 미포함): 방우석, 류인환, 우두형, 고형진, 고현석
    return {
      A: {
        leader: '노용수',
        factories: {
          '1': ['곽대력', '송상헌', '문정중'],
          '2': ['하형만', '박성현', '진영욱'],
          '3': ['심민제', '민경찬', '구태현', '여형진']
        }
      },
      B: {
        leader: '조한석',
        factories: {
          '1': ['김태진', '어하진', '황영수'],
          '2': ['안민호', '장예닮', '김재섭'],
          '3': ['김동희', '곽정재', '송재익', '이현식']
        }
      },
      C: {
        leader: '김민규',
        factories: {
          '1': ['김혁순', '김병로', '김문수'],
          '2': ['박광현', '전규석', '이재서'],
          '3': ['김인회', '김석규', '장주원', '박현석']
        }
      },
      D: {
        leader: '김명수',
        factories: {
          '1': ['정경훈', '정영훈', '이원준'],
          '2': ['백정욱', '김병섭', '박상준'],
          '3': ['양진리', '안윤철', '김지용', '황성호']
        }
      }
    };
  }

  /* ---------- 적용 예정 명단 ----------
     from 날짜(그날 포함)부터 아래 명단이 쓰인다. 그 전 날짜는 위 seedCrews() 가 그대로 쓰인다.
     그래서 명단을 미리 넣어도 지난 근무표는 바뀌지 않는다. */
  // SCHED:START — tools/sync-crew.js 가 자동으로 고쳐 쓴다. 손으로 고치지 말 것.
  function seedSched() {
    return [
      {
        from: '2027-01-01',
        note: '2027년 교대조 전체 개편 (교대조장은 조 유지)',
        crews: {
          A: {
            leader: '노용수',
            factories: {
              '1': ['김혁순', '송상헌', '이원준'],
              '2': ['안민호', '진영욱', '김재섭'],
              '3': ['김동희', '안윤철', '구태현', '박현석']
            }
          },
          B: {
            leader: '조한석',
            factories: {
              '1': ['정경훈', '송재익', '정영훈'],
              '2': ['박광현', '박성현', '박상준'],
              '3': ['심민제', '김석규', '장주원', '여형진']
            }
          },
          C: {
            leader: '김민규',
            factories: {
              '1': ['곽대력', '어하진', '전규석', '김문수'],
              '2': ['백정욱', '장예닮', '최미권'],
              '3': ['양진리', '민경찬', '김지용', '황성호']
            }
          },
          D: {
            leader: '김명수',
            factories: {
              '1': ['김태진', '황영수', '문정중'],
              '2': ['하형만', '김병섭', '이재서'],
              '3': ['김인회', '곽정재', '김병로', '이현식']
            }
          }
        }
      }
    ];
  }
  // SCHED:END

  // 상근 인원 — 교대를 돌지 않으므로 A~D 조 명단과 분리해서 둔다.
  // 조 설정에서 편집하지 않고 배포 값만 쓴다.
  var STAFF = ['방우석', '류인환', '우두형', '고형진', '고현석', '김윤종', '김동주', '우민수', '이홍진'];

  /* ---------- 서버 명단 ----------
     원본은 crew.json 하나뿐이다. 위젯·PC 바탕화면도 같은 파일을 읽는다.
     위의 SEED_VERSION · seedCrews() · STAFF 는 한 번도 받지 못했을 때만 쓴다. */

  var CREW_URL = './crew.json';
  var SRV_KEY = 'shift-pwa:server:v1';
  var SERVER = null;             // { seedVersion, updatedAt, crews, staff }
  var serverState = '내장';      // 내장 / 저장본 / 최신

  function readServerCache() {
    try {
      var raw = localStorage.getItem(SRV_KEY);
      if (!raw) return null;
      var j = JSON.parse(raw);
      return (j && j.crews) ? j : null;
    } catch (e) { return null; }
  }

  function applyServer(j, state) {
    SERVER = {
      seedVersion: (typeof j.seedVersion === 'number') ? j.seedVersion : SEED_VERSION,
      updatedAt: String(j.updatedAt || ''),
      crews: normCrews(j.crews),
      sched: normSched(j.upcoming),
      staff: Object.prototype.toString.call(j.staff) === '[object Array]'
        ? j.staff.map(function (x) { return String(x == null ? '' : x).trim(); })
            .filter(Boolean)
        : STAFF.slice()
    };
    serverState = state;
  }

  // crew.json 의 내용 지문. 관리자가 버전 올리는 것을 잊어도
  // 명단이 한 글자라도 바뀌면 값이 달라져서 모든 기기가 알아챈다.
  function stampOf(crews, staff, sched) {
    var str = JSON.stringify(crews) + '|' + JSON.stringify(staff) + '|' + JSON.stringify(sched || []);
    var a = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) {
      a = ((a ^ str.charCodeAt(i)) * 0x01000193) >>> 0;
    }
    return a.toString(16);
  }
  function serverStamp() {
    return SERVER ? stampOf(SERVER.crews, SERVER.staff, SERVER.sched)
                  : stampOf(seedCrews(), STAFF, normSched(seedSched()));
  }

  function serverSeedVersion() { return SERVER ? SERVER.seedVersion : SEED_VERSION; }
  function serverCrews() {
    return SERVER ? normalize({ crews: SERVER.crews }).crews : seedCrews();
  }
  function serverStaff() { return SERVER ? SERVER.staff : STAFF; }
  function serverSched() {
    return SERVER ? normSched(SERVER.sched) : normSched(seedSched());
  }

  // 받아오기. 실패해도 저장본이나 내장본으로 돌아간다.
  function fetchServerCrew(done) {
    if (typeof fetch !== 'function') { done(false); return; }
    var url = CREW_URL + '?t=' + Date.now();
    var timer = setTimeout(function () { timer = null; done(false); }, 8000);
    fetch(url, { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (timer == null) return;              // 이미 시간이 지나 포기했다
        clearTimeout(timer); timer = null;
        if (!j || !j.crews) { done(false); return; }
        applyServer(j, '최신');
        try { localStorage.setItem(SRV_KEY, JSON.stringify(j)); } catch (e) {}
        done(true);
      })
      .catch(function () {
        if (timer == null) return;
        clearTimeout(timer); timer = null;
        done(false);
      });
  }

  // 공지사항 — 여기에 추가하고 배포하면 모든 사람에게 보인다.
  var NOTICES = [
    {
      date: '2026.12.21',
      title: '2027년 1월 1일부터 교대조가 바뀝니다',
      body: '1월 1일 근무부터 새 명단이 적용됩니다.\n' +
            '교대조장(보드)은 지금 조를 그대로 유지합니다.\n' +
            '12월 31일까지는 지금 명단 그대로입니다. 달력에서 지난 날짜를 열면\n' +
            '그때 명단이 그대로 나오니 예전 근무표는 바뀌지 않습니다.\n' +
            '앱과 휴대폰 위젯은 1월 1일에 저절로 바뀝니다.'
    },
    {
      date: '2026.08.29',
      title: '근무표 앱 사용 안내',
      body: '달력에서 날짜를 누르면 그날 근무자 명단을 볼 수 있습니다.\n' +
            '조원이 바뀌면 [조 설정] 탭에서 수정하고 저장하세요.\n' +
            '수정한 내용은 이 휴대폰에만 저장됩니다.'
    }
  ];

  var PLANTS = [
    { key: '1', label: '1공장' },
    { key: '2', label: '2공장' },
    { key: '3', label: '3공장' }
  ];

  /* ========== 조 설정 잠금 ========== */
  // 남이 무심코 명단을 건드리는 것을 막는 용도입니다.
  // 브라우저 안에서 도는 코드라 작정하고 들여다보면 뚫립니다. 자물쇠지 금고가 아닙니다.

  var DEFAULT_PIN = '0000';
  var crewUnlocked = false;      // 앱을 다시 열면 다시 잠깁니다
  var pinTries = 0;
  var pinLockUntil = 0;          // 이 시각까지는 입력을 받지 않습니다
  var PIN_MAX_TRIES = 5;
  var PIN_MAX_WAIT = 600000;     // 최대 10분

  function pinHash(pin) {
    // 저장소에 비밀번호를 그대로 두지 않으려고 섞어 둡니다.
    var str = 'shift-pwa:pin:' + String(pin), a = 0x811c9dc5, b = 0x1505;
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      a = ((a ^ c) * 0x01000193) >>> 0;
      b = (((b << 5) + b) + c) >>> 0;
    }
    return a.toString(16) + '-' + b.toString(16);
  }
  function pinOk(pin) { return pinHash(pin) === DATA.settings.pin; }
  function requireUnlock() {
    if (crewUnlocked) return true;
    toast('조 설정 탭에서 잠금을 먼저 해제하세요');
    return false;
  }
  function isDefaultPin() { return DATA.settings.pin === pinHash(DEFAULT_PIN); }

  /* ========== 저장소 ========== */

  var STORE_KEY = 'shift-pwa:data:v1';

  function defaults() {
    return {
      version: 1, seedVersion: SEED_VERSION, edited: false, srvStamp: '',
      crews: seedCrews(), sched: normSched(seedSched()),
      settings: { theme: 'dark', pin: pinHash(DEFAULT_PIN) }
    };
  }

  // '2027-01-01' → 그날 0시(UTC 기준 키). 형식이 틀리면 null.
  function dayKeyOfISO(v) {
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(v == null ? '' : v).trim());
    if (!m) return null;
    var y = +m[1], mo = +m[2] - 1, d = +m[3];
    var k = Date.UTC(y, mo, d), c = new Date(k);
    if (c.getUTCFullYear() !== y || c.getUTCMonth() !== mo || c.getUTCDate() !== d) return null;
    return k;
  }

  function normCrews(rc) {
    rc = (rc && typeof rc === 'object') ? rc : {};
    var crews = {};
    for (var i = 0; i < TEAMS.length; i++) {
      var t = TEAMS[i];
      var src = (rc[t] && typeof rc[t] === 'object') ? rc[t] : {};
      var fSrc = (src.factories && typeof src.factories === 'object') ? src.factories : {};
      var factories = {};
      for (var j = 0; j < PLANTS.length; j++) {
        var pk = PLANTS[j].key, arr = fSrc[pk], clean = [];
        if (Object.prototype.toString.call(arr) === '[object Array]') {
          for (var k = 0; k < arr.length; k++) {
            var nm = String(arr[k] == null ? '' : arr[k]).trim();
            if (nm) clean.push(nm);
          }
        }
        factories[pk] = clean;
      }
      crews[t] = { leader: String(src.leader == null ? '' : src.leader).trim(), factories: factories };
    }
    return crews;
  }

  // 적용 예정 명단 목록. 날짜가 이상하면 버린다. 날짜 오름차순으로 정리한다.
  function normSched(raw) {
    if (Object.prototype.toString.call(raw) !== '[object Array]') return [];
    var out = [];
    for (var i = 0; i < raw.length; i++) {
      var e = raw[i];
      if (!e || typeof e !== 'object' || !e.crews) continue;
      var key = dayKeyOfISO(e.from);
      if (key == null) continue;
      out.push({
        from: String(e.from).trim(), key: key,
        note: String(e.note == null ? '' : e.note).trim(),
        crews: normCrews(e.crews)
      });
    }
    out.sort(function (a, b) { return a.key - b.key; });
    return out;
  }

  function normalize(raw) {
    if (!raw || typeof raw !== 'object') return defaults();
    var out = {
      version: 1,
      seedVersion: (typeof raw.seedVersion === 'number' && isFinite(raw.seedVersion)) ? raw.seedVersion : 0,
      edited: raw.edited === true,
      srvStamp: (typeof raw.srvStamp === 'string') ? raw.srvStamp : '',
      crews: {}, sched: [],
      settings: { theme: 'dark', pin: pinHash(DEFAULT_PIN) }
    };
    out.crews = normCrews(raw.crews);
    out.sched = normSched(raw.sched);
    var th = raw.settings && raw.settings.theme;
    out.settings.theme = (th === 'light' || th === 'auto') ? th : 'dark';
    var pn = raw.settings && raw.settings.pin;
    if (typeof pn === 'string' && pn) out.settings.pin = pn;
    return out;
  }

  var DATA = defaults();
  var seedUpdateAvailable = false;
  var draft = null;

  function loadStore() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) { DATA = defaults(); saveStore(); return; }
      DATA = normalize(JSON.parse(raw));
    } catch (e) {
      console.warn('저장된 데이터를 읽지 못해 기본값을 사용합니다:', e);
      DATA = defaults();
    }
    applySeedIfNeeded();
  }
  function saveStore() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(DATA)); return true; }
    catch (e) { console.warn('저장 실패:', e); return false; }
  }
  function applySeedIfNeeded() {
    seedUpdateAvailable = false;
    var st = serverStamp();
    if (DATA.srvStamp === st) return;              // 이미 같은 명단이다
    if (!DATA.edited) {
      DATA.crews = serverCrews();
      DATA.sched = serverSched();
      DATA.seedVersion = serverSeedVersion();
      DATA.srvStamp = st;
      saveStore();
      console.log('[근무표] 관리자 명단 v' + DATA.seedVersion + ' 을 반영했습니다.');
    } else {
      seedUpdateAvailable = true;          // 이 폰에서 고친 것이 있어 묻는다
    }
  }
  function adoptSeed() {
    DATA.crews = serverCrews();
    DATA.sched = serverSched();
    DATA.seedVersion = serverSeedVersion();
    DATA.srvStamp = serverStamp();
    DATA.edited = false;
    draft = deepCopyCrews();
    saveStore();
    seedUpdateAvailable = false;
    homeSig = '';
  }
  /* ---- 날짜별 명단 ----
     dk 를 주면 그 날짜에 적용되는 명단을, 안 주면 오늘 명단을 쓴다.
     달력에서 지난 날짜를 열면 그때 명단이 그대로 나온다. */
  function crewsAt(dk) {
    var list = DATA.sched;
    if (!list || !list.length) return DATA.crews;
    var k = (typeof dk === 'number' && isFinite(dk)) ? dk : todayKey();
    var out = DATA.crews;
    for (var i = 0; i < list.length; i++) {
      if (k >= list[i].key) out = list[i].crews; else break;
    }
    return out;
  }
  // 오늘 적용 중인 명단이 어느 것인지 (-1 = 기본 명단)
  function activeIndex() {
    var list = DATA.sched || [], k = todayKey(), idx = -1;
    for (var i = 0; i < list.length; i++) { if (k >= list[i].key) idx = i; else break; }
    return idx;
  }
  function activeCrews() { var i = activeIndex(); return i < 0 ? DATA.crews : DATA.sched[i].crews; }
  function setActiveCrews(c) {
    var i = activeIndex();
    if (i < 0) DATA.crews = c; else DATA.sched[i].crews = c;
  }
  // 아직 오지 않은 명단 변경 (조 설정 화면 안내용)
  function nextSched() {
    var list = DATA.sched || [], k = todayKey();
    for (var i = 0; i < list.length; i++) { if (list[i].key > k) return list[i]; }
    return null;
  }

  function leaderOf(t, dk) { var c = crewsAt(dk); return (c[t] && c[t].leader) || ''; }
  function membersOf(t, pk, dk) {
    var c = crewsAt(dk)[t];
    return (c && c.factories && c.factories[pk]) || [];
  }
  function countOf(t, dk) {
    return PLANTS.reduce(function (n, p) { return n + membersOf(t, p.key, dk).length; }, 0);
  }
  function deepCopyCrews(src) { return normCrews(src || activeCrews()); }

  /* ========== DOM 유틸 ========== */

  var NS = 'http://www.w3.org/2000/svg';
  var ICONS = {
    menu: ['M4 7h16M4 12h16M4 17h16'],
    bell: ['M18 8.6a6 6 0 1 0-12 0c0 6.3-2.4 7.6-2.4 7.6h16.8S18 14.9 18 8.6',
           'M13.7 20a2 2 0 0 1-3.4 0'],
    cal: ['M4.2 6.4h15.6v14.2H4.2z', 'M4.2 10.7h15.6', 'M8.4 3.4v3.6M15.6 3.4v3.6'],
    users: ['M9.2 11.5a3.4 3.4 0 1 0 0-6.9 3.4 3.4 0 0 0 0 6.9',
            'M2.9 20.3c0-3.4 2.8-5.7 6.3-5.7s6.3 2.3 6.3 5.7',
            'M16.3 5.3a3 3 0 0 1 0 5.9', 'M17.6 15c2.2.5 3.5 2.1 3.5 4.2'],
    gear: ['M12 15.1a3.1 3.1 0 1 0 0-6.2 3.1 3.1 0 0 0 0 6.2',
           'M19.5 14.4a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5v.2a2 2 0 1 1-4 0v-.2a1.6 1.6 0 0 0-1-1.4 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.2a1.6 1.6 0 0 0 1.4-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3h.1a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.2a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8v.1a1.6 1.6 0 0 0 1.5 1h.2a2 2 0 1 1 0 4h-.2a1.6 1.6 0 0 0-1.4 1z'],
    sliders: ['M4 7h9M17 7h3M4 17h3M11 17h9', 'M15 4.7v4.6M9 14.7v4.6'],
    sun: ['M12 7.6a4.4 4.4 0 1 0 0 8.8 4.4 4.4 0 0 0 0-8.8',
          'M12 1.8v2.4M12 19.8v2.4M1.8 12h2.4M19.8 12h2.4',
          'M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M19.1 4.9l-1.7 1.7M6.6 17.4l-1.7 1.7'],
    moon: ['M20.4 14.6A8.6 8.6 0 0 1 9.3 3.5a8.6 8.6 0 1 0 11.1 11.1z'],
    trash: ['M4.6 6.6h14.8', 'M9.4 6.6V4.7h5.2v1.9', 'M6.7 6.6l.8 12.7h9l.8-12.7',
            'M10.2 10.2v6.2M13.8 10.2v6.2'],
    left: ['M15 5l-7 7 7 7'],
    right: ['M9 5l7 7-7 7'],
    up: ['M5 15l7-7 7 7'],
    down: ['M19 9l-7 7-7-7']
  };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function icon(name) {
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true');
    (ICONS[name] || []).forEach(function (d) {
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d);
      s.appendChild(p);
    });
    return s;
  }
  function $(id) { return document.getElementById(id); }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function setIcon(btn, name) { clear(btn); btn.appendChild(icon(name)); }

  var toastTimer = null;
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg; t.hidden = false;
    requestAnimationFrame(function () { t.classList.add('show'); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      t.classList.remove('show');
      setTimeout(function () { t.hidden = true; }, 200);
    }, 1800);
  }

  /* ========== 현재 교대 판정 ==========
     08:00~20:00 주간 / 20:00~24:00 야간 / 00:00~08:00 어제 야간 */
  function currentShift(ts) {
    var p = kstParts(ts);
    var tKey = keyOf(p.y, p.m, p.d);
    var dawn = p.h < 8;
    var kind = (p.h >= 8 && p.h < 20) ? 'day' : 'night';
    var srcKey = (kind === 'night' && dawn) ? tKey - DAY : tKey;
    var s = shiftOf(srcKey);
    return {
      kind: kind, dawn: dawn, todayKey: tKey, srcKey: srcKey,
      team: kind === 'day' ? s.day : s.night
    };
  }

  /* ========== 근무 카드 ========== */

  function namesEl(list) {
    var v = el('span', 'v sel');
    if (!list.length) { v.className = 'v none'; v.textContent = '미등록'; return v; }
    list.forEach(function (nm, i) {
      if (i) v.appendChild(el('span', 'sp', ' · '));
      v.appendChild(el('span', null, nm));
    });
    return v;
  }

  // 공장 3열 (1공장 · 2공장 · 3공장 가로 배치)
  function buildPlantCols(team, dk) {
    var wrap = el('div', 'wb-plants');
    PLANTS.forEach(function (p) {
      var list = membersOf(team, p.key, dk);
      var col = el('div', 'pcol');
      var t = el('div', 'pt');
      t.appendChild(el('span', null, p.label));
      t.appendChild(el('span', 'cnt', list.length ? list.length + '명' : '0명'));
      col.appendChild(t);
      var ul = el('ul', 'pnames' + (list.length ? ' sel' : ' none'));
      if (list.length) list.forEach(function (n) { ul.appendChild(el('li', null, n)); });
      else ul.appendChild(el('li', null, '미등록'));
      col.appendChild(ul);
      wrap.appendChild(col);
    });
    return wrap;
  }

  // 주간/야간 근무 블록 — 가로 풀 너비
  function buildShiftBlock(kind, team, nth, opt) {
    opt = opt || {};
    var isDay = kind === 'day';
    var bl = el('section', 'wblock ' + (isDay ? 'day' : 'night'));

    var hd = el('div', 'wb-hd');
    var orb = el('span', 'orb');
    orb.appendChild(icon(isDay ? 'sun' : 'moon'));
    hd.appendChild(orb);
    var ttl = el('div', 'wb-ttl');
    ttl.appendChild(el('span', 'wb-kind', isDay ? '주간근무' : '야간근무'));
    ttl.appendChild(el('span', 'wb-team', team + '조'));
    hd.appendChild(ttl);
    if (opt.now) hd.appendChild(el('span', 'bdg live', '근무 중'));
    bl.appendChild(hd);

    var sub = el('div', 'wb-sub');
    sub.appendChild(el('span', 'wb-time', isDay ? '08:00 – 20:00' : '20:00 – 08:00'));
    sub.appendChild(el('span', null, nth + '일차'));
    if (nth === 3) sub.appendChild(el('span', 'bdg last', '막날'));
    if (opt.startNote) sub.appendChild(el('span', 'bdg soon', opt.startNote));
    bl.appendChild(sub);

    if (opt.note) bl.appendChild(el('div', 'wb-note', opt.note));

    var lead = el('div', 'wb-lead');
    lead.appendChild(el('span', 'k', '교대조장'));
    var ln = leaderOf(team, opt.dk);
    lead.appendChild(ln ? el('span', 'v sel', ln) : el('span', 'v none', '미등록'));
    bl.appendChild(lead);

    bl.appendChild(buildPlantCols(team, opt.dk));
    return bl;
  }

  /* ========== 홈 ========== */

  var homeSig = '';

  function renderHome(force) {
    var now = Date.now();
    var cur = currentShift(now);
    var tKey = cur.todayKey;
    var dayS = shiftOf(tKey);
    var nightKey = cur.dawn ? tKey - DAY : tKey;
    var nightS = shiftOf(nightKey);

    // 현재 교대 표시
    var nowBox = $('ibNow');
    clear(nowBox);
    nowBox.className = 'ib-now ' + cur.kind;
    nowBox.appendChild(el('span', 't', cur.team));
    nowBox.appendChild(el('span', null, cur.kind === 'day' ? '주간' : '야간'));

    var sig = [tKey, nightKey, cur.kind,
               JSON.stringify(crewsAt(tKey)), JSON.stringify(crewsAt(nightKey))].join('|');
    if (!force && sig === homeSig) return;
    homeSig = sig;

    var box = $('homeCards');
    clear(box);
    box.appendChild(buildShiftBlock('day', dayS.day, dayS.nth, {
      dk: tKey,
      now: cur.kind === 'day',
      startNote: cur.kind === 'day' ? '' : '08:00 시작'
    }));
    box.appendChild(buildShiftBlock('night', nightS.night, nightS.nth, {
      dk: nightKey,
      now: cur.kind === 'night',
      startNote: cur.kind === 'night' ? '' : '20:00 시작',
      note: cur.dawn ? ('어제 ' + fmtMDShort(nightKey) + ' 20:00 시작 · 오늘 08:00 종료') : ''
    }));

    var offs = TEAMS.filter(function (t) { return t !== dayS.day && t !== nightS.night; });
    var ob = $('homeOff');
    clear(ob);
    ob.appendChild(el('span', 'k', '휴무 조'));
    offs.forEach(function (t) { ob.appendChild(el('span', 'ot', t)); });
    ob.appendChild(el('span', 'c', offs.length + '개 조'));
  }

  /* ========== 달력 ========== */

  var calMode = 'two';      // 'two' = 2주, 'month' = 한 달
  var viewY, viewM;         // month 모드
  var weekStart;            // two 모드: 표시 시작(일요일) 키

  function sundayOf(key) { return key - partsOfKey(key).dow * DAY; }

  function calMove(dir) {
    if (calMode === 'two') { weekStart += dir * 7 * DAY; }
    else {
      viewM += dir;
      if (viewM < 0) { viewM = 11; viewY--; }
      if (viewM > 11) { viewM = 0; viewY++; }
    }
    renderCalendar();
  }
  function calToToday() {
    var p = partsOfKey(todayKey());
    viewY = p.y; viewM = p.m;
    weekStart = sundayOf(todayKey());
    renderCalendar();
  }

  function renderCalendar() {
    var tKey = todayKey();
    var grid = $('calGrid');
    clear(grid);

    var cells = [];
    if (calMode === 'two') {
      for (var i = 0; i < 14; i++) cells.push({ key: weekStart + i * DAY, on: true });
      $('calTitle').textContent = fmtMDShort(weekStart) + ' – ' + fmtMDShort(weekStart + 13 * DAY);
    } else {
      var lead = new Date(Date.UTC(viewY, viewM, 1)).getUTCDay();
      var days = new Date(Date.UTC(viewY, viewM + 1, 0)).getUTCDate();
      var total = Math.ceil((lead + days) / 7) * 7;
      for (var c = 0; c < total; c++) {
        var dn = c - lead + 1;
        cells.push({ key: Date.UTC(viewY, viewM, dn), on: dn >= 1 && dn <= days });
      }
      $('calTitle').textContent = viewY + '년 ' + (viewM + 1) + '월';
    }

    cells.forEach(function (c, i) {
      if (!c.on) {
        var v = el('div', 'cd void');
        v.setAttribute('aria-hidden', 'true');
        grid.appendChild(v);
        return;
      }
      var p = partsOfKey(c.key);
      var s = shiftOf(c.key);
      // 3일 블록 단위로 배경을 번갈아 칠해 묶음이 눈에 보이게 한다.
      // 블록이 줄바꿈을 넘어가도 구분되도록 첫날에는 세로 표시를 넣는다.
      var blk = mod(Math.floor(Math.round((c.key - ANCHOR) / DAY) / 3), 2);
      var b = el('button', 'cd d' + mod(i, 7) +
        (blk ? ' blk' : '') + (s.nth === 1 ? ' bstart' : '') +
        (c.key === tKey ? ' today' : ''));
      b.type = 'button';
      b.dataset.key = String(c.key);
      b.setAttribute('aria-label',
        (p.m + 1) + '월 ' + p.d + '일, 주간 ' + s.day + '조, 야간 ' + s.night + '조');
      b.appendChild(el('span', 'n', String(p.d)));

      var cd = el('span', 'chip d');
      cd.appendChild(el('span', 'l', '주 '));
      cd.appendChild(el('b', null, s.day));
      b.appendChild(cd);

      var cn = el('span', 'chip n');
      cn.appendChild(el('span', 'l', '야 '));
      cn.appendChild(el('b', null, s.night));
      b.appendChild(cn);

      grid.appendChild(b);
    });
  }

  /* ========== 바텀 시트 ========== */

  var sheetKey = null, sheetOpen = false;

  function buildSheetBlock(kind, team, dk) {
    var isDay = kind === 'day';
    var bl = el('section', 'wblock ' + (isDay ? 'day' : 'night'));

    var hd = el('div', 'wb-hd');
    var orb = el('span', 'orb');
    orb.appendChild(icon(isDay ? 'sun' : 'moon'));
    hd.appendChild(orb);
    var ttl = el('div', 'wb-ttl');
    ttl.appendChild(el('span', 'wb-kind', isDay ? '주간근무' : '야간근무'));
    ttl.appendChild(el('span', 'wb-team', team + '조'));
    hd.appendChild(ttl);
    hd.appendChild(el('span', 'wb-time', isDay ? '08:00–20:00' : '20:00–08:00'));
    bl.appendChild(hd);

    var lead = el('div', 'wb-lead');
    lead.appendChild(el('span', 'k', '교대조장'));
    var ln = leaderOf(team, dk);
    lead.appendChild(ln ? el('span', 'v sel', ln) : el('span', 'v none', '미등록'));
    bl.appendChild(lead);

    bl.appendChild(buildPlantCols(team, dk));
    return bl;
  }

  function renderSheet() {
    var s = shiftOf(sheetKey);
    $('sheetTitle').textContent = fmtMD(sheetKey);
    var body = $('sheetBody');
    clear(body);
    var wrap = el('div', 'wblocks');
    wrap.appendChild(buildSheetBlock('day', s.day, sheetKey));
    wrap.appendChild(buildSheetBlock('night', s.night, sheetKey));
    body.appendChild(wrap);
    var off = el('div', 'offbar');
    off.appendChild(el('span', 'k', '휴무 조'));
    s.off.forEach(function (t) { off.appendChild(el('span', 'ot', t)); });
    body.appendChild(off);
  }
  function openSheet(key) {
    sheetKey = key; renderSheet();
    $('backdrop').hidden = false; $('sheet').hidden = false;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        $('backdrop').classList.add('show');
        $('sheet').classList.add('open');
      });
    });
    sheetOpen = true;
  }
  function closeSheet() {
    if (!sheetOpen) return;
    sheetOpen = false;
    $('backdrop').classList.remove('show');
    $('sheet').classList.remove('open');
    setTimeout(function () {
      if (sheetOpen) return;
      $('sheet').hidden = true; $('backdrop').hidden = true;
    }, 190);
  }
  function moveSheet(d) {
    sheetKey += d * DAY;
    var p = partsOfKey(sheetKey);
    if (calMode === 'month' && (p.y !== viewY || p.m !== viewM)) { viewY = p.y; viewM = p.m; }
    if (calMode === 'two' && (sheetKey < weekStart || sheetKey > weekStart + 13 * DAY)) {
      weekStart = sundayOf(sheetKey);
    }
    renderCalendar();
    renderSheet();
  }

  /* ========== 교대 현황 ========== */

  var statusTeam = 'A';

  function renderStatus() {
    var tKey = todayKey();
    var cur = currentShift();
    var dayS = shiftOf(tKey);
    var nightKey = cur.dawn ? tKey - DAY : tKey;
    var nightS = shiftOf(nightKey);

    var box = $('statusToday');
    clear(box);
    var panel = el('div', 'panel');
    var hd = el('div', 'panel-hd');
    hd.appendChild(el('span', 'panel-t', fmtDot(tKey)));
    hd.appendChild(el('span', 'panel-c', dayS.nth + '일차 / 3일'));
    panel.appendChild(hd);

    TEAMS.forEach(function (t) {
      var role = (t === dayS.day) ? 'day' : (t === nightS.night ? 'night' : 'off');
      var r = el('div', 'trow ' + role);
      r.appendChild(el('span', 'tt', t));
      var ln = leaderOf(t, tKey);
      r.appendChild(el('span', 'tn', (ln ? ln + ' · ' : '') + '조원 ' + countOf(t, tKey) + '명'));
      r.appendChild(el('span', 'tb', role === 'day' ? '주간' : role === 'night' ? '야간' : '휴무'));
      panel.appendChild(r);
    });
    box.appendChild(panel);

    // 명단이 바뀌는 날이 정해져 있으면 누구나 보이게 알린다 (조 설정은 잠겨 있다)
    var ns = nextSched();
    if (ns) {
      var sp2 = partsOfKey(ns.key);
      var d = Math.round((ns.key - tKey) / DAY);
      box.appendChild(el('div', 'srv-next',
        (sp2.y + '.' + (sp2.m + 1) + '.' + sp2.d) + ' 부터 새 명단으로 바뀝니다' +
        (d > 0 ? ' (' + d + '일 남음)' : '')));
    }

    var seg = $('statusSeg');
    clear(seg);
    TEAMS.forEach(function (t) {
      var b = el('button', 'segb', t + '조');
      b.type = 'button'; b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', t === statusTeam ? 'true' : 'false');
      b.addEventListener('click', function () { statusTeam = t; renderStatus(); });
      seg.appendChild(b);
    });

    var body = $('statusBody');
    clear(body);

    var lp = el('div', 'panel');
    var lh = el('div', 'panel-hd');
    lh.appendChild(el('span', 'panel-t', statusTeam + '조 교대조장'));
    lh.appendChild(el('span', 'panel-c', '조원 ' + countOf(statusTeam) + '명'));
    lp.appendChild(lh);
    var lb = el('div', 'panel-b');
    var ln2 = leaderOf(statusTeam);
    var lv = el('div', null, ln2 || '미등록');
    lv.style.fontSize = '17px';
    lv.style.fontWeight = '700';
    if (ln2) lv.className = 'sel'; else lv.style.color = 'var(--fg-3)';
    lb.appendChild(lv);
    lp.appendChild(lb);
    body.appendChild(lp);

    PLANTS.forEach(function (p) {
      var list = membersOf(statusTeam, p.key);
      var pan = el('div', 'panel');
      var ph = el('div', 'panel-hd');
      ph.appendChild(el('span', 'panel-t', p.label));
      ph.appendChild(el('span', 'panel-c', list.length ? list.length + '명' : '미등록'));
      pan.appendChild(ph);
      var pb = el('div', 'panel-b');
      var ul = el('ul', 'names' + (list.length ? ' sel' : ' none'));
      if (list.length) list.forEach(function (n, i) {
        var li = el('li', i === 0 ? 'bd' : null, n);
        if (i === 0) li.title = '보드';
        ul.appendChild(li);
      });
      else ul.appendChild(el('li', null, '등록된 조원이 없습니다'));
      pb.appendChild(ul);
      pan.appendChild(pb);
      body.appendChild(pan);
    });

    var staff = serverStaff();
    if (staff.length) {
      var sp = el('div', 'panel');
      var sh = el('div', 'panel-hd');
      sh.appendChild(el('span', 'panel-t', '상근'));
      sh.appendChild(el('span', 'panel-c', '교대 없음 · ' + staff.length + '명'));
      sp.appendChild(sh);
      var sb = el('div', 'panel-b');
      var sul = el('ul', 'names sel');
      staff.forEach(function (n) { sul.appendChild(el('li', null, n)); });
      sb.appendChild(sul);
      sp.appendChild(sb);
      body.appendChild(sp);
    }

    var goEdit = el('button', 'btn wide', '조 설정에서 편집');
    goEdit.type = 'button';
    goEdit.addEventListener('click', function () { editTeam = statusTeam; go('crewset'); });
    body.appendChild(goEdit);
  }

  /* ========== 조 설정 ========== */

  var editTeam = 'A';

  function ensureDraft() { if (!draft) draft = deepCopyCrews(); }

  function renderCrewLock() {
    var body = $('crewSetBody');
    clear(body);

    var pan = el('div', 'lockpan');
    pan.appendChild(el('div', 'lock-ico', '\uD83D\uDD12'));
    pan.appendChild(el('div', 'lock-t', '조 설정이 잠겨 있습니다'));
    pan.appendChild(el('div', 'lock-b',
      '명단을 고치려면 비밀번호를 입력하세요. 고친 내용은 이 기기에만 적용됩니다.'));

    var inp = el('input', 'lock-in');
    inp.type = 'password';
    inp.inputMode = 'numeric';
    inp.autocomplete = 'off';
    inp.maxLength = 12;
    inp.placeholder = '••••';
    inp.setAttribute('aria-label', '비밀번호');
    pan.appendChild(inp);

    var msg = el('div', 'lock-msg');
    pan.appendChild(msg);

    function tryUnlock() {
      var now = Date.now();
      if (now < pinLockUntil) {
        msg.textContent = Math.ceil((pinLockUntil - now) / 1000) + '초 후에 다시 시도하세요.';
        return;
      }
      var v = inp.value;
      if (!v) { msg.textContent = '비밀번호를 입력하세요.'; return; }
      if (pinOk(v)) {
        crewUnlocked = true; pinTries = 0; pinLockUntil = 0;
        renderCrewSet();
        toast('잠금을 해제했습니다');
      } else {
        pinTries++;
        inp.value = '';
        if (pinTries % PIN_MAX_TRIES === 0) {
          // 5회마다 대기 시간을 두 배로 (30초 → 60초 → 120초 …, 최대 10분)
          var wait = Math.min(30000 * Math.pow(2, pinTries / PIN_MAX_TRIES - 1), PIN_MAX_WAIT);
          pinLockUntil = Date.now() + wait;
          msg.textContent = pinTries + '회 틀렸습니다. ' + Math.round(wait / 1000) + '초 기다리세요.';
        } else {
          msg.textContent = '비밀번호가 다릅니다.' + (pinTries >= 3 ? ' (' + pinTries + '회 틀림)' : '');
        }
        pan.classList.remove('shake');
        void pan.offsetWidth;                 // 애니메이션을 다시 트리거
        pan.classList.add('shake');
        inp.focus();
      }
    }

    var ok = el('button', 'btn pri wide', '잠금 해제');
    ok.type = 'button';
    ok.addEventListener('click', tryUnlock);
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); tryUnlock(); }
    });
    pan.appendChild(ok);

    if (isDefaultPin()) {
      pan.appendChild(el('div', 'lock-hint', '초기 비밀번호는 0000 입니다. 바꿔서 쓰세요.'));
    }
    body.appendChild(pan);
    body.appendChild(el('p', 'note',
      '잊어버렸다면 브라우저 설정에서 이 사이트의 데이터를 지우면 0000 으로 돌아갑니다. ' +
      '다만 이 휴대폰에서 고친 명단도 함께 사라집니다.'));
  }

  // 명단이 서버에서 온 것인지, 이 기기에 있던 것인지 보여준다.
  function serverInfoBox() {
    var box = el('div', 'srvbox');
    var head = el('div', 'srvrow');
    head.appendChild(el('span', 'srv-t', '관리자 명단 (서버)'));
    var tag = el('span', 'srv-tag' + (serverState === '최신' ? ' on' : ''), serverState);
    head.appendChild(tag);
    box.appendChild(head);

    var when = SERVER && SERVER.updatedAt ? SERVER.updatedAt.slice(0, 10) : '-';
    box.appendChild(el('div', 'srv-b',
      'v' + serverSeedVersion() + ' · ' + when +
      (DATA.edited ? ' · 이 기기에서 수정됨' : ' · 서버와 같음')));

    var nx = nextSched();
    if (nx) {
      var p = partsOfKey(nx.key);
      box.appendChild(el('div', 'srv-next',
        (p.y + '년 ' + (p.m + 1) + '월 ' + p.d + '일') + '부터 새 명단으로 바뀝니다' +
        (nx.note ? ' — ' + nx.note : '')));
    }

    var rb = el('button', 'btn sm wide', '서버에서 다시 받기');
    rb.type = 'button';
    rb.addEventListener('click', function () {
      rb.disabled = true; rb.textContent = '받는 중…';
      fetchServerCrew(function (ok) {
        rb.disabled = false; rb.textContent = '서버에서 다시 받기';
        if (!ok) { toast('서버에 연결하지 못했습니다'); return; }
        applySeedIfNeeded();
        homeSig = '';
        renderAll();
        toast(seedUpdateAvailable ? '새 명단이 있습니다' : '최신 명단입니다');
      });
    });
    box.appendChild(rb);
    return box;
  }

  function renderCrewSet() {
    if (!crewUnlocked) { renderCrewLock(); return; }
    ensureDraft();
    var body = $('crewSetBody');
    clear(body);

    var lockbar = el('div', 'lockbar');
    lockbar.appendChild(el('span', 'lockbar-t', '잠금 해제됨'));
    var lk = el('button', 'btn sm', '잠그기');
    lk.type = 'button';
    lk.addEventListener('click', function () {
      crewUnlocked = false; renderCrewSet(); toast('잠갔습니다');
    });
    lockbar.appendChild(lk);
    body.appendChild(lockbar);

    body.appendChild(serverInfoBox());

    var nxt = nextSched();
    if (nxt) {
      var np = partsOfKey(nxt.key);
      body.appendChild(el('p', 'note',
        '아래에서 고치는 것은 ' + (np.y + '.' + (np.m + 1) + '.' + np.d) + ' 전까지 쓰는 명단입니다. ' +
        '그날부터는 새 명단으로 자동으로 바뀝니다. 달력에서 지난 날짜를 열면 그때 명단이 그대로 나옵니다.'));
    }

    if (seedUpdateAvailable) {
      var nb = el('div', 'notice');
      nb.appendChild(el('div', 'notice-t', '새 기본 명단이 배포되었습니다'));
      nb.appendChild(el('div', 'notice-b',
        '이 휴대폰의 명단은 직접 수정한 상태라 자동으로 바뀌지 않았습니다. ' +
        '아래를 누르면 배포된 명단으로 맞춥니다. (직접 수정한 내용은 사라집니다)'));
      var nba = el('button', 'btn pri wide', '배포된 기본 명단 적용');
      nba.type = 'button';
      nba.addEventListener('click', function () {
        if (!requireUnlock()) return;
        if (!window.confirm('직접 수정한 명단을 버리고 배포된 명단으로 맞춥니다. 계속할까요?')) return;
        adoptSeed(); renderAll(); toast('기본 명단을 적용했습니다');
      });
      nb.appendChild(nba);
      body.appendChild(nb);
    }

    var seg = el('div', 'seg');
    TEAMS.forEach(function (t) {
      var b = el('button', 'segb', t + '조');
      b.type = 'button';
      b.setAttribute('aria-selected', t === editTeam ? 'true' : 'false');
      b.addEventListener('click', function () { editTeam = t; renderCrewSet(); });
      seg.appendChild(b);
    });
    body.appendChild(seg);

    var d = draft[editTeam];

    var lp = el('div', 'panel');
    var lh = el('div', 'panel-hd');
    lh.appendChild(el('span', 'panel-t', '교대조장'));
    lh.appendChild(el('span', 'panel-c', editTeam + '조 · 1명'));
    lp.appendChild(lh);
    var lb = el('div', 'panel-b');
    var li = el('input', 'inp');
    li.type = 'text'; li.value = d.leader; li.placeholder = '이름';
    li.setAttribute('aria-label', editTeam + '조 교대조장 이름');
    li.addEventListener('input', function () { d.leader = li.value; });
    lb.appendChild(li);
    lb.appendChild(el('p', 'note',
      '교대조장은 조당 1명입니다. 그날 주간인 조의 조장이 주간 교대조장으로, 야간인 조의 조장이 야간 교대조장으로 표시됩니다.'));
    lp.appendChild(lb);
    body.appendChild(lp);

    PLANTS.forEach(function (p) {
      var pan = el('div', 'panel');
      var ph = el('div', 'panel-hd');
      ph.appendChild(el('span', 'panel-t', p.label));
      var cnt = el('span', 'panel-c', d.factories[p.key].length + '명');
      ph.appendChild(cnt);
      pan.appendChild(ph);

      var pb = el('div', 'panel-b');
      var rows = el('div');
      pb.appendChild(rows);

      function paint() {
        clear(rows);
        var arr = d.factories[p.key];
        cnt.textContent = arr.length + '명';
        if (!arr.length) rows.appendChild(el('p', 'note', '등록된 조원이 없습니다. 아래 버튼으로 추가하세요.'));
        arr.forEach(function (nm, idx) {
          var board = idx === 0;                 // 맨 위가 보드
          var r = el('div', 'mrow' + (board ? ' board' : ''));
          r.appendChild(el('span', 'idx', board ? '보드' : String(idx + 1)));
          var inp = el('input', 'inp');
          inp.type = 'text'; inp.value = nm; inp.placeholder = '이름';
          inp.setAttribute('aria-label',
            p.label + ' ' + (board ? '보드' : (idx + 1) + '번') + ' 조원 이름');
          inp.addEventListener('input', function () { arr[idx] = inp.value; });
          r.appendChild(inp);

          // 순서 바꾸기 — 맨 위가 보드라 순서가 뜻을 가진다
          var mv = el('div', 'movb');
          function mover(dir, ic, label) {
            var b = el('button', 'mvb');
            b.type = 'button';
            b.setAttribute('aria-label', (idx + 1) + '번 조원을 ' + label);
            b.appendChild(icon(ic));
            var edge = dir < 0 ? idx === 0 : idx === arr.length - 1;
            if (edge) b.disabled = true;
            else b.addEventListener('click', function () {
              var t = arr[idx]; arr[idx] = arr[idx + dir]; arr[idx + dir] = t;
              paint();
            });
            return b;
          }
          mv.appendChild(mover(-1, 'up', '위로'));
          mv.appendChild(mover(1, 'down', '아래로'));
          r.appendChild(mv);

          var del = el('button', 'delb');
          del.type = 'button';
          del.setAttribute('aria-label', p.label + ' ' + (idx + 1) + '번 조원 삭제');
          del.appendChild(icon('trash'));
          del.addEventListener('click', function () { arr.splice(idx, 1); paint(); });
          r.appendChild(del);
          rows.appendChild(r);
        });
      }
      paint();

      var add = el('button', 'btn add', '+ 조원 추가');
      add.type = 'button';
      add.addEventListener('click', function () {
        d.factories[p.key].push('');
        paint();
        var ins = rows.querySelectorAll('input');
        if (ins.length) ins[ins.length - 1].focus();
      });
      pb.appendChild(add);
      pan.appendChild(pb);
      body.appendChild(pan);
    });

    var bar = el('div', 'savebar');
    var save = el('button', 'btn pri wide', '저장');
    save.type = 'button';
    save.addEventListener('click', function () {
      setActiveCrews(normCrews(draft));
      DATA.edited = true;
      DATA.seedVersion = serverSeedVersion();
      DATA.srvStamp = serverStamp();     // 이 서버 명단은 봤고, 내 것을 쓰기로 했다
      seedUpdateAvailable = false;
      draft = deepCopyCrews();
      if (saveStore()) { homeSig = ''; renderCrewSet(); renderHome(true); toast('저장했습니다'); }
      else toast('저장에 실패했습니다');
    });
    bar.appendChild(save);
    body.appendChild(bar);
    body.appendChild(el('p', 'note',
      '맨 위가 보드입니다. ▲▼ 로 순서를 바꾸세요. ' +
      '이름을 비워두고 저장하면 그 칸은 자동으로 삭제됩니다. 수정한 내용은 이 휴대폰에만 저장됩니다.'));

    body.appendChild(renderPinChange());
  }

  function renderPinChange() {
    var pan = el('div', 'panel');
    var hd = el('div', 'panel-hd');
    hd.appendChild(el('span', 'panel-t', '비밀번호 변경'));
    pan.appendChild(hd);
    var bd = el('div', 'pinbox');

    var cur = el('input', 'lock-in sm'); cur.type = 'password';
    cur.inputMode = 'numeric'; cur.autocomplete = 'off'; cur.maxLength = 12;
    cur.placeholder = '현재 비밀번호';
    var nw = el('input', 'lock-in sm'); nw.type = 'password';
    nw.inputMode = 'numeric'; nw.autocomplete = 'off'; nw.maxLength = 12;
    nw.placeholder = '새 비밀번호 (4~12자리 숫자)';
    var nw2 = el('input', 'lock-in sm'); nw2.type = 'password';
    nw2.inputMode = 'numeric'; nw2.autocomplete = 'off'; nw2.maxLength = 12;
    nw2.placeholder = '새 비밀번호 확인';
    bd.appendChild(cur); bd.appendChild(nw); bd.appendChild(nw2);

    var go2 = el('button', 'btn pri wide', '비밀번호 바꾸기');
    go2.type = 'button';
    go2.addEventListener('click', function () {
      if (!pinOk(cur.value)) { toast('현재 비밀번호가 다릅니다'); cur.focus(); return; }
      var v = String(nw.value || '');
      if (!/^[0-9]{4,12}$/.test(v)) { toast('새 비밀번호는 숫자 4~12자리여야 합니다'); nw.focus(); return; }
      if (v !== nw2.value) { toast('새 비밀번호가 서로 다릅니다'); nw2.focus(); return; }
      DATA.settings.pin = pinHash(v);
      if (saveStore()) {
        cur.value = nw.value = nw2.value = '';
        toast('비밀번호를 바꿨습니다');
      } else toast('저장에 실패했습니다');
    });
    bd.appendChild(go2);
    bd.appendChild(el('p', 'note',
      '남이 무심코 고치는 것을 막는 잠금입니다. 휴대폰 안에서만 확인하므로 ' +
      '작정하고 들여다보면 풀립니다. 중요한 비밀번호는 쓰지 마세요.'));
    pan.appendChild(bd);
    return pan;
  }

  /* ========== 공지사항 ========== */

  function renderNotice() {
    var body = $('noticeBody');
    clear(body);
    if (!NOTICES.length) {
      body.appendChild(el('div', 'empty-box', '등록된 공지가 없습니다.'));
      return;
    }
    NOTICES.forEach(function (n) {
      var pan = el('div', 'panel');
      var hd = el('div', 'panel-hd');
      var l = el('span', 'nt-hd');
      l.appendChild(el('span', 'panel-t', n.title));
      hd.appendChild(l);
      hd.appendChild(el('span', 'nt-d', n.date));
      pan.appendChild(hd);
      var b = el('div', 'panel-b');
      b.appendChild(el('div', 'nt-b sel', n.body));
      pan.appendChild(b);
      body.appendChild(pan);
    });
  }

  /* ========== 설정 ========== */

  var SET_TABS = [
    { key: 'pattern', label: '근무 패턴' },
    { key: 'app', label: '앱 설정' },
    { key: 'backup', label: '백업/복원' }
  ];
  var setTab = 'pattern';

  function renderSettings() {
    var seg = $('setSeg');
    clear(seg);
    SET_TABS.forEach(function (t) {
      var b = el('button', 'segb', t.label);
      b.type = 'button'; b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', t.key === setTab ? 'true' : 'false');
      b.addEventListener('click', function () { setTab = t.key; renderSettings(); });
      seg.appendChild(b);
    });
    var body = $('setBody');
    clear(body);
    if (setTab === 'pattern') body.appendChild(buildPattern());
    else if (setTab === 'app') body.appendChild(buildApp());
    else body.appendChild(buildBackup());
  }

  function kvPanel(title, cap, rows) {
    var pan = el('div', 'panel');
    var hd = el('div', 'panel-hd');
    hd.appendChild(el('span', 'panel-t', title));
    if (cap) hd.appendChild(el('span', 'panel-c', cap));
    pan.appendChild(hd);
    var b = el('div', 'panel-b');
    rows.forEach(function (kv) {
      var r = el('div', 'kv');
      r.appendChild(el('span', 'k', kv[0]));
      r.appendChild(el('span', 'v', kv[1]));
      b.appendChild(r);
    });
    pan.appendChild(b);
    return pan;
  }

  function buildPattern() {
    var f = document.createDocumentFragment();
    var tKey = todayKey(), s = shiftOf(tKey);
    f.appendChild(kvPanel('패턴', '12일 주기', [
      ['교대 방식', '4조 2교대'],
      ['근무 주기', '주 3일 → 휴무 3일 → 야 3일 → 휴무 3일'],
      ['주간', '08:00 – 20:00'],
      ['야간', '20:00 – 08:00 (익일)'],
      ['기준 시간대', '한국 표준시(KST)']
    ]));
    f.appendChild(kvPanel('오늘', fmtDot(tKey), [
      ['주간', s.day + '조'], ['야간', s.night + '조'],
      ['휴무', s.off.join('조 · ') + '조'], ['블록 진행', s.nth + '일차 / 3일']
    ]));
    var chk = el('button', 'btn wide', '근무 패턴 검증 실행');
    chk.type = 'button';
    chk.addEventListener('click', function () {
      var r = runSelfTest();
      toast('검증 ' + r.pass + '/' + r.total + (r.ok ? ' 통과' : ' 실패'));
    });
    f.appendChild(chk);
    f.appendChild(el('p', 'note', '근무 패턴은 코드에 고정되어 있어 임의로 바뀌지 않습니다.'));
    return f;
  }

  function buildApp() {
    var f = document.createDocumentFragment();
    var pan = el('div', 'panel');
    var hd = el('div', 'panel-hd');
    hd.appendChild(el('span', 'panel-t', '화면 테마'));
    pan.appendChild(hd);
    var b = el('div', 'panel-b');
    var seg = el('div', 'seg');
    seg.style.marginBottom = '0';
    [['dark', '다크'], ['light', '라이트'], ['auto', '기기 설정']].forEach(function (o) {
      var bt = el('button', 'segb', o[1]);
      bt.type = 'button';
      bt.setAttribute('aria-selected', DATA.settings.theme === o[0] ? 'true' : 'false');
      bt.addEventListener('click', function () {
        DATA.settings.theme = o[0]; saveStore(); applyTheme(); renderSettings();
      });
      seg.appendChild(bt);
    });
    b.appendChild(seg);
    pan.appendChild(b);
    f.appendChild(pan);

    f.appendChild(kvPanel('앱 정보', null, [
      ['관리자 명단', 'v' + serverSeedVersion() + ' · ' + serverState],
      ['명단 갱신일', (SERVER && SERVER.updatedAt) ? SERVER.updatedAt : '-'],
      ['현재 명단', DATA.edited ? '이 휴대폰에서 수정함' : '관리자 명단과 같음'],
      ['오프라인', '지원'],
      ['데이터 저장', '이 휴대폰'],
      ['서버로 보내는 것', '없음 (받기만 함)']
    ]));
    return f;
  }

  function buildBackup() {
    var f = document.createDocumentFragment();

    var ep = el('div', 'panel');
    var eh = el('div', 'panel-hd');
    eh.appendChild(el('span', 'panel-t', '내보내기'));
    ep.appendChild(eh);
    var eb = el('div', 'panel-b');
    var ta = el('textarea', 'inp');
    ta.readOnly = true;
    ta.value = JSON.stringify({ version: 1, crews: DATA.crews, sched: DATA.sched }, null, 2);
    ta.setAttribute('aria-label', '백업 데이터');
    eb.appendChild(ta);
    var er = el('div', 'btn-row');
    var copy = el('button', 'btn', '텍스트 복사');
    copy.type = 'button';
    copy.addEventListener('click', function () {
      ta.select();
      var done = false;
      try { done = document.execCommand('copy'); } catch (e) { done = false; }
      if (!done && navigator.clipboard) {
        navigator.clipboard.writeText(ta.value).then(
          function () { toast('복사했습니다'); }, function () { toast('복사하지 못했습니다'); });
        return;
      }
      toast(done ? '복사했습니다' : '복사하지 못했습니다');
    });
    var dl = el('button', 'btn', '파일로 저장');
    dl.type = 'button';
    dl.addEventListener('click', function () {
      try {
        var blob = new Blob([ta.value], { type: 'application/json' });
        var url = URL.createObjectURL(blob);
        var a = el('a'); a.href = url; a.download = 'shift-crew-backup.json';
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      } catch (e) { toast('저장하지 못했습니다'); }
    });
    er.appendChild(copy); er.appendChild(dl);
    eb.appendChild(er); ep.appendChild(eb);
    f.appendChild(ep);

    var ip = el('div', 'panel');
    var ih = el('div', 'panel-hd');
    ih.appendChild(el('span', 'panel-t', '복원'));
    ip.appendChild(ih);
    var ib = el('div', 'panel-b');
    var ita = el('textarea', 'inp');
    ita.placeholder = '백업 JSON을 붙여넣으세요';
    ita.setAttribute('aria-label', '복원할 백업 데이터');
    ib.appendChild(ita);
    var file = el('input');
    file.type = 'file'; file.accept = 'application/json,.json'; file.style.display = 'none';
    file.addEventListener('change', function () {
      var fl = file.files && file.files[0];
      if (!fl) return;
      var rd = new FileReader();
      rd.onload = function () { ita.value = String(rd.result || ''); toast('파일을 읽었습니다'); };
      rd.onerror = function () { toast('파일을 읽지 못했습니다'); };
      rd.readAsText(fl); file.value = '';
    });
    ib.appendChild(file);
    var ir = el('div', 'btn-row');
    var pick = el('button', 'btn', '파일 선택');
    pick.type = 'button';
    pick.addEventListener('click', function () { file.click(); });
    var apply = el('button', 'btn pri', '복원 적용');
    apply.type = 'button';
    apply.addEventListener('click', function () {
      var txt = ita.value.trim();
      if (!txt) { toast('복원할 내용이 없습니다'); return; }
      var parsed;
      try { parsed = JSON.parse(txt); } catch (e) { toast('JSON 형식이 아닙니다'); return; }
      if (!requireUnlock()) return;
      if (!window.confirm('현재 명단을 백업 내용으로 덮어씁니다. 계속할까요?')) return;
      var nz = normalize({ crews: parsed.crews || parsed, sched: parsed.sched });
      DATA.crews = nz.crews;
      DATA.sched = nz.sched;
      DATA.edited = true;
      DATA.seedVersion = serverSeedVersion();
      DATA.srvStamp = serverStamp();
      seedUpdateAvailable = false;
      draft = deepCopyCrews();
      saveStore(); homeSig = ''; renderAll(); toast('복원했습니다');
    });
    ir.appendChild(pick); ir.appendChild(apply);
    ib.appendChild(ir); ip.appendChild(ib);
    f.appendChild(ip);

    var reset = el('button', 'btn dan wide', '기본 명단으로 되돌리기');
    reset.type = 'button';
    reset.addEventListener('click', function () {
      if (!requireUnlock()) return;
      if (!window.confirm('이 휴대폰에서 수정한 명단을 지우고 배포된 기본 명단으로 되돌립니다. 계속할까요?')) return;
      adoptSeed(); renderAll(); toast('기본 명단으로 되돌렸습니다');
    });
    f.appendChild(reset);
    f.appendChild(el('p', 'note',
      '명단은 이 휴대폰에만 저장됩니다. 기기를 바꾸거나 브라우저 데이터를 지우면 사라지므로 백업을 보관해 두세요.'));
    return f;
  }

  /* ========== 탭 ========== */

  var TABS = [
    { key: 'home', label: '근무표', icon: 'cal', view: 'viewHome' },
    { key: 'status', label: '교대 현황', icon: 'users', view: 'viewStatus' },
    { key: 'crewset', label: '조 설정', icon: 'gear', view: 'viewCrewSet' },
    { key: 'notice', label: '공지사항', icon: 'bell', view: 'viewNotice' },
    { key: 'settings', label: '설정', icon: 'sliders', view: 'viewSet' }
  ];
  var tab = 'home';

  function go(key) {
    tab = key;
    TABS.forEach(function (t) { $(t.view).hidden = (t.key !== key); });
    var bs = $('tabbar').querySelectorAll('.tabb');
    for (var i = 0; i < bs.length; i++) {
      bs[i].setAttribute('aria-selected', bs[i].dataset.key === key ? 'true' : 'false');
    }
    if (key === 'home') { renderHome(true); renderCalendar(); }
    else if (key === 'status') renderStatus();
    else if (key === 'crewset') renderCrewSet();
    else if (key === 'notice') renderNotice();
    else if (key === 'settings') renderSettings();
    window.scrollTo(0, 0);
  }

  function renderAll() {
    renderHome(true);
    renderCalendar();
    if (tab === 'status') renderStatus();
    if (tab === 'crewset') renderCrewSet();
    if (tab === 'settings') renderSettings();
  }

  function applyTheme() {
    var t = DATA.settings.theme;
    if (t === 'light') document.documentElement.setAttribute('data-theme', 'light');
    else if (t === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');   // 기기 설정
  }

  /* ========== 시계 ========== */

  function tick() {
    var p = kstParts();
    $('ibDate').textContent = p.y + '.' + pad2(p.m + 1) + '.' + pad2(p.d) + ' (' + DOW[p.dow] + ')';
    $('ibClock').textContent = pad2(p.h) + ':' + pad2(p.mi) + ':' + pad2(p.s);
    renderHome(false);
    var tk = todayKey();
    if (tk !== tick.day) { tick.day = tk; renderCalendar(); }
  }
  tick.day = null;

  /* ========== 자체 검증 ========== */

  var TEST_CASES = [
    ['2026-08-21', 'B', 'D', 1, 'A,C'], ['2026-08-24', 'A', 'C', 1, 'B,D'],
    ['2026-08-26', 'A', 'C', 3, 'B,D'], ['2026-08-27', 'D', 'B', 1, 'A,C'],
    ['2026-08-29', 'D', 'B', 3, 'A,C'], ['2026-08-30', 'C', 'A', 1, 'B,D'],
    ['2026-09-01', 'C', 'A', 3, 'B,D'], ['2026-09-02', 'B', 'D', 1, 'A,C'],
    ['2026-09-05', 'A', 'C', 1, 'B,D'], ['2026-09-08', 'D', 'B', 1, 'A,C']
  ];

  function runSelfTest(quiet) {
    var rows = [], pass = 0;
    for (var i = 0; i < TEST_CASES.length; i++) {
      var c = TEST_CASES[i], q = c[0].split('-');
      var s = shiftOf(Date.UTC(+q[0], +q[1] - 1, +q[2]));
      var ok = s.day === c[1] && s.night === c[2] && s.nth === c[3] && s.off.join(',') === c[4];
      if (ok) pass++;
      rows.push({ '날짜': c[0], '주간': s.day, '야간': s.night,
        '일차': s.nth + '일차', '휴무': s.off.join(', '), '결과': ok ? 'PASS' : 'FAIL' });
    }
    if (!quiet && typeof console !== 'undefined') {
      console.log('%c[근무표 검증] ' + pass + '/' + TEST_CASES.length +
        (pass === TEST_CASES.length ? ' ALL PASS' : ' FAIL'),
        'font-weight:bold;color:' + (pass === TEST_CASES.length ? '#5ec08c' : '#e0685c'));
      if (console.table) console.table(rows); else console.log(rows);
    }
    return { pass: pass, total: TEST_CASES.length, ok: pass === TEST_CASES.length, rows: rows };
  }

  /* ========== 초기화 ========== */

  function init() {
    var cached = readServerCache();
    if (cached) applyServer(cached, '저장본');   // 비행기 모드에서도 바로 뜬다
    loadStore();
    applyTheme();

    setIcon($('hdMenu'), 'menu');
    setIcon($('hdBell'), 'bell');
    setIcon($('calPrev'), 'left');
    setIcon($('calNext'), 'right');
    setIcon($('sheetPrev'), 'left');
    setIcon($('sheetNext'), 'right');

    $('btnToday').insertBefore(icon('cal'), $('btnToday').firstChild);
    $('btnStatus').insertBefore(icon('users'), $('btnStatus').firstChild);
    $('calToggle').insertBefore(icon('cal'), $('calToggle').firstChild);

    var dow = document.querySelector('.dow');
    for (var i = 0; i < 7; i++) dow.appendChild(el('span', 'd' + i, DOW[i]));

    var tb = $('tabbar');
    TABS.forEach(function (t) {
      var b = el('button', 'tabb');
      b.type = 'button'; b.dataset.key = t.key; b.setAttribute('role', 'tab');
      b.appendChild(icon(t.icon));
      b.appendChild(el('span', null, t.label));
      b.addEventListener('click', function () { go(t.key); });
      tb.appendChild(b);
    });

    var p = partsOfKey(todayKey());
    viewY = p.y; viewM = p.m;
    weekStart = sundayOf(todayKey());

    tick();
    go('home');
    setInterval(tick, 1000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) tick(); });

    $('hdMenu').addEventListener('click', function () { go('settings'); });
    $('hdBell').addEventListener('click', function () { go('notice'); });
    $('btnToday').addEventListener('click', function () { calToToday(); toast('오늘로 이동'); });
    $('btnStatus').addEventListener('click', function () { go('status'); });
    $('calPrev').addEventListener('click', function () { calMove(-1); });
    $('calNext').addEventListener('click', function () { calMove(1); });
    $('calToggle').addEventListener('click', function () {
      calMode = (calMode === 'two') ? 'month' : 'two';
      var lab = $('calToggle').querySelector('span');
      lab.textContent = (calMode === 'two') ? '전체 달력' : '2주 보기';
      if (calMode === 'two') weekStart = sundayOf(todayKey());
      else { var q = partsOfKey(todayKey()); viewY = q.y; viewM = q.m; }
      renderCalendar();
    });

    $('calGrid').addEventListener('click', function (e) {
      var t = e.target;
      while (t && t !== this && !(t.classList && t.classList.contains('cd'))) t = t.parentNode;
      if (!t || t === this || !t.dataset || !t.dataset.key) return;
      openSheet(Number(t.dataset.key));
    });

    $('sheetClose').addEventListener('click', closeSheet);
    $('sheetPrev').addEventListener('click', function () { moveSheet(-1); });
    $('sheetNext').addEventListener('click', function () { moveSheet(1); });
    $('backdrop').addEventListener('click', closeSheet);
    document.addEventListener('keydown', function (e) {
      if (!sheetOpen) return;
      if (e.key === 'Escape') closeSheet();
      else if (e.key === 'ArrowLeft') moveSheet(-1);
      else if (e.key === 'ArrowRight') moveSheet(1);
    });

    runSelfTest();

    // 서버(crew.json) 확인은 화면을 다 그린 뒤에. 실패하면 조용히 넘어간다.
    fetchServerCrew(function (ok) {
      if (!ok) return;
      applySeedIfNeeded();
      homeSig = '';
      renderAll();
    });

    window.SHIFT = {
      shiftOf: shiftOf, runSelfTest: runSelfTest, keyOf: keyOf, currentShift: currentShift,
      todayKey: todayKey, crewsAt: crewsAt, membersOf: membersOf, leaderOf: leaderOf,
      nextSched: nextSched, sched: function () { return DATA.sched; },
      data: function () { return DATA; }, go: go, openSheet: openSheet,
      seedVersion: SEED_VERSION, adoptSeed: adoptSeed,
      staff: function () { return serverStaff(); },
      server: function () {
        return { state: serverState, version: serverSeedVersion(), updatedAt: SERVER ? SERVER.updatedAt : '' };
      },
      refreshServer: fetchServerCrew
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function (e) {
        console.warn('SW 등록 실패:', e);
      });
    });
  }
})();
