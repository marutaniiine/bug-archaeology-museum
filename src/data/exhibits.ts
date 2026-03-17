export type Era = 'ancient' | 'classic' | 'modern' | 'contemporary'

export interface Exhibit {
  id: string
  era: Era
  year: string           // 例: "1969", "circa 1970s"
  name: string           // バグ名 (日本語)
  nameEn: string         // バグ名 (英語/原語)
  origin: string         // 発生源 (システム・言語・プロジェクト名)
  description: string    // バグの説明
  code: string           // バグを含むコード例
  bugLine: number        // バグのある行 (1-indexed)
  explanation: string    // バグの詳細説明
  impact: string         // 実際の影響・結果
  lesson: string         // この バグから学ぶべき教訓
  rarity: 1 | 2 | 3     // 1=ありふれた 2=珍しい 3=伝説的
  tags: string[]
}

export const exhibits: Exhibit[] = [
  {
    id: 'y2k',
    era: 'classic',
    year: '1999',
    name: 'Y2K問題',
    nameEn: 'Year 2000 Problem',
    origin: 'COBOLベース金融・行政システム全般',
    description: '西暦を2桁で保存したため、2000年を1900年と誤認する',
    code: `// 1999年のコード
function getAge(birthYear2digit) {
  const currentYear = 99  // 1999年
  return currentYear - birthYear2digit
}

// 2000年になると…
const currentYear = 0   // 2000年 → "00"
// 1975年生まれ → age = 0 - 75 = -75 歳！`,
    bugLine: 7,
    explanation: 'メモリ節約のため西暦を下2桁のみ保存する慣行が蔓延した。1975年→75、1999年→99。しかし2000年は"00"となり、99より小さく見えてしまう。「00 < 99」なので計算が狂う。',
    impact: '世界的なパニック。修正費用は推定3000億ドル超。航空機制御、銀行システム、信号機などへの影響が懸念され、Y2K対策産業が生まれた。',
    lesson: '「今は十分」という最適化が未来の負債になる。日付・時刻の扱いは常に将来を見据えて設計せよ。',
    rarity: 3,
    tags: ['日付', 'COBOL', '整数オーバーフロー', '歴史的'],
  },
  {
    id: 'ariane5',
    era: 'classic',
    year: '1996',
    name: 'アリアン5爆発事故',
    nameEn: 'Ariane 5 Flight 501',
    origin: 'ESA アリアン5ロケット 慣性参照システム',
    description: '64ビット浮動小数点数を16ビット整数に変換した際にオーバーフロー',
    code: `// アリアン4から流用したコード (64bit→16bit変換)
float64 horizontal_velocity = 32768.5  // アリアン5の速度
int16 velocity_packed = (int16)horizontal_velocity
//                       ^^^^^^^^^^^^^^^^^^^^^^^^^^^
// int16の最大値は32767！
// 32768.5 はオーバーフローして -32767 になる
// → 誤った姿勢制御 → 自己破壊`,
    bugLine: 3,
    explanation: 'アリアン4では水平速度がint16の範囲内に収まることが保証されていたが、アリアン5は高速化により速度が増大した。コードはアリアン4から流用され、範囲チェックがなかった。',
    impact: '打上げ37秒後に機体が空中分解、自爆。損失額は5億ドル以上。10年の開発期間が無駄に。',
    lesson: 'コードを再利用する際は元の前提条件を検証せよ。型変換は静かに失敗する。',
    rarity: 3,
    tags: ['オーバーフロー', '型変換', '宇宙', '再利用'],
  },
  {
    id: 'mars-climate',
    era: 'classic',
    year: '1999',
    name: 'マーズ・クライメイト・オービター単位混在',
    nameEn: 'Mars Climate Orbiter Unit Mismatch',
    origin: 'NASA マーズ・クライメイト・オービター',
    description: 'ヤード・ポンド法とメートル法の単位混在により機体消失',
    code: `// チームA (NASA): SI単位系を期待
function applyThrust(force_newtons: number) {
  spacecraft.velocity += force_newtons / mass_kg
}

// チームB (Lockheed Martin): ポンド力で送信
const thrustData = 4.45  // これはポンド力
//                       // 1 lbf = 4.45 N
applyThrust(thrustData)  // ← 4.45 N として処理
//                          正解は 4.45 × 4.45 ≈ 19.8 N`,
    bugLine: 9,
    explanation: 'Lockheed Martinのソフトウェアがポンド力(lbf)でスラストデータを出力し、NASAのシステムがニュートン(N)として受け取った。この約4.45倍の誤差が積み重なり軌道が大きくずれた。',
    impact: '3億2700万ドルのミッションが失敗。探査機は火星大気に突入し消失。',
    lesson: '単位は型の一部。APIの境界では必ず単位を明示し、変換を自動化せよ。',
    rarity: 3,
    tags: ['単位', 'NASA', 'インターフェース', '計算誤差'],
  },
  {
    id: 'off-by-one',
    era: 'ancient',
    year: '1970s〜',
    name: 'フェンスポスト誤差',
    nameEn: 'Off-by-one Error (Fencepost Error)',
    origin: 'ほぼあらゆる配列操作コード',
    description: '100メートルに10メートル間隔でフェンスを立てるとき、ポストは何本必要か？',
    code: `// バグあり: 100個の要素を処理するつもり
const arr = new Array(100).fill(0)

for (let i = 1; i <= 100; i++) {  // ← バグ！
  arr[i] = i * 2   // i=100 のとき arr[100] は存在しない
}                  // → undefined に書き込み (or 例外)

// 正しくは:
for (let i = 0; i < 100; i++) {  // 0-indexed
  arr[i] = i * 2
}`,
    bugLine: 4,
    explanation: 'フェンスの柱10本に区間は9つ。配列のインデックスは0始まりなのに1から始めたり、`< length` を `<= length` にしたりする誤り。コードで最も頻出するバグの一つ。',
    impact: 'バッファオーバーラン、データの欠損・重複、セキュリティ脆弱性(CVE多数)の原因となる。',
    lesson: 'ループ境界は必ずテストせよ。「最初」「最後」「空」「1要素」の4ケースを常に確認。',
    rarity: 1,
    tags: ['配列', 'ループ', '境界値', '古典'],
  },
  {
    id: 'null-pointer',
    era: 'ancient',
    year: '1965',
    name: 'ヌルポインタ参照',
    nameEn: 'Null Pointer Dereference',
    origin: 'ALGOL W (Tony Hoaré設計)',
    description: 'nullへの参照を「10億ドルの間違い」と設計者自身が後悔',
    code: `// C言語の例
struct Node {
  int value;
  struct Node* next;
};

struct Node* find(struct Node* head, int target) {
  while (head->value != target) {  // ← head が NULL のとき crash!
    head = head->next;
  }
  return head;
}

find(NULL, 42);  // セグメンテーション違反`,
    bugLine: 8,
    explanation: 'Tony Hoareが1965年にnull参照を発明。「存在しない」を表すために便利だが、チェックを忘れると即座にクラッシュ。C言語では最多のクラッシュ原因。Java, C#でも頻出。',
    impact: '全プログラミング言語で最多クラッシュ原因。設計者Hoareは「10億ドルの間違いだった」と後悔。',
    lesson: 'nullチェックを怠るな。現代言語はOptionType/nullableで安全化している。',
    rarity: 1,
    tags: ['null', 'C言語', 'ポインタ', 'クラッシュ'],
  },
  {
    id: 'integer-overflow',
    era: 'modern',
    year: '2004',
    name: '二分探索オーバーフロー',
    nameEn: 'Binary Search Overflow',
    origin: 'Java JDK Arrays.binarySearch (Joshua Bloch発見)',
    description: '教科書の二分探索コードに20年間潜んでいた整数オーバーフロー',
    code: `// 20年間「正しい」とされた教科書コード
int binarySearch(int[] arr, int target) {
  int low = 0, high = arr.length - 1
  while (low <= high) {
    int mid = (low + high) / 2  // ← バグ！
    //        ^^^^^^^^^^^^^^
    // low=1_000_000_000, high=2_000_000_000 のとき
    // 合計が int の最大値(2^31-1)を超えてオーバーフロー
    // 正解: mid = low + (high - low) / 2
    if (arr[mid] == target) return mid
    ...
  }
}`,
    bugLine: 5,
    explanation: '1946年の最初の二分探索実装から1962年の最初の正しい実装まで16年。JDKのバグは2006年に発見。`(low + high)`が`int`の最大値を超えると負になり、配列外参照が発生する。',
    impact: 'JavaのJDKに2006年まで存在。大規模配列でのみ発症するため長年見落とされた。',
    lesson: '中間値計算では加算でなく差分を使え: `mid = low + (high - low) / 2`',
    rarity: 2,
    tags: ['オーバーフロー', 'アルゴリズム', 'Java', '教科書'],
  },
  {
    id: 'floating-point',
    era: 'modern',
    year: '1991',
    name: 'パトリオットミサイル浮動小数点誤差',
    nameEn: 'Patriot Missile Floating Point Bug',
    origin: 'MIM-104 パトリオットミサイル防衛システム',
    description: '1/10秒を2進数で表せないことによる時刻ずれ',
    code: `// 1/10 を 24ビット固定小数点で表現すると...
// 0.1 (10進) = 0.0001100110011... (2進、無限循環)
// 24ビットで打ち切ると誤差が生じる

let time = 0.0
for (let i = 0; i < 100 * 3600; i++) {  // 100時間
  time += 0.1  // 0.1秒ずつ加算
}
// 期待値: 36000.0 秒
// 実際値: 36000.0 + 誤差(0.3433秒分)
// → ミサイル追跡が343メートルずれる`,
    bugLine: 7,
    explanation: '0.1は2進数で無限循環小数。24ビット固定小数点での誤差は約0.000000095。100時間加算すると誤差が0.34秒に拡大。スカッドミサイルは秒速1.5kmなので、0.34秒で500m以上移動する。',
    impact: '湾岸戦争中、サウジアラビアのダーランでスカッドミサイルが撃破失敗。兵士28名死亡、98名負傷。',
    lesson: '浮動小数点の誤差は積み重なる。長時間動くシステムでは誤差の蓄積を設計に織り込め。',
    rarity: 3,
    tags: ['浮動小数点', '軍事', '時刻', '精度'],
  },
  {
    id: 'undefined-behavior',
    era: 'modern',
    year: '2000s〜',
    name: 'C言語未定義動作の悪夢',
    nameEn: 'C Undefined Behavior',
    origin: 'C/C++ 標準規格',
    description: 'コンパイラが「あり得ない」と最適化して消えるnullチェック',
    code: `// Linux カーネルに実際にあったコード (簡略化)
char *p = alloc_buffer()  // NULLを返すことがある

if (p == NULL) {
  return error;  // ← コンパイラが「p使ってるんだからNULLじゃない」
}                //   と判断してこのチェックを削除！

*p = 0  // ← p が NULL でも「コンパイラ最適化後は」ここに到達`,
    bugLine: 4,
    explanation: '未定義動作(UB)では「何が起きてもよい」とC標準が規定。コンパイラはNULLポインタを決して参照しないと仮定して最適化する。するとNULLチェックが「論理的に不要」として削除される。',
    impact: 'Linuxカーネルのセキュリティ脆弱性(CVE-2009-1897)。意図したセキュリティチェックが最適化で消える。',
    lesson: 'C/C++の未定義動作は「予期せぬ消去」を引き起こす。安全な言語か、静的解析ツールを使え。',
    rarity: 2,
    tags: ['C言語', '最適化', 'セキュリティ', 'カーネル'],
  },
  {
    id: 'race-condition',
    era: 'modern',
    year: '1985',
    name: 'Therac-25 放射線過剰照射',
    nameEn: 'Therac-25 Race Condition',
    origin: 'AECL Therac-25 医療放射線装置',
    description: '競合状態により放射線量が100倍に',
    code: `// 簡略化した競合状態の例
let mode = 'LOW_POWER'
let ready = false

// スレッド1: オペレーター入力
function setHighPower() {
  mode = 'HIGH_POWER'  // ← ステップ1
  ready = true          // ← ステップ2
}

// スレッド2: 装置制御 (並行実行)
function fire() {
  if (ready && mode == 'LOW_POWER') {
    //       ← ステップ1完了後、ステップ2前に割り込み
    // mode は HIGH_POWER だが ready は false → 何もしない
    fireLowPower()  // 実際は HIGH_POWER なのに LOW_POWER設定で照射
  }
}`,
    bugLine: 13,
    explanation: '前機種Therac-20はハードウェアインターロックがあった。Therac-25でソフトウェアのみに変更したが、競合状態のバグを引き継いだ。タイミングによって安全チェックが素通りする。',
    impact: '6件の放射線過剰照射事故。3名死亡、数名が重傷。医療ソフトウェア安全性研究の原点となった。',
    lesson: '並行処理には原子的操作(atomic)が必要。安全クリティカルな機能をソフトウェアのみに依存するな。',
    rarity: 3,
    tags: ['競合状態', '医療', 'スレッド', '安全性'],
  },
  {
    id: 'sql-injection',
    era: 'contemporary',
    year: '1998〜',
    name: 'SQLインジェクション',
    nameEn: 'SQL Injection',
    origin: 'あらゆるWebアプリケーション',
    description: '入力に悪意あるSQLを混入してデータベースを乗っ取る',
    code: `// 脆弱なログイン処理
app.post('/login', (req, res) => {
  const query = \`
    SELECT * FROM users
    WHERE name = '\${req.body.username}'
    AND password = '\${req.body.password}'
  \`  // ← ユーザー入力を直接埋め込み
  db.query(query)
})

// 攻撃者の入力:
// username: admin'--
// password: なんでもよい
// 生成されるSQL:
// SELECT * FROM users WHERE name = 'admin'--' AND password = '...'
// --以降はコメントになり、パスワードチェックが消える！`,
    bugLine: 5,
    explanation: 'ユーザー入力をそのままSQL文字列に連結すると、入力にSQL構文を混入できる。`\'--`でコメントアウト、`; DROP TABLE`でテーブル削除など多彩な攻撃が可能。',
    impact: '2007年のHartford Courant、2009年のHertzなど無数の事件。OWASPの最重要脆弱性の一つ。',
    lesson: 'プリペアドステートメント(パラメータ化クエリ)を常に使え。文字列連結でSQLを構築するな。',
    rarity: 1,
    tags: ['SQL', 'セキュリティ', 'Webアプリ', '入力検証'],
  },
  {
    id: 'heartbleed',
    era: 'contemporary',
    year: '2014',
    name: 'Heartbleed',
    nameEn: 'Heartbleed (CVE-2014-0160)',
    origin: 'OpenSSL 1.0.1〜1.0.1f',
    description: 'TLSハートビート実装のバッファ境界チェック漏れ',
    code: `// OpenSSLのハートビート処理 (簡略化)
void handle_heartbeat(uint8_t* payload, int claimed_length) {
  // ← claimed_length の実際の検証なし！
  uint8_t* response = malloc(claimed_length)
  memcpy(response, payload, claimed_length)
  //     ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  // payload が 1バイトなのに claimed_length = 65535 と偽ると
  // payload の後ろにあるメモリ 65KB を返してしまう！
  send(response)
}`,
    bugLine: 3,
    explanation: 'ハートビートはTLS接続の生死確認機能。「n バイト送ったからn バイト返して」という仕組みだが、実際に送ったバイト数を検証しなかった。攻撃者は1バイト送って64KBを要求できた。',
    impact: 'インターネットの17%のHTTPSサーバーが影響。秘密鍵、パスワード、セッショントークンが盗まれる可能性。修正に数億ドル、数週間の緊急対応。',
    lesson: 'ユーザー供給の長さフィールドを信用するな。実際のデータ長を必ず検証せよ。',
    rarity: 3,
    tags: ['バッファオーバーリード', 'OpenSSL', 'TLS', 'セキュリティ'],
  },
  {
    id: 'async-await-trap',
    era: 'contemporary',
    year: '2010s〜',
    name: '非同期ループの罠',
    nameEn: 'Async Loop Anti-pattern',
    origin: 'JavaScript / async-await',
    description: 'forEachはawaitを待たない',
    code: `// バグあり: forEach は async を無視する
async function processAll(items) {
  let results = []
  items.forEach(async (item) => {  // ← バグ！
    const result = await fetchData(item)
    results.push(result)
  })
  return results  // ← 空配列が返る！awaitが完了前にreturn
}

// 正しくは:
async function processAll(items) {
  return Promise.all(items.map(item => fetchData(item)))
}`,
    bugLine: 4,
    explanation: '`forEach`のコールバックを`async`にしても、`forEach`自体は返されたPromiseを無視する。forEachは「async関数を呼んだ」だけで完了し、内部のawaitを待たずにreturnに到達する。',
    impact: 'テスト環境では通る(空配列で返るが例外は出ない)が本番で動かない。デバッグが非常に困難。',
    lesson: 'forEach + async は組み合わせるな。`for...of` か `Promise.all + map` を使え。',
    rarity: 1,
    tags: ['JavaScript', 'async', '非同期', '現代'],
  },
  {
    id: 'timezone',
    era: 'contemporary',
    year: '2000s〜',
    name: 'タイムゾーン地獄',
    nameEn: 'Timezone Hell',
    origin: 'あらゆるグローバルWebサービス',
    description: 'サマータイム・タイムゾーン変更が引き起こす日時計算の地獄',
    code: `// 「1日後」を求める (一見正しそう)
const tomorrow = new Date()
tomorrow.setDate(tomorrow.getDate() + 1)

// サマータイム切り替え日 (例: 3月13日 → 14日)
// その日は 23時間しかない！
// 午前1時 + 24時間 = 翌日午前1時 ← 正しい？
// でも 午前0時30分 + 24時間 = 翌々日 0時30分 になることも

// 本当に「次の日の同じ時刻」が欲しいなら:
// date-fns の addDays や Day.js を使うべき`,
    bugLine: 3,
    explanation: 'サマータイムがある地域では、1日=86400秒とは限らない。23時間の日も25時間の日もある。`setDate(+1)`は「カレンダーの翌日」を返すが、`+86400000ms`は「24時間後」を返す。これが混同される。',
    impact: '予約システム、定期実行バッチ、ログ集計など様々な場所で発生。アリゾナ州やインドは独自タイムゾーンを持ち計算を複雑にする。',
    lesson: '日時計算には実績あるライブラリを使え。タイムゾーンを意識してDBはUTC保存を徹底せよ。',
    rarity: 2,
    tags: ['タイムゾーン', '日付', 'JavaScript', 'サマータイム'],
  },
  {
    id: 'nan-comparison',
    era: 'contemporary',
    year: '1985〜',
    name: 'NaN自己不等式',
    nameEn: 'NaN ≠ NaN',
    origin: 'IEEE 754 浮動小数点標準',
    description: 'NaNだけが「自分自身と等しくない」という奇妙な公理',
    code: `const x = NaN

console.log(x === x)    // false ← NaN は自分自身と等しくない！
console.log(x !== x)    // true

// よくあるバグ
function hasNaN(arr) {
  return arr.includes(NaN)  // ← false を返す！
  // includes は === で比較するため NaN を見つけられない
}

hasNaN([1, NaN, 3])  // false（バグ）

// 正しくは:
arr.some(x => Number.isNaN(x))`,
    bugLine: 3,
    explanation: 'IEEE 754で「NaNは比較不能」と定義されているため、NaN === NaN は false。これはsortやincludesなど===を内部で使うほぼすべての関数に影響する。Number.isNaN()だけが正しく判定できる。',
    impact: 'データ検証、フィルタリング、ソートで見えないバグを生む。フォームの数値入力処理で頻出。',
    lesson: 'NaNの検出にはNumber.isNaN()のみを使え。isNaN()(グローバル)はisNaN("hello")がtrueになる別の罠がある。',
    rarity: 2,
    tags: ['JavaScript', 'NaN', '浮動小数点', 'IEEE754'],
  },
  {
    id: 'closure-loop',
    era: 'modern',
    year: '1990s〜',
    name: 'クロージャとループ変数の罠',
    nameEn: 'Closure in Loop Bug',
    origin: 'JavaScript / Python / 関数型言語',
    description: 'ループ内のクロージャが全て同じ変数を参照する',
    code: `// 古典的なJavaScriptバグ
var funcs = []
for (var i = 0; i < 3; i++) {
  funcs.push(function() {
    console.log(i)  // ← バグ！
  })
}
funcs[0]()  // 3 (0 ではない)
funcs[1]()  // 3 (1 ではない)
funcs[2]()  // 3 (2 ではない)
// var i はループ後も生き続け、値は最終値 3

// 修正: let を使う (ブロックスコープ)
for (let i = 0; i < 3; i++) { ... }`,
    bugLine: 5,
    explanation: '`var`はブロックスコープを持たず、関数スコープのみ。ループで作られた関数は全て同じ`i`変数を参照し、実行時には既にループが終わった後の値`3`を参照する。`let`はイテレーションごとに新しいバインディングを作る。',
    impact: 'イベントハンドラ登録、配列へのコールバック追加で頻発。デバッグが難しく初学者の鬼門。',
    lesson: '`var`は使うな。`let`と`const`を使え。クロージャが何を「閉じ込めているか」を意識せよ。',
    rarity: 1,
    tags: ['JavaScript', 'クロージャ', 'スコープ', 'var'],
  },
]

export const ERA_LABELS: Record<Era, string> = {
  ancient: '太古 (〜1970s)',
  classic: 'クラシック (1970s〜1990s)',
  modern: '近代 (1990s〜2010s)',
  contemporary: '現代 (2010s〜)',
}
