// Bank 30 Soal Koding Block Scratch - Mapel: Koding dan Kecerdasan Artifisial

export const SUBJECT_NAME = "Koding dan Kecerdasan Artifisial";

export const TOPICS = [
  "Pengenalan Scratch & Blok",
  "Gerakan & Koordinat (X, Y)",
  "Perulangan & Logika Kontrol",
  "Kejadian, Sensor & Siaran",
  "Variabel, Operator & Debugging",
  "Scratch & Kecerdasan Artifisial"
];

export const QUESTIONS = [
  // ================= BAB 1: Pengenalan Scratch & Blok (1-5) =================
  {
    id: 1,
    topic: TOPICS[0],
    question: "Pada antarmuka Scratch, area tempat Sprite bergerak dan menampilkan hasil animasi atau game disebut...",
    blocks: null,
    options: [
      "Stage (Panggung)",
      "Block Palette",
      "Backpack",
      "Costumes Editor"
    ],
    correctIndex: 0,
    hint: "Tempat di mana karakter tampil dan pertunjukan berjalan.",
    explanation: "Stage (Panggung) adalah area kanvas utama tempat Sprite beraksi dan latar belakang (Backdrop) ditampilkan."
  },
  {
    id: 2,
    topic: TOPICS[0],
    question: "Perhatikan blok berbentuk topi (Hat Block) di bawah ini. Apa fungsi utama blok tersebut dalam proyek Scratch?",
    blocks: [
      { type: "hat", cat: "events", text: ["ketika", { icon: "flag" }, "diklik"] }
    ],
    options: [
      "Menghentikan seluruh skrip yang sedang berjalan",
      "Memulai eksekusi skrip saat tombol Bendera Hijau ditekan",
      "Mengganti latar belakang panggung secara otomatis",
      "Menghapus semua sprite dari panggung"
    ],
    correctIndex: 1,
    hint: "Ikon bendera hijau berada di bagian atas Stage untuk memulai program.",
    explanation: "Blok 'ketika bendera hijau diklik' adalah blok pemicu (Events) paling umum untuk memulai jalannya program Scratch."
  },
  {
    id: 3,
    topic: TOPICS[0],
    question: "Blok-blok pada kategori Looks (Tampilan) di Scratch ditandai dengan warna apa, dan apa salah satu fungsinya?",
    blocks: [
      { type: "stack", cat: "looks", text: ["katakan", { input: "Halo AI!" }, "selama", { input: "2" }, "detik"] }
    ],
    options: [
      "Biru — untuk memutar musik latar",
      "Kuning — untuk mengulang perintah",
      "Ungu — untuk mengatur ucapan, kostum, dan ukuran sprite",
      "Hijau — untuk menghitung operasi matematika"
    ],
    correctIndex: 2,
    hint: "Lihat warna blok 'katakan Halo AI!' di atas.",
    explanation: "Kategori Looks berwarna ungu, digunakan untuk mengubah tampilan sprite seperti berbicara, mengganti kostum, atau menyembunyikan/memunculkan sprite."
  },
  {
    id: 4,
    topic: TOPICS[0],
    question: "Mengapa blok-blok di Scratch dirancang seperti potongan puzzle yang saling mengunci (snap together)?",
    blocks: [
      { type: "hat", cat: "events", text: ["ketika", { icon: "flag" }, "diklik"] },
      { type: "stack", cat: "motion", text: ["gerak", { input: "10" }, "langkah"] },
      { type: "stack", cat: "sound", text: ["mainkan suara", { dropdown: "Meow" }] }
    ],
    options: [
      "Agar siswa tidak perlu mengetik sintaks rumit dan terhindar dari typo kode",
      "Supaya program hanya bisa berjalan di komputer mahal",
      "Agar warna layar menjadi lebih gelap saat malam hari",
      "Karena blok tidak dapat dijalankan secara berurutan"
    ],
    correctIndex: 0,
    hint: "Pemrograman visual memudahkan pemula menyusun logika tanpa kesalahan titik koma atau salah ketik.",
    explanation: "Block-based coding seperti Scratch mencegah syntax error (kesalahan penulisan kode) sehingga pelajar dapat fokus pada logika pemrograman."
  },
  {
    id: 5,
    topic: TOPICS[0],
    question: "Apa perbedaan utama antara Sprite dan Backdrop di Scratch?",
    blocks: null,
    options: [
      "Sprite adalah suara latar, sedangkan Backdrop adalah tombol kontrol",
      "Sprite adalah objek/karakter yang bisa diprogram bergerak, sedangkan Backdrop adalah gambar latar panggung",
      "Sprite hanya berbentuk teks, sedangkan Backdrop hanya berbentuk video",
      "Tidak ada perbedaan, keduanya memiliki nama yang sama"
    ],
    correctIndex: 1,
    hint: "Kucing oranye Scratch adalah contoh Sprite, sedangkan gambar luar angkasa di belakangnya adalah Backdrop.",
    explanation: "Sprite merupakan aktor/objek yang menjalankan skrip gerakan atau interaksi, sementara Backdrop adalah gambar latar belakang Stage."
  },

  // ================= BAB 2: Gerakan & Koordinat (X, Y) (6-10) =================
  {
    id: 6,
    topic: TOPICS[1],
    question: "Di panggung (Stage) Scratch, titik pusat koordinat tepat di tengah layar berada pada posisi...",
    blocks: [
      { type: "stack", cat: "motion", text: ["pergi ke x:", { input: "?" }, "y:", { input: "?" }] }
    ],
    options: [
      "x: 100, y: 100",
      "x: 0, y: 0",
      "x: -240, y: 180",
      "x: 480, y: 360"
    ],
    correctIndex: 1,
    hint: "Sumbu X horizontal dan sumbu Y vertikal berpotongan di titik nol.",
    explanation: "Stage Scratch memiliki lebar -240 hingga 240 (sumbu X) dan tinggi -180 hingga 180 (sumbu Y), dengan pusat di (0, 0)."
  },
  {
    id: 7,
    topic: TOPICS[1],
    question: "Jika sebuah Sprite awalnya berada di (x: 0, y: 0), di manakah posisi akhirnya setelah blok berikut dijalankan?",
    blocks: [
      { type: "hat", cat: "events", text: ["ketika", { icon: "flag" }, "diklik"] },
      { type: "stack", cat: "motion", text: ["ubah x sebesar", { input: "50" }] },
      { type: "stack", cat: "motion", text: ["ubah y sebesar", { input: "-30" }] }
    ],
    options: [
      "x: 50, y: 30",
      "x: -50, y: 30",
      "x: 50, y: -30",
      "x: 0, y: 20"
    ],
    correctIndex: 2,
    hint: "Ubah X positif berarti ke kanan, ubah Y negatif berarti ke bawah.",
    explanation: "Dari (0,0), menambah x sebesar 50 menjadi x = 50, dan mengubah y sebesar -30 menjadi y = -30 (50 ke kanan, 30 ke bawah)."
  },
  {
    id: 8,
    topic: TOPICS[1],
    question: "Apa efek dari menjalankan blok 'jika di pinggir, pantulkan' setelah Sprite terus bergerak?",
    blocks: [
      { type: "stack", cat: "motion", text: ["gerak", { input: "15" }, "langkah"] },
      { type: "stack", cat: "motion", text: ["jika di pinggir, pantulkan"] }
    ],
    options: [
      "Sprite berhenti selamanya di tepi layar",
      "Sprite menghilang keluar dari Stage",
      "Sprite berbalik arah ketika menyentuh batas tepi Stage",
      "Sprite berubah ukuran menjadi sangat besar"
    ],
    correctIndex: 2,
    hint: "Kata kunci: 'pantulkan' (bounce).",
    explanation: "Blok 'jika di pinggir, pantulkan' membalikkan arah gerak sprite secara otomatis saat menyentuh pinggir panggung agar tidak keluar area."
  },
  {
    id: 9,
    topic: TOPICS[1],
    question: "Perhatikan perbedaan dua blok Motion berikut. Mengapa programmer sering memilih 'meluncur (glide)' dibanding 'pergi ke (go to)'?",
    blocks: [
      { type: "stack", cat: "motion", text: ["meluncur", { input: "2" }, "detik ke x:", { input: "120" }, "y:", { input: "0" }] }
    ],
    options: [
      "Karena 'meluncur' memindahkan sprite secara halus dan terlihat animasi perjalanannya selama durasi tertentu",
      "Karena 'meluncur' langsung memindahkan sprite tanpa jeda waktu sama sekali",
      "Karena 'meluncur' hanya bisa bergerak ke atas",
      "Karena 'pergi ke' tidak bisa menerima angka negatif"
    ],
    correctIndex: 0,
    hint: "Ada parameter waktu '2 detik' pada blok meluncur.",
    explanation: "Blok 'meluncur' menggerakkan sprite secara mulus dari posisi awal ke tujuan selama waktu yang ditentukan, sedangkan 'pergi ke' berpindah secara instan."
  },
  {
    id: 10,
    topic: TOPICS[1],
    question: "Jika arah (direction) sebuah Sprite diatur ke 90°, lalu diputar ke kanan sebesar 90°, ke mana Sprite menghadap sekarang?",
    blocks: [
      { type: "stack", cat: "motion", text: ["hadap ke arah", { input: "90" }] },
      { type: "stack", cat: "motion", text: ["putar", { icon: "turnRight" }, { input: "90" }, "derajat"] }
    ],
    options: [
      "Ke atas (0°)",
      "Ke kanan (90°)",
      "Ke bawah (180°)",
      "Ke kiri (-90°)"
    ],
    correctIndex: 2,
    hint: "Di Scratch, 0° = atas, 90° = kanan, 180° = bawah.",
    explanation: "Awalnya menghadap kanan (90°). Diputar searah jarum jam 90° membuatnya menjadi 180° yaitu menghadap ke bawah."
  },

  // ================= BAB 3: Perulangan & Logika Kontrol (11-15) =================
  {
    id: 11,
    topic: TOPICS[2],
    question: "Berapa total langkah yang ditempuh Sprite jika skrip di bawah ini dijalankan satu kali?",
    blocks: [
      { type: "hat", cat: "events", text: ["ketika", { icon: "flag" }, "diklik"] },
      {
        type: "cblock",
        cat: "control",
        text: ["ulangi", { input: "5" }, "kali"],
        children: [
          { type: "stack", cat: "motion", text: ["gerak", { input: "10" }, "langkah"] }
        ]
      }
    ],
    options: [
      "15 langkah",
      "50 langkah",
      "10 langkah",
      "5 langkah"
    ],
    correctIndex: 1,
    hint: "5 kali pengulangan × 10 langkah setiap pengulangan.",
    explanation: "Perulangan 'ulangi 5 kali' menjalankan isi blok di dalamnya sebanyak 5 kali: 5 × 10 = 50 langkah."
  },
  {
    id: 12,
    topic: TOPICS[2],
    question: "Jika kamu ingin membuat bentuk PERSEGI menggunakan Sprite pena (Pen), blok apa yang harus diletakkan di dalam 'ulangi 4 kali'?",
    blocks: [
      {
        type: "cblock",
        cat: "control",
        text: ["ulangi", { input: "4" }, "kali"],
        children: [
          { type: "stack", cat: "motion", text: ["gerak", { input: "100" }, "langkah"] },
          { type: "stack", cat: "motion", text: ["putar", { icon: "turnRight" }, { input: "?" }, "derajat"] }
        ]
      }
    ],
    options: [
      "45 derajat",
      "60 derajat",
      "90 derajat",
      "180 derajat"
    ],
    correctIndex: 2,
    hint: "Satu putaran penuh adalah 360°. Persegi memiliki 4 sudut yang sama besar (360° ÷ 4).",
    explanation: "Sudut siku-siku persegi adalah 90°. Mengulang maju 100 langkah dan berputar 90° sebanyak 4 kali akan membentuk persegi sempurna."
  },
  {
    id: 13,
    topic: TOPICS[2],
    question: "Kapan sebaiknya kita menggunakan blok perulangan 'selamanya' (forever) dibandingkan 'ulangi ... kali'?",
    blocks: [
      {
        type: "cblock",
        cat: "control",
        text: ["selamanya"],
        children: [
          { type: "stack", cat: "motion", text: ["gerak", { input: "5" }, "langkah"] },
          { type: "stack", cat: "motion", text: ["jika di pinggir, pantulkan"] }
        ]
      }
    ],
    options: [
      "Saat kita hanya ingin animasi berjalan tepat 3 kali saja",
      "Saat kita ingin aksi terus berjalan tanpa henti selama program aktif (seperti loop game)",
      "Saat kita ingin menghemat waktu eksekusi menjadi 0 detik",
      "Saat tidak ada sprite di dalam panggung"
    ],
    correctIndex: 1,
    hint: "Game loop biasanya mengecek tabrakan atau menggerakkan musuh secara terus-menerus.",
    explanation: "Blok 'selamanya' menjalankan instruksi secara terus-menerus sampai tombol Stop ditekan atau blok 'hentikan' dijalankan."
  },
  {
    id: 14,
    topic: TOPICS[2],
    question: "Apa yang akan dikatakan Sprite berdasarkan kondisi blok 'jika ... maka ... lainnya' berikut?",
    blocks: [
      {
        type: "cblock_else",
        cat: "control",
        text: ["jika", { bool: "15 > 20", cat: "operators" }, "maka"],
        children: [
          { type: "stack", cat: "looks", text: ["katakan", { input: "Menang!" }] }
        ],
        elseText: ["lainnya"],
        elseChildren: [
          { type: "stack", cat: "looks", text: ["katakan", { input: "Coba lagi!" }] }
        ]
      }
    ],
    options: [
      "Menang!",
      "Coba lagi!",
      "15 > 20",
      "Tidak mengatakan apa-apa"
    ],
    correctIndex: 1,
    hint: "Evaluasi pernyataan logika: apakah 15 lebih besar dari 20?",
    explanation: "Karena 15 > 20 bernilai Salah (False), program tidak menjalankan cabang 'maka', melainkan menjalankan cabang 'lainnya' yaitu 'Coba lagi!'."
  },
  {
    id: 15,
    topic: TOPICS[2],
    question: "Mengapa blok 'tunggu 0.2 detik' sering ditambahkan di dalam loop animasi pergantian kostum?",
    blocks: [
      {
        type: "cblock",
        cat: "control",
        text: ["selamanya"],
        children: [
          { type: "stack", cat: "looks", text: ["kostum berikutnya"] },
          { type: "stack", cat: "control", text: ["tunggu", { input: "0.2" }, "detik"] }
        ]
      }
    ],
    options: [
      "Agar komputer tidak terlalu cepat mengganti kostum sehingga animasi terlihat alami oleh mata",
      "Untuk menghapus kostum sebelumnya secara permanen",
      "Agar warna kostum berubah menjadi hitam putih",
      "Karena Scratch tidak mengizinkan blok 'kostum berikutnya' tanpa blok tunggu"
    ],
    correctIndex: 0,
    hint: "Komputer mengeksekusi puluhan frame per detik jika tanpa jeda.",
    explanation: "Tanpa jeda 'tunggu', pergantian kostum terjadi sangat cepat (~30 kali per detik) sehingga gerakan terlihat kabur atau terlalu cepat."
  },

  // ================= BAB 4: Kejadian, Sensor & Siaran (16-20) =================
  {
    id: 16,
    topic: TOPICS[3],
    question: "Fungsi utama blok 'siarkan pesan1' (broadcast) dalam proyek Scratch dengan banyak Sprite adalah...",
    blocks: [
      { type: "stack", cat: "events", text: ["siarkan", { dropdown: "Level 2" }] }
    ],
    options: [
      "Mengirim sinyal antar Sprite atau Backdrop agar skrip lain ikut merespons",
      "Mengunggah proyek Scratch ke media sosial secara otomatis",
      "Memperbesar volume speaker komputer",
      "Menghapus semua variabel di layar"
    ],
    correctIndex: 0,
    hint: "Satu sprite berteriak 'Level 2', lalu sprite lain yang punya blok 'ketika aku menerima Level 2' langsung bereaksi.",
    explanation: "Broadcast adalah mekanisme komunikasi antar-sprite (event-driven) agar beberapa objek bisa bereaksi serentak terhadap suatu kejadian."
  },
  {
    id: 17,
    topic: TOPICS[3],
    question: "Blok kondisi berbentuk segi enam (heksagonal) di bawah ini termasuk kategori apa dan menghasilkan nilai apa?",
    blocks: [
      {
        type: "cblock",
        cat: "control",
        text: ["jika", { bool: "menyentuh Koin ?", cat: "sensing" }, "maka"],
        children: [
          { type: "stack", cat: "sound", text: ["mainkan suara", { dropdown: "Coin" }] }
        ]
      }
    ],
    options: [
      "Sensing (Sensor) — menghasilkan nilai Boolean (Benar/Salah)",
      "Motion (Gerakan) — menghasilkan angka koordinat X",
      "Looks (Tampilan) — menghasilkan teks ucapan",
      "Sound (Suara) — menghasilkan nada musik"
    ],
    correctIndex: 0,
    hint: "Warna biru muda dan bentuk heksagonal selalu menandakan kondisi Benar/Salah.",
    explanation: "Blok biru muda 'menyentuh ... ?' berasal dari kategori Sensing dan mengembalikan nilai Boolean (True jika bersentuhan, False jika tidak)."
  },
  {
    id: 18,
    topic: TOPICS[3],
    question: "Ketika blok 'tanya [Siapa namamu?] dan tunggu' dijalankan, di mana jawaban yang diketik pengguna otomatis tersimpan?",
    blocks: [
      { type: "stack", cat: "sensing", text: ["tanya", { input: "Siapa namamu?" }, "dan tunggu"] },
      { type: "stack", cat: "looks", text: ["katakan", { reporter: "jawaban", cat: "sensing" }, "selama", { input: "2" }, "detik"] }
    ],
    options: [
      "Di dalam blok reporter 'jawaban' (answer)",
      "Di dalam blok 'posisi x'",
      "Di dalam daftar kostum",
      "Di dalam catatan komentar"
    ],
    correctIndex: 0,
    hint: "Lihat blok oval biru muda pada perintah 'katakan'.",
    explanation: "Input dari pengguna pada blok 'tanya ... dan tunggu' otomatis tersimpan pada blok reporter biru muda bernama 'jawaban' (answer)."
  },
  {
    id: 19,
    topic: TOPICS[3],
    question: "Blok mana yang paling tepat dipakai agar karakter pemain melompat setiap kali tombol Spasi ditekan?",
    blocks: [
      { type: "hat", cat: "events", text: ["ketika tombol", { dropdown: "spasi" }, "ditekan"] },
      { type: "stack", cat: "motion", text: ["ubah y sebesar", { input: "40" }] }
    ],
    options: [
      "ketika bendera hijau diklik",
      "ketika tombol spasi ditekan",
      "ketika latar belakang berganti",
      "ketika sprite ini diklik"
    ],
    correctIndex: 1,
    hint: "Kejadian dipicu oleh keyboard pengguna.",
    explanation: "Blok hat Events 'ketika tombol [spasi] ditekan' mendeteksi input keyboard sehingga aksi melompat langsung berjalan saat Spasi ditekan."
  },
  {
    id: 20,
    topic: TOPICS[3],
    question: "Apa fungsi blok sensor 'jarak ke [Sprite Musuh]' dalam pembuatan game atau simulasi robot?",
    blocks: [
      {
        type: "cblock",
        cat: "control",
        text: ["jika", { bool: "jarak ke Musuh < 50", cat: "operators" }, "maka"],
        children: [
          { type: "stack", cat: "looks", text: ["katakan", { input: "Awas bahaya!" }] }
        ]
      }
    ],
    options: [
      "Mengukur seberapa dekat jarak piksel antara sprite saat ini dengan sprite lain untuk memicu reaksi",
      "Menghitung kecepatan internet pengguna",
      "Menghapus sprite musuh dari perpustakaan",
      "Mengganti bahasa antarmuka Scratch"
    ],
    correctIndex: 0,
    hint: "Seperti sensor jarak ultrasonik pada robot cerdas!",
    explanation: "Blok 'jarak ke ...' menghitung jarak piksel antara titik pusat sprite dengan target, sangat berguna untuk sistem deteksi kedekatan/AI musuh."
  },

  // ================= BAB 5: Variabel, Operator & Debugging (21-25) =================
  {
    id: 21,
    topic: TOPICS[4],
    question: "Jika variabel 'skor' awalnya bernilai 10, berapakah nilai 'skor' setelah kedua blok berikut dijalankan berurutan?",
    blocks: [
      { type: "stack", cat: "variables", text: ["atur", { dropdown: "skor" }, "ke", { input: "0" }] },
      { type: "stack", cat: "variables", text: ["ubah", { dropdown: "skor" }, "sebesar", { input: "25" }] }
    ],
    options: [
      "35",
      "25",
      "10",
      "0"
    ],
    correctIndex: 1,
    hint: "Perhatikan blok pertama me-reset nilai menjadi 0 sebelum ditambah 25.",
    explanation: "Blok 'atur skor ke 0' menimpa nilai lama (10) menjadi 0. Kemudian 'ubah skor sebesar 25' menambahkannya menjadi 25."
  },
  {
    id: 22,
    topic: TOPICS[4],
    question: "Dalam game kuis, seorang siswa membuat skrip agar poin bertambah saat menyentuh Bintang, namun skornya malah bertambah terus ratusan poin dalam sekejap! Apa penyebab bug tersebut?",
    blocks: [
      {
        type: "cblock",
        cat: "control",
        text: ["selamanya"],
        children: [
          {
            type: "cblock",
            cat: "control",
            text: ["jika", { bool: "menyentuh Bintang ?", cat: "sensing" }, "maka"],
            children: [
              { type: "stack", cat: "variables", text: ["ubah", { dropdown: "skor" }, "sebesar", { input: "10" }] }
            ]
          }
        ]
      }
    ],
    options: [
      "Bintang tidak langsung disembunyikan/dipindahkan atau diberi jeda setelah tersentuh, sehingga loop 'selamanya' menghitung sentuhan berkali-kali",
      "Warna blok variabel salah sehingga nilainya dikali seratus",
      "Blok 'selamanya' hanya berjalan satu kali per menit",
      "Sprite pemain memiliki ukuran terlalu kecil"
    ],
    correctIndex: 0,
    hint: "Selama sprite masih bersentuhan dengan Bintang selama 1 detik, loop sudah berputar puluhan kali!",
    explanation: "Ini bug klasik! Solusinya adalah langsung memindahkan/menyembunyikan Bintang atau menambahkan 'tunggu hingga tidak menyentuh Bintang' setelah skor bertambah."
  },
  {
    id: 23,
    topic: TOPICS[4],
    question: "Operator logika '<kondisi A> dan <kondisi B>' pada kategori Operators (hijau) akan bernilai BENAR jika...",
    blocks: [
      {
        type: "cblock",
        cat: "control",
        text: ["jika", { bool: "kunci = 1  dan  menyentuh Pintu ?", cat: "operators" }, "maka"],
        children: [
          { type: "stack", cat: "looks", text: ["katakan", { input: "Pintu Terbuka!" }] }
        ]
      }
    ],
    options: [
      "Hanya kondisi A yang benar",
      "Kedua kondisi (A dan B) harus sama-sama bernilai Benar",
      "Kedua kondisi bernilai Salah",
      "Salah satu saja yang benar sudah cukup"
    ],
    correctIndex: 1,
    hint: "Operator AND ('dan') bersifat ketat: semua syarat wajib terpenuhi.",
    explanation: "Operator logika 'dan' (AND) hanya menghasilkan True apabila kondisi di sebelah kiri DAN kondisi di sebelah kanan keduanya bernilai True."
  },
  {
    id: 24,
    topic: TOPICS[4],
    question: "Blok operator 'pilih acak 1 hingga 6' paling tepat digunakan untuk mensimulasikan...",
    blocks: [
      { type: "stack", cat: "variables", text: ["atur", { dropdown: "hasil" }, "ke", { reporter: "pilih acak 1 hingga 6", cat: "operators" }] }
    ],
    options: [
      "Lemparan dadu bersisi enam secara acak",
      "Menghitung luas persegi panjang tetap",
      "Mengurutkan nama siswa sesuai abjad",
      "Mengunci posisi sprite agar tidak bergerak"
    ],
    correctIndex: 0,
    hint: "Angka bulat acak dari 1 sampai 6.",
    explanation: "Blok 'pilih acak 1 hingga 6' menghasilkan bilangan acak (random) antara 1, 2, 3, 4, 5, atau 6, persis seperti dadu."
  },
  {
    id: 25,
    topic: TOPICS[4],
    question: "Apa hasil gabungan teks dari blok operator 'gabungkan [Koding ] dan [AI]'?",
    blocks: [
      { type: "stack", cat: "looks", text: ["katakan", { reporter: "gabungkan 'Koding ' dan 'AI'", cat: "operators" }] }
    ],
    options: [
      "KodingAI (tanpa spasi)",
      "Koding AI",
      "AI Koding",
      "Error karena teks tidak bisa digabung"
    ],
    correctIndex: 1,
    hint: "Perhatikan ada satu spasi di akhir kata 'Koding '.",
    explanation: "Blok 'gabungkan' (join) menyambung dua string apa adanya: 'Koding ' + 'AI' menghasilkan 'Koding AI'."
  },

  // ================= BAB 6: Scratch & Kecerdasan Artifisial (AI) (26-30) =================
  {
    id: 26,
    topic: TOPICS[5],
    question: "Dalam proyek Chatbot AI sederhana di Scratch, bagaimana cara kita memprogram Sprite agar menjawab berbeda sesuai kata kunci pertanyaan pengguna?",
    blocks: [
      { type: "stack", cat: "sensing", text: ["tanya", { input: "Ada yang bisa dibantu?" }, "dan tunggu"] },
      {
        type: "cblock_else",
        cat: "control",
        text: ["jika", { bool: "jawaban berisi 'cuaca' ?", cat: "operators" }, "maka"],
        children: [
          { type: "stack", cat: "looks", text: ["katakan", { input: "Hari ini cerah berawan!" }] }
        ],
        elseText: ["lainnya"],
        elseChildren: [
          { type: "stack", cat: "looks", text: ["katakan", { input: "Maaf, saya belum mengerti." }] }
        ]
      }
    ],
    options: [
      "Menggunakan kombinasi sensor 'tanya/jawaban' dan blok percabangan 'jika...maka' (rule-based logic)",
      "Hanya memakai blok 'putar 15 derajat' berulang-ulang",
      "Mengubah warna latar belakang menjadi merah",
      "Menghapus semua blok Events"
    ],
    correctIndex: 0,
    hint: "Chatbot berbasis aturan mencocokkan kata kunci pada input teks pengguna.",
    explanation: "Chatbot rule-based di Scratch memanfaatkan blok Sensing ('tanya' & 'jawaban'), operator pencocokan teks ('berisi'), dan percabangan ('jika...maka...lainnya')."
  },
  {
    id: 27,
    topic: TOPICS[5],
    question: "Ekstensi Scratch apa yang memungkinkan kamera webcam mendeteksi gerakan tangan/tubuh pemain untuk mengendalikan Sprite secara interaktif?",
    blocks: [
      { type: "hat", cat: "ai", text: ["ketika gerakan video >", { input: "20" }] },
      { type: "stack", cat: "looks", text: ["katakan", { input: "Gerakan terdeteksi!" }] }
    ],
    options: [
      "Video Sensing (Sensor Video)",
      "Pen (Pena)",
      "Music (Musik)",
      "Translate (Terjemahan)"
    ],
    correctIndex: 0,
    hint: "Ekstensi ini membaca input visual dari kamera perangkat.",
    explanation: "Ekstensi Video Sensing di Scratch memungkinkan program membaca intensitas dan arah gerakan dari webcam sebagai dasar interaksi Computer Vision sederhana."
  },
  {
    id: 28,
    topic: TOPICS[5],
    question: "Saat mengintegrasikan model Machine Learning (seperti Teachable Machine / ML4K) ke Scratch untuk mengenali ekspresi wajah 'Senang' atau 'Sedih', blok AI akan mengembalikan...",
    blocks: [
      {
        type: "cblock",
        cat: "control",
        text: ["jika", { bool: "label kamera = 'Senang'", cat: "ai" }, "maka"],
        children: [
          { type: "stack", cat: "looks", text: ["ganti kostum ke", { dropdown: "senyum" }] }
        ]
      }
    ],
    options: [
      "Label klasifikasi hasil prediksi model AI beserta tingkat keyakinannya (confidence)",
      "File kode Python berukuran beberapa gigabyte",
      "Daftar kontak pengguna dari browser",
      "Sinyal listrik langsung ke layar monitor"
    ],
    correctIndex: 0,
    hint: "Model klasifikasi memprediksi kelas/label dari data gambar atau suara baru.",
    explanation: "Model AI klasifikasi memprediksi kategori ('Senang'/'Sedih') beserta skor keyakinan (confidence), lalu blok Scratch mengambil keputusan berdasarkan label tersebut."
  },
  {
    id: 29,
    topic: TOPICS[5],
    question: "Jika kita melatih AI di proyek Scratch dengan 50 gambar apel merah dan hanya 3 gambar apel hijau, apa masalah AI yang paling mungkin terjadi?",
    blocks: null,
    options: [
      "Data tidak seimbang (bias data), sehingga AI sering salah mengenali apel hijau",
      "Scratch otomatis memperbesar ukuran panggung menjadi 4K",
      "Sprite kucing berubah menjadi apel secara permanen",
      "Suara game menjadi lebih keras"
    ],
    correctIndex: 0,
    hint: "Kualitas model AI sangat bergantung pada jumlah dan keberagaman data latih (training data).",
    explanation: "Ketidakseimbangan data latih menyebabkan model AI mengalami bias dan kurang akurat dalam mengenali kelas yang sampelnya terlalu sedikit."
  },
  {
    id: 30,
    topic: TOPICS[5],
    question: "Perhatikan skrip AI Pengambil Keputusan untuk Robot Pembersih di Scratch berikut. Jika kondisi saat ini: Baterai = 15% dan Debu = Ada, apa tindakan robot?",
    blocks: [
      {
        type: "cblock_else",
        cat: "control",
        text: ["jika", { bool: "baterai < 20", cat: "operators" }, "maka"],
        children: [
          { type: "stack", cat: "looks", text: ["katakan", { input: "Menuju Stasiun Cas" }] }
        ],
        elseText: ["lainnya"],
        elseChildren: [
          {
            type: "cblock",
            cat: "control",
            text: ["jika", { bool: "debu = 'Ada'", cat: "operators" }, "maka"],
            children: [
              { type: "stack", cat: "looks", text: ["katakan", { input: "Menyedot Debu" }] }
            ]
          }
        ]
      }
    ],
    options: [
      "Menyedot Debu terlebih dahulu",
      "Menuju Stasiun Cas (mengisi daya)",
      "Diam di tempat tanpa melakukan apa-apa",
      "Menyedot Debu dan mengisi daya bersamaan"
    ],
    correctIndex: 1,
    hint: "Kondisi teratas (prioritas pertama) diperiksa lebih dulu sebelum masuk ke cabang 'lainnya'.",
    explanation: "Karena baterai = 15 (< 20) bernilai Benar pada kondisi pertama, robot memprioritaskan 'Menuju Stasiun Cas' dan melewati cabang 'lainnya'."
  }
];
