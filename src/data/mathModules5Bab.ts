import { MathChapter } from '../types/app';

export const MATH_CHAPTERS: MathChapter[] = [
  {
    id: 'bab1',
    number: '01',
    label: 'Bab 1: Eksponen dan Logaritma',
    title: 'Eksponen dan Logaritma',
    semester: 'Gasal',
    subtitle: 'Sifat bilangan berpangkat, bentuk akar, pertumbuhan/peluruhan, dan sifat logaritma',
    capaianPembelajaran:
      'Peserta didik dapat menggeneralisasi sifat-sifat bilangan berpangkat (eksponen) dan logaritma serta menggunakannya untuk memodelkan pertumbuhan dan peluruhan.',
    estimatedMinutes: 45,
    topics: [
      {
        id: 'b1-1',
        title: 'Sifat-Sifat Bilangan Berpangkat (Eksponen) & Bentuk Akar',
        summary:
          'Eksponen menyatakan perkalian berulang dari bilangan pokok (basis). Untuk a ≠ 0 dan m, n bilangan real, berlaku sifat operasi pangkat serta hubungan pangkat pecahan dengan bentuk akar a^(m/n) = ⁿ√(a^m).',
        keyPoints: [
          'Perkalian dengan basis sama menjumlahkan pangkat: a^m × a^n = a^(m + n).',
          'Pembagian dengan basis sama mengurangkan pangkat: a^m ÷ a^n = a^(m - n).',
          'Bilangan tak nol berpangkat 0 bernilai 1, dan pangkat negatif adalah kebalikannya.',
          'Merasionalkan penyebut bentuk akar dilakukan dengan mengalikan bentuk sekawan.',
        ],
        formulas: [
          { label: 'Perkalian & Pembagian', expression: 'a^m · a^n = a^(m+n)  |  a^m / a^n = a^(m-n)', note: 'a ≠ 0' },
          { label: 'Pangkat Dipangkatkan', expression: '(a^m)^n = a^(m×n)', note: 'Kalikan pangkat' },
          { label: 'Pangkat Pecahan', expression: 'a^(m/n) = ⁿ√(a^m)', note: 'n ≥ 2' },
          { label: 'Pangkat Nol & Negatif', expression: 'a^0 = 1  |  a^(-n) = 1 / a^n', note: 'a ≠ 0' },
        ],
        example: {
          problem: 'Sederhanakan bentuk (2^4 × 2^(-2))^3 ÷ 2^2.',
          steps: [
            'Sederhanakan dalam kurung: 2^4 × 2^(-2) = 2^(4 - 2) = 2^2.',
            'Pangkatkan dengan 3: (2^2)^3 = 2^(2 × 3) = 2^6.',
            'Bagi dengan 2^2: 2^6 ÷ 2^2 = 2^(6 - 2) = 2^4 = 16.',
          ],
          answer: '16',
        },
      },
      {
        id: 'b1-2',
        title: 'Fungsi Eksponen, Pertumbuhan & Peluruhan',
        summary:
          'Fungsi eksponen f(x) = a · b^x (b > 0, b ≠ 1) memodelkan fenomena pertumbuhan (b > 1, seperti bunga majemuk & pembelahan sel) dan peluruhan (0 < b < 1, seperti penyusutan harga barang).',
        keyPoints: [
          'Jika b > 1 dan a > 0, grafik naik (pertumbuhan eksponensial).',
          'Jika 0 < b < 1 dan a > 0, grafik turun mendekati sumbu-X (peluruhan).',
          'Garis y = 0 merupakan asimtot datar fungsi f(x) = a · b^x.',
        ],
        formulas: [
          { label: 'Model Fungsi Eksponen', expression: 'f(x) = a · b^x', note: 'b > 0, b ≠ 1' },
          { label: 'Pertumbuhan Persentase', expression: 'P(t) = P₀ · (1 + r)^t', note: 'r = laju pertumbuhan' },
          { label: 'Peluruhan Persentase', expression: 'P(t) = P₀ · (1 - r)^t', note: '0 < r < 1' },
        ],
        example: {
          problem: 'Sebanyak 500 bakteri membelah menjadi dua kali lipat tiap jam. Berapa jumlah bakteri setelah 4 jam?',
          steps: [
            'Diketahui P₀ = 500, rasio b = 2, waktu t = 4.',
            'Gunakan P(t) = P₀ · b^t → P(4) = 500 × 2^4 = 500 × 16.',
          ],
          answer: '8.000 bakteri',
        },
      },
      {
        id: 'b1-3',
        title: 'Definisi & Sifat-Sifat Logaritma',
        summary:
          'Logaritma adalah invers dari eksponen. Jika a^c = b dengan a > 0, a ≠ 1, dan b > 0, maka ᵃlog b = c.',
        keyPoints: [
          'Syarat basis: a > 0 dan a ≠ 1; syarat numerus: b > 0.',
          'Penjumlahan logaritma berbasis sama mengubah numerus menjadi perkalian.',
          'Pengurangan logaritma berbasis sama mengubah numerus menjadi pembagian.',
        ],
        formulas: [
          { label: 'Definisi', expression: 'a^c = b  ⇔  ᵃlog b = c', note: 'a > 0, a ≠ 1, b > 0' },
          { label: 'Perkalian & Pembagian', expression: 'ᵃlog(xy) = ᵃlog x + ᵃlog y  |  ᵃlog(x/y) = ᵃlog x - ᵃlog y', note: 'Basis sama' },
          { label: 'Pangkat Numerus', expression: 'ᵃlog(x^n) = n · ᵃlog x', note: 'Sifat pangkat' },
        ],
        example: {
          problem: 'Tentukan nilai ²log 8 + ²log 4 - ²log 2.',
          steps: [
            'Gabungkan dengan sifat perkalian & pembagian: ²log((8 × 4) / 2) = ²log 16.',
            'Karena 2^4 = 16, maka ²log 16 = 4.',
          ],
          answer: '4',
        },
      },
    ],
    quiz: [
      {
        id: 'qb1-1',
        question: 'Nilai dari (3^2 × 3^4) ÷ 3^3 adalah...',
        options: ['9', '27', '81', '243'],
        correctIndex: 1,
        explanation: '3^(2 + 4 - 3) = 3^3 = 27.',
      },
      {
        id: 'qb1-2',
        question: 'Bentuk sederhana dari (a^3 · b^(-2))^2 adalah...',
        options: ['a^5 / b^4', 'a^6 / b^4', 'a^6 · b^4', 'a^5 · b^(-4)'],
        correctIndex: 1,
        explanation: '(a^3)^2 · (b^(-2))^2 = a^6 · b^(-4) = a^6 / b^4.',
      },
      {
        id: 'qb1-3',
        question: 'Jika 3^(x - 1) = 81, maka nilai x adalah...',
        options: ['3', '4', '5', '6'],
        correctIndex: 2,
        explanation: '81 = 3^4, sehingga x - 1 = 4 dan x = 5.',
      },
      {
        id: 'qb1-4',
        question: 'Nilai dari ³log 27 + ³log 9 adalah...',
        options: ['4', '5', '6', '9'],
        correctIndex: 1,
        explanation: '³log 27 = 3 dan ³log 9 = 2, sehingga 3 + 2 = 5.',
      },
      {
        id: 'qb1-5',
        question: 'Nilai 16^(3/4) adalah...',
        options: ['4', '6', '8', '12'],
        correctIndex: 2,
        explanation: '16^(3/4) = (2^4)^(3/4) = 2^3 = 8.',
      },
    ],
  },
  {
    id: 'bab2',
    number: '02',
    label: 'Bab 2: Sistem Pertidaksamaan Linear Dua Variabel',
    title: 'Sistem Pertidaksamaan Linear Dua Variabel',
    semester: 'Gasal',
    subtitle: 'Grafik pertidaksamaan linear, uji titik, daerah himpunan penyelesaian (DHP), dan pemodelan',
    capaianPembelajaran:
      'Peserta didik dapat memodelkan masalah kontekstual ke dalam sistem pertidaksamaan linear dua variabel (SPtLDV) serta menentukan daerah himpunan penyelesaiannya secara grafis.',
    estimatedMinutes: 40,
    topics: [
      {
        id: 'b2-1',
        title: 'Pertidaksamaan Linear Dua Variabel (PtLDV)',
        summary:
          'Pertidaksamaan linear dua variabel berbentuk ax + by ≤ c, ax + by ≥ c, ax + by < c, atau ax + by > c. Penyelesaiannya berupa daerah setengah bidang pada koordinat Kartesius.',
        keyPoints: [
          'Tanda ≤ atau ≥ menggunakan garis batas penuh (solid).',
          'Tanda < atau > menggunakan garis batas putus-putus.',
          'Titik potong sumbu-X dicari saat y = 0; titik potong sumbu-Y dicari saat x = 0.',
        ],
        formulas: [
          { label: 'Bentuk Umum', expression: 'ax + by ≤ c  atau  ax + by ≥ c', note: 'a, b tidak keduanya nol' },
          { label: 'Titik Potong Sumbu', expression: '(c/a, 0)  dan  (0, c/b)', note: 'Untuk menggambar garis batas' },
        ],
        example: {
          problem: 'Tentukan titik potong sumbu dan daerah penyelesaian untuk 2x + 3y ≤ 12.',
          steps: [
            'Jika x = 0 → 3y = 12 → y = 4, diperoleh titik (0, 4).',
            'Jika y = 0 → 2x = 12 → x = 6, diperoleh titik (6, 0).',
            'Uji titik (0, 0): 2(0) + 3(0) = 0 ≤ 12 (Benar), maka daerah yang diarsir adalah sisi yang memuat (0, 0).',
          ],
          answer: 'Garis penuh melalui (6, 0) dan (0, 4), arsiran memuat (0, 0)',
        },
      },
      {
        id: 'b2-2',
        title: 'Menentukan Daerah Himpunan Penyelesaian (DHP) SPtLDV',
        summary:
          'Sistem Pertidaksamaan Linear Dua Variabel (SPtLDV) menggabungkan dua atau lebih PtLDV sekaligus. Daerah Himpunan Penyelesaian (DHP) adalah irisan dari semua daerah pertidaksamaan tersebut.',
        keyPoints: [
          'Gambar setiap garis pembatas pada satu bidang koordinat yang sama.',
          'Lakukan uji titik untuk masing-masing pertidaksamaan.',
          'Syarat non-negatif x ≥ 0 dan y ≥ 0 membatasi daerah hanya di Kuadran I.',
        ],
        formulas: [
          { label: 'Uji Titik (0,0)', expression: 'Substitusi (0,0) ke ax + by ≤ c', note: 'Jika garis tidak melewati (0,0)' },
          { label: 'Syarat Non-Negatif', expression: 'x ≥ 0  dan  y ≥ 0', note: 'Umum pada soal cerita barang/produksi' },
        ],
        example: {
          problem: 'Tentukan titik sudut DHP dari sistem x + y ≤ 6, 2x + y ≤ 8, x ≥ 0, y ≥ 0.',
          steps: [
            'Perpotongan sumbu oleh x + y = 6 adalah (6, 0) dan (0, 6).',
            'Perpotongan sumbu oleh 2x + y = 8 adalah (4, 0) dan (0, 8).',
            'Cari titik potong kedua garis: (2x + y) - (x + y) = 8 - 6 → x = 2, maka y = 4 → titik (2, 4).',
            'Titik-titik sudut DHP di Kuadran I adalah (0, 0), (4, 0), (2, 4), dan (0, 6).',
          ],
          answer: 'Titik pojok DHP: (0,0), (4,0), (2,4), dan (0,6)',
        },
      },
      {
        id: 'b2-3',
        title: 'Pemodelan Masalah Kontekstual SPtLDV',
        summary:
          'Banyak permasalahan pembatasan kapasitas, modal, bahan baku, dan waktu dapat diterjemahkan ke model matematika SPtLDV dengan memisalkan dua besaran sebagai variabel x dan y.',
        keyPoints: [
          'Kata "maksimal / paling banyak / tidak lebih dari" memakai tanda ≤.',
          'Kata "minimal / paling sedikit / sekurang-kurangnya" memakai tanda ≥.',
          'Jumlah barang atau peserta tidak mungkin negatif sehingga x ≥ 0, y ≥ 0.',
        ],
        formulas: [
          { label: 'Model Kapasitas', expression: 'x + y ≤ Kapasitas Maksimal', note: 'Total unit' },
          { label: 'Model Anggaran', expression: 'h₁x + h₂y ≤ Modal Tersedia', note: 'h₁, h₂ = harga per unit' },
        ],
        example: {
          problem:
            'Sebuah lahan parkir seluas 360 m² menampung mobil (x, butuh 18 m²) dan bus (y, butuh 24 m²), maksimal 18 kendaraan. Buat model matematikanya.',
          steps: [
            'Kapasitas kendaraan: x + y ≤ 18.',
            'Luas lahan: 18x + 24y ≤ 360 (dibagi 6 menjadi 3x + 4y ≤ 60).',
            'Banyak kendaraan non-negatif: x ≥ 0, y ≥ 0.',
          ],
          answer: 'x + y ≤ 18; 3x + 4y ≤ 60; x ≥ 0; y ≥ 0',
        },
      },
    ],
    quiz: [
      {
        id: 'qb2-1',
        question: 'Garis pembatas untuk pertidaksamaan 3x + 2y > 6 digambar dengan garis...',
        options: ['Garis penuh (solid)', 'Garis putus-putus', 'Garis lengkung', 'Garis horizontal'],
        correctIndex: 1,
        explanation: 'Tanda ketidaksamaan tegas (> atau <) selalu digambar dengan garis putus-putus.',
      },
      {
        id: 'qb2-2',
        question: 'Titik potong garis 4x + 5y = 20 terhadap sumbu-X dan sumbu-Y berturut-turut adalah...',
        options: ['(4, 0) dan (0, 5)', '(5, 0) dan (0, 4)', '(0, 5) dan (4, 0)', '(20, 0) dan (0, 20)'],
        correctIndex: 1,
        explanation: 'Saat y = 0 → 4x = 20 → x = 5 (5,0). Saat x = 0 → 5y = 20 → y = 4 (0,4).',
      },
      {
        id: 'qb2-3',
        question: 'Manakah titik yang termasuk dalam daerah penyelesaian 2x + y ≤ 6, x ≥ 0, y ≥ 0?',
        options: ['(3, 2)', '(2, 3)', '(1, 3)', '(4, 0)'],
        correctIndex: 2,
        explanation: 'Uji (1, 3): 2(1) + 3 = 5 ≤ 6 (Benar) dan x, y ≥ 0.',
      },
      {
        id: 'qb2-4',
        question:
          'Seorang pedagang buah memiliki modal Rp600.000 untuk membeli jeruk Rp15.000/kg (x) dan apel Rp20.000/kg (y). Pertidaksamaan modalnya adalah...',
        options: ['3x + 4y ≤ 120', '4x + 3y ≤ 120', '3x + 4y ≥ 120', '15x + 20y ≤ 60'],
        correctIndex: 0,
        explanation: '15.000x + 20.000y ≤ 600.000 disederhanakan dengan dibagi 5.000 menjadi 3x + 4y ≤ 120.',
      },
      {
        id: 'qb2-5',
        question: 'Titik potong antara garis x + y = 5 dan 2x + y = 8 adalah...',
        options: ['(2, 3)', '(3, 2)', '(1, 4)', '(4, 1)'],
        correctIndex: 1,
        explanation: 'Kurangkan: (2x + y) - (x + y) = 8 - 5 → x = 3, lalu y = 5 - 3 = 2.',
      },
    ],
  },
  {
    id: 'bab3',
    number: '03',
    label: 'Bab 3: Persamaan dan Fungsi Kuadrat',
    title: 'Persamaan dan Fungsi Kuadrat',
    semester: 'Gasal',
    subtitle: 'Akar persamaan kuadrat, diskriminan, grafik parabola, sumbu simetri, dan titik puncak',
    capaianPembelajaran:
      'Peserta didik dapat menyelesaikan persamaan kuadrat dengan berbagai metode serta menganalisis sifat dan grafik fungsi kuadrat.',
    estimatedMinutes: 45,
    topics: [
      {
        id: 'b3-1',
        title: 'Menentukan Akar Persamaan Kuadrat',
        summary:
          'Persamaan kuadrat berbentuk ax² + bx + c = 0 (a ≠ 0). Akar-akar persamaan kuadrat (x₁ dan x₂) dapat dicari dengan pemfaktoran, melengkapkan kuadrat sempurna, atau rumus kuadratik (ABC).',
        keyPoints: [
          'Metode pemfaktoran efektif saat koefisien mudah dipecah.',
          'Rumus ABC selalu dapat digunakan untuk semua persamaan kuadrat.',
          'Jumlah akar: x₁ + x₂ = -b/a; hasil kali akar: x₁ · x₂ = c/a.',
        ],
        formulas: [
          { label: 'Rumus Kuadratik (ABC)', expression: 'x₁,₂ = (-b ± √(b² - 4ac)) / (2a)', note: 'Berlaku umum' },
          { label: 'Jumlah & Kali Akar', expression: 'x₁ + x₂ = -b/a  |  x₁ · x₂ = c/a', note: 'Teorema Vieta' },
        ],
        example: {
          problem: 'Tentukan akar-akar persamaan kuadrat x² - 5x + 6 = 0.',
          steps: [
            'Cari dua bilangan yang jumlahnya -5 dan hasil kalinya 6, yaitu -2 dan -3.',
            'Faktorkan: (x - 2)(x - 3) = 0.',
            'Diperoleh x₁ = 2 atau x₂ = 3.',
          ],
          answer: 'x = 2 atau x = 3',
        },
      },
      {
        id: 'b3-2',
        title: 'Diskriminan & Jenis Akar / Posisi Grafik',
        summary:
          'Nilai diskriminan D = b² - 4ac menentukan jenis akar persamaan kuadrat sekaligus banyaknya perpotongan grafik parabola f(x) = ax² + bx + c dengan sumbu-X.',
        keyPoints: [
          'D > 0: Dua akar real berbeda (memotong sumbu-X di 2 titik).',
          'D = 0: Dua akar real kembar (menyinggung sumbu-X di 1 titik).',
          'D < 0: Tidak mempunyai akar real (tidak memotong sumbu-X).',
        ],
        formulas: [
          { label: 'Diskriminan', expression: 'D = b² - 4ac', note: 'Penentu jenis akar & titik potong sumbu-X' },
        ],
        example: {
          problem: 'Tentukan jenis akar dari persamaan 2x² - 4x + 5 = 0.',
          steps: [
            'Identifikasi a = 2, b = -4, c = 5.',
            'Hitung D = (-4)² - 4(2)(5) = 16 - 40 = -24.',
            'Karena D < 0, persamaan tidak memiliki akar real.',
          ],
          answer: 'Tidak memiliki akar real (D = -24 < 0)',
        },
      },
      {
        id: 'b3-3',
        title: 'Grafik Fungsi Kuadrat (Parabola) & Titik Puncak',
        summary:
          'Grafik fungsi kuadrat f(x) = ax² + bx + c berbentuk parabola simetris. Nilai koefisien a menentukan arah bukaan kurva, dan titik puncak (x_p, y_p) menyatakan nilai ekstrem fungsi.',
        keyPoints: [
          'a > 0 parabola terbuka ke atas (titik balik minimum).',
          'a < 0 parabola terbuka ke bawah (titik balik maksimum).',
          'Titik potong sumbu-Y selalu berada pada (0, c).',
        ],
        formulas: [
          { label: 'Sumbu Simetri', expression: 'x_p = -b / (2a)', note: 'Garis pembagi simetris parabola' },
          { label: 'Nilai Ekstrem', expression: 'y_p = f(x_p) = -D / (4a)', note: 'Minimum/maksimum fungsi' },
        ],
        example: {
          problem: 'Tentukan titik puncak grafik fungsi kuadrat f(x) = x² - 6x + 5.',
          steps: [
            'Diketahui a = 1, b = -6, c = 5.',
            'x_p = -(-6) / (2 × 1) = 6 / 2 = 3.',
            'y_p = f(3) = 3² - 6(3) + 5 = 9 - 18 + 5 = -4.',
          ],
          answer: 'Titik puncak (3, -4)',
        },
      },
    ],
    quiz: [
      {
        id: 'qb3-1',
        question: 'Akar-akar persamaan kuadrat x² - 7x + 12 = 0 adalah...',
        options: ['3 dan 4', '-3 dan -4', '2 dan 6', '-2 dan -6'],
        correctIndex: 0,
        explanation: '(x - 3)(x - 4) = 0 menghasilkan x = 3 dan x = 4.',
      },
      {
        id: 'qb3-2',
        question: 'Nilai diskriminan dari x² + 6x + 9 = 0 adalah...',
        options: ['0', '18', '36', '72'],
        correctIndex: 0,
        explanation: 'D = 6² - 4(1)(9) = 36 - 36 = 0.',
      },
      {
        id: 'qb3-3',
        question: 'Persamaan sumbu simetri dari f(x) = 2x² - 8x + 3 adalah...',
        options: ['x = -2', 'x = 2', 'x = 4', 'x = -4'],
        correctIndex: 1,
        explanation: 'x_p = -(-8) / (2 × 2) = 8 / 4 = 2.',
      },
      {
        id: 'qb3-4',
        question: 'Jika a < 0 dan D > 0 pada f(x) = ax² + bx + c, maka grafiknya...',
        options: [
          'Terbuka ke atas, memotong sumbu-X di 2 titik',
          'Terbuka ke bawah, memotong sumbu-X di 2 titik',
          'Terbuka ke bawah, tidak memotong sumbu-X',
          'Terbuka ke atas, menyinggung sumbu-X',
        ],
        correctIndex: 1,
        explanation: 'a < 0 berarti terbuka ke bawah, dan D > 0 memotong sumbu-X di 2 titik.',
      },
      {
        id: 'qb3-5',
        question: 'Jika x₁ dan x₂ akar-akar dari x² - 5x - 14 = 0, maka nilai x₁ + x₂ adalah...',
        options: ['-5', '5', '-14', '14'],
        correctIndex: 1,
        explanation: 'x₁ + x₂ = -b / a = -(-5) / 1 = 5.',
      },
    ],
  },
  {
    id: 'bab4',
    number: '04',
    label: 'Bab 4: Trigonometri',
    title: 'Trigonometri',
    semester: 'Genap',
    subtitle: 'Perbandingan segitiga siku-siku, sudut istimewa, lingkaran satuan, dan sudut elevasi',
    capaianPembelajaran:
      'Peserta didik dapat menyelesaikan permasalahan segitiga siku-siku menggunakan perbandingan trigonometri dan memahami nilai sudut pada lingkaran satuan.',
    estimatedMinutes: 45,
    topics: [
      {
        id: 'b4-1',
        title: 'Perbandingan Trigonometri Segitiga Siku-Siku',
        summary:
          'Pada segitiga siku-siku dengan sudut lancip θ, perbandingan panjang sisi depan (De), sisi samping (Sa), dan sisi miring/hipotenusa (Mi) mendefinisikan sinus, kosinus, dan tangen.',
        keyPoints: [
          'sin θ = Depan / Miring (DeMi).',
          'cos θ = Samping / Miring (SaMi).',
          'tan θ = Depan / Samping (DeSa) = sin θ / cos θ.',
        ],
        formulas: [
          { label: 'Sinus & Kosinus', expression: 'sin θ = De / Mi  |  cos θ = Sa / Mi', note: 'Segitiga siku-siku' },
          { label: 'Tangen', expression: 'tan θ = De / Sa = sin θ / cos θ', note: 'cos θ ≠ 0' },
        ],
        example: {
          problem: 'Segitiga siku-siku memiliki sisi depan 5 cm dan sisi samping 12 cm terhadap sudut θ. Tentukan sin θ dan cos θ.',
          steps: [
            'Hitung sisi miring: Mi = √(5² + 12²) = √169 = 13 cm.',
            'sin θ = 5/13 dan cos θ = 12/13.',
          ],
          answer: 'sin θ = 5/13 dan cos θ = 12/13',
        },
      },
      {
        id: 'b4-2',
        title: 'Sudut Istimewa & Kuadran Lingkaran Satuan',
        summary:
          'Sudut istimewa (0°, 30°, 45°, 60°, 90°) memiliki nilai trigonometri eksak. Pada lingkaran satuan (r = 1), koordinat titik adalah (cos θ, sin θ) dengan tanda berbeda di tiap kuadran.',
        keyPoints: [
          'Kuadran I (0°–90°): Semua positif.',
          'Kuadran II (90°–180°): Sin positif.',
          'Kuadran III (180°–270°): Tan positif.',
          'Kuadran IV (270°–360°): Cos positif.',
        ],
        formulas: [
          { label: 'Identitas Pythagoras', expression: 'sin²θ + cos²θ = 1', note: 'Berlaku untuk semua sudut' },
          { label: 'Sudut 30°, 45°, 60°', expression: 'sin 30° = ½, sin 45° = ½√2, sin 60° = ½√3', note: 'Nilai eksak' },
        ],
        example: {
          problem: 'Hitung nilai dari sin 30° + cos 60° × tan 45°.',
          steps: [
            'Substitusi nilai sudut istimewa: sin 30° = ½, cos 60° = ½, tan 45° = 1.',
            'Hitung: ½ + (½ × 1) = 1.',
          ],
          answer: '1',
        },
      },
      {
        id: 'b4-3',
        title: 'Aplikasi Sudut Elevasi dalam Kehidupan Sehari-hari',
        summary:
          'Sudut elevasi adalah sudut antara garis pandang mendatar dengan garis pandang ke atas menuju puncak benda. Sangat berguna untuk menghitung tinggi tiang, pohon, atau gedung.',
        keyPoints: [
          'Gunakan tan θ = tinggi di atas mata / jarak mendatar.',
          'Tambahkan tinggi pengamat jika tinggi pengamat diketahui.',
        ],
        formulas: [
          { label: 'Tinggi Objek', expression: 'h = d · tan θ + t_pengamat', note: 'd = jarak mendatar' },
        ],
        example: {
          problem: 'Seorang siswa (tinggi mata 1,5 m) berdiri 20 m dari tiang bendera dengan sudut elevasi 45°. Hitung tinggi tiang.',
          steps: [
            'Tinggi di atas mata = 20 × tan 45° = 20 × 1 = 20 m.',
            'Tinggi tiang total = 20 + 1,5 = 21,5 m.',
          ],
          answer: '21,5 m',
        },
      },
    ],
    quiz: [
      {
        id: 'qb4-1',
        question: 'Nilai dari sin 30° + cos 60° adalah...',
        options: ['0', '1/2', '1', '√3'],
        correctIndex: 2,
        explanation: '1/2 + 1/2 = 1.',
      },
      {
        id: 'qb4-2',
        question: 'Jika sin α = 3/5 dengan α sudut lancip, maka nilai cos α adalah...',
        options: ['3/4', '4/5', '4/3', '5/4'],
        correctIndex: 1,
        explanation: 'Sisi samping = √(5² - 3²) = 4, sehingga cos α = 4/5.',
      },
      {
        id: 'qb4-3',
        question: 'Nilai dari tan 60° adalah...',
        options: ['1/3 √3', '1', '√2', '√3'],
        correctIndex: 3,
        explanation: 'tan 60° = sin 60° / cos 60° = (½√3)/(½) = √3.',
      },
      {
        id: 'qb4-4',
        question: 'Di kuadran III (180° < θ < 270°), perbandingan yang bernilai positif adalah...',
        options: ['sin θ', 'cos θ', 'tan θ', 'Semua positif'],
        correctIndex: 2,
        explanation: 'Di kuadran III hanya tangen (dan kotangen) bernilai positif.',
      },
      {
        id: 'qb4-5',
        question: 'Tangga sepanjang 6 m bersandar membentuk sudut 60° terhadap lantai. Tinggi ujung tangga dari lantai adalah...',
        options: ['3 m', '3√2 m', '3√3 m', '6√3 m'],
        correctIndex: 2,
        explanation: 'Tinggi = 6 × sin 60° = 6 × (1/2)√3 = 3√3 m.',
      },
    ],
  },
  {
    id: 'bab5',
    number: '05',
    label: 'Bab 5: Statistika',
    title: 'Statistika',
    semester: 'Genap',
    subtitle: 'Penyajian data, ukuran pemusatan (mean, median, modus), kuartil, dan penyebaran data',
    capaianPembelajaran:
      'Peserta didik dapat merepresentasikan dan menginterpretasi data menggunakan ukuran pemusatan, letak, dan penyebaran data.',
    estimatedMinutes: 40,
    topics: [
      {
        id: 'b5-1',
        title: 'Penyajian Data & Ukuran Pemusatan (Mean, Median, Modus)',
        summary:
          'Ukuran pemusatan merangkum nilai khas dari sekumpulan data melalui Mean (rata-rata hitung), Median (nilai tengah setelah diurutkan), dan Modus (nilai dengan frekuensi tertinggi).',
        keyPoints: [
          'Urutkan data dari terkecil hingga terbesar sebelum mencari median dan kuartil.',
          'Data tunggal ganjil memiliki tepat satu nilai tengah; data genap mengambil rata-rata dua nilai tengah.',
          'Data dapat memiliki satu modus, lebih dari satu modus, atau tidak memiliki modus.',
        ],
        formulas: [
          { label: 'Mean Data Tunggal', expression: 'x̄ = (∑xᵢ) / n', note: 'Jumlah data / banyak data' },
          { label: 'Mean Data Berkelompok', expression: 'x̄ = ∑(fᵢ · xᵢ) / ∑fᵢ', note: 'xᵢ = titik tengah kelas' },
        ],
        example: {
          problem: 'Diketahui nilai ulangan matematika: 70, 80, 75, 90, 80, 85. Tentukan mean, median, dan modusnya.',
          steps: [
            'Urutkan data: 70, 75, 80, 80, 85, 90 (n = 6).',
            'Mean = (70 + 75 + 80 + 80 + 85 + 90) / 6 = 480 / 6 = 80.',
            'Median = (data ke-3 + data ke-4) / 2 = (80 + 80) / 2 = 80.',
            'Modus = 80 (muncul 2 kali, terbanyak).',
          ],
          answer: 'Mean = 80, Median = 80, Modus = 80',
        },
      },
      {
        id: 'b5-2',
        title: 'Ukuran Letak Data (Kuartil & Persentil)',
        summary:
          'Kuartil membagi data terurut menjadi empat bagian sama banyak, yaitu Kuartil Bawah (Q₁), Kuartil Tengah/Median (Q₂), dan Kuartil Atas (Q₃).',
        keyPoints: [
          'Q₂ adalah median dari seluruh data terurut.',
          'Q₁ adalah median dari separuh data di sebelah kiri Q₂.',
          'Q₃ adalah median dari separuh data di sebelah kanan Q₂.',
        ],
        formulas: [
          { label: 'Letak Kuartil ke-i', expression: 'Letak Qᵢ = data ke-[i(n + 1) / 4]', note: 'i = 1, 2, 3 (data terurut)' },
          { label: 'Jangkauan Interkuartil', expression: 'H = Q₃ - Q₁', note: 'Hamparan data' },
        ],
        example: {
          problem: 'Tentukan Q₁, Q₂, Q₃ dari data terurut: 4, 5, 6, 7, 8, 9, 10.',
          steps: [
            'Banyak data n = 7. Data tengah (ke-4) adalah Q₂ = 7.',
            'Separuh kiri {4, 5, 6} memiliki nilai tengah Q₁ = 5.',
            'Separuh kanan {8, 9, 10} memiliki nilai tengah Q₃ = 9.',
          ],
          answer: 'Q₁ = 5, Q₂ = 7, Q₃ = 9',
        },
      },
      {
        id: 'b5-3',
        title: 'Ukuran Penyebaran Data (Jangkauan, Simpangan & Ragam)',
        summary:
          'Ukuran penyebaran mengukur seberapa jauh data tersebar dari pusatnya. Semakin kecil simpangan baku, semakin homogen (seragam) data tersebut.',
        keyPoints: [
          'Jangkauan (Range) = x_max - x_min.',
          'Simpangan Rata-rata mengukur rata-rata jarak mutlak tiap data terhadap mean.',
          'Simpangan Baku (Standar Deviasi, s) = akar kuadrat dari Ragam/Varians (s²).',
        ],
        formulas: [
          { label: 'Jangkauan', expression: 'R = x_max - x_min', note: 'Selisih nilai ekstrem' },
          { label: 'Varians (Ragam)', expression: 's² = ∑(xᵢ - x̄)² / n', note: 'Untuk populasi/data tunggal' },
          { label: 'Simpangan Baku', expression: 's = √(s²)', note: 'Akar dari varians' },
        ],
        example: {
          problem: 'Hitung jangkauan dan varians dari data: 2, 4, 6, 8.',
          steps: [
            'Jangkauan R = 8 - 2 = 6.',
            'Mean x̄ = (2 + 4 + 6 + 8) / 4 = 5.',
            's² = [(2-5)² + (4-5)² + (6-5)² + (8-5)²] / 4 = (9 + 1 + 1 + 9) / 4 = 20 / 4 = 5.',
          ],
          answer: 'R = 6 dan Varians s² = 5',
        },
      },
    ],
    quiz: [
      {
        id: 'qb5-1',
        question: 'Rata-rata (mean) dari data 6, 8, 7, 9, 10 adalah...',
        options: ['7,5', '8', '8,5', '9'],
        correctIndex: 1,
        explanation: '(6 + 8 + 7 + 9 + 10) / 5 = 40 / 5 = 8.',
      },
      {
        id: 'qb5-2',
        question: 'Median dari data 12, 15, 10, 18, 14, 20, 11 adalah...',
        options: ['12', '14', '15', '18'],
        correctIndex: 1,
        explanation: 'Data terurut: 10, 11, 12, 14, 15, 18, 20. Data ke-4 adalah 14.',
      },
      {
        id: 'qb5-3',
        question: 'Modus dari data 5, 7, 6, 7, 8, 5, 7, 9 adalah...',
        options: ['5', '6', '7', '8'],
        correctIndex: 2,
        explanation: 'Angka 7 muncul paling sering (3 kali).',
      },
      {
        id: 'qb5-4',
        question: 'Jangkauan (range) dari data 42, 35, 58, 29, 47, 51 adalah...',
        options: ['22', '27', '29', '31'],
        correctIndex: 2,
        explanation: 'Range = x_max - x_min = 58 - 29 = 29.',
      },
      {
        id: 'qb5-5',
        question: 'Kuartil bawah (Q₁) dari data 10, 12, 14, 16, 18, 20, 22 adalah...',
        options: ['10', '12', '14', '16'],
        correctIndex: 1,
        explanation: 'Q₂ = 16, sehingga Q₁ adalah median separuh kiri {10, 12, 14}, yaitu 12.',
      },
    ],
  },
];
