lihat 2 file json di folder ini C:\Users\haibara\Documents\Project\formasi-cpns-project\src\assets\data-scraping\data-formasi

lihat data dan lihat struktur data nya

kemudian buat website dengan react + tailwind

untuk framework dan library nya sudah saya install kamu tinggal coding

ini naro code page project nya C:\Users\haibara\Documents\Project\formasi-cpns-project\src\App.css

dan ini untuk naro code component nya C:\Users\haibara\Documents\Project\formasi-cpns-project\src\components

biar rapih template sudah saya berikan

untuk penulisan code yang jelas, penamaan fungsi dan variabel juga yang jelas pakai bahasa indonesia

kamu di perbolehkan pakai library apapun dalam project ini biar lebih mudah dan cepat dalam pengerjaan

buat responsif hp dan laptop

untuk setup code nya sudah jelaskan?

sekarang tujuan project dan bagaimana projeect dibuat

project ini hanya untuk menampilkan data yang telah di scraping, kamu ga perlu ambil online atau langsung di website nya

semua data sudah saya scraping dan project ini ambil hasil scraping atau manual ini folder nya C:\Users\haibara\Documents\Project\formasi-cpns-project\src\assets\data-scraping\data-formasi hasil scraping

kemudian terdapat fitur filter dan inilah tujuan project ini menmampilkan dan filter

filter :

1. pendidikan -select (kalau pilih informatika pilih json informatika kalau psikologi json psikologi)

2. untuk data disabilitas tidak usah dimuncul kan karna untuk mempermudah

3. jenis_formasi - radio btn (yang di ceklis dia akan muncul (kamu kelompokan dulu ada berapa kategori jenis_formasi, tidak di hardcode tapi ambil nya pakai fungsi jadi kalau ada data baru auto/  gampang sesuaikan nya))

4. instansi - radio btn (yang di ceklis dia akan muncul (kamu kelompokan dulu ada berapa kategori instansi, tidak di hardcode tapi ambil nya pakai fungsi jadi kalau ada data baru auto / gampang sesuaikan nya))

5. nama_pendidikan - input kolom (disini untuk melihat berapa pesaing jurusan misal kita input 3 berarti yang pendidikannya cuma terbuka untuk 3 jurusan dan dibawahnya, data 1 (D-IV ILMU KOMPUTER | D-IV TEKNIK KOMPUTER | D-IV STATISTIKA | D-IV TEKNIK GEODESI), data 2 (D-IV ILMU KOMPUTER | D-IV TEKNIK KOMPUTER) nah yang muncul data 2 (filter ini bertujuan mengetahui pesaing jurusan kita semakin sedikit atau ketauan semakin baik))

6. lokasi_formasi - multi select(bisa di search)(untuk fitur filter kategori ini yaitu multi select dan bisa search atau cari, kemudian untuk serach nya bisa lewat kata tengah nya misal sumedang ada data ini "Badan Gizi Nasional | KPPG Kelas II Sumedang" nah itu bisa masuk intinya bisa kata tengah kayak jawa barat, jawa tengah, Badan Gizi Nasional dan sebagainya) (kamu kelompokan dulu ada berapa kategori lokasi_formasi, tidak di hardcode tapi ambil nya pakai fungsi jadi kalau ada data baru auto / gampang sesuaikan nya) (kalau select sudah di pilih jangan masukan di list multi select search lagi, biar ga bingungin)(ini besar kecil nya huruf ga ngaruh ya tetep bisa search saya ga tau gmn kamu nge handle nya merubah data di .json, jadi besar atau kecil semua atau manipulasi user input nya biar bisa search intinya ga ngaruh mau user input besar kecil)(kata nya kayak silang kecil gitu biar bisa di tambah kurangin)

7. jumlah - input kolom (misal input 10 berarti cari formasi diatas sama dengan 10 jadi tau formasi mana yang banyak jumlah nya)

8. penghasilan_min dan penghasilan_max - input kolom (ini kayak range saja lah ya, jika kolom min kosong berarti 0-maxIput kalau max kosong berarti minInput sama dengan diatasnya, kalau dua dua nya disi, minInput - maxInput)

9. persyaratan - input kata (user bisa masukan kata kunci di array object persyaratan.nama, jadi kata yang di input dan ada persyaratan itu gausah di muncul kan misal user input : (TOEFL, transkrip) berarti ada kata tersebut di persyaratannya gausah di tampilin jadi user bisa input banyak kata, bisa di hapus juga nanti ada fitur hapus kata nya kayak silang kecil gitu biar bisa di tambah kurangin)(ini besar kecil nya huruf ga ngaruh ya tetep bisa search saya ga tau gmn kamu nge handle nya merubah data di .json, jadi besar atau kecil semua atau manipulasi user input nya biar bisa search intinya ga ngaruh mau user input besar kecil)

itu fitur fitur dan skema filter nya, nanti nya ketika user pencet cari, data filter nya di simpan di local storage jadi gausah input kembali kayak udah di set up, intinya setiap pencet cari local strorage data filter nya di save yang saat ini/ terbaru

ada menu reset filter yang menampilkan dan menghapus filter di local stroage, jadi tampilkan semua data nya

selanjut nya tampilan website nya

di json ada data total nanti munculin dan pakai ya total nya berapa masing masing json, misal fiter di gunakan nanti total data :  100 dari 939 kalau lagi reset atau lagi munculin semua data, total data 939 dari 939

kemudian card tampilan awal nya setiap formasi ada : jenis_formasi, nama_jabatan, nama_pendidikan (dalam bentuk angka misal ada 5 pendidikan yang relevan tulisannya 5), jumlah, penghasilan_min - penghasilan_max, lokasi_formasi

untuk tampilan desktop tampilannya per kolom 5 item untuk mobile, 2 item kolom nya buat responsif dan kamu bisa atur yang cocok di kecilin tulisannya, yang standar dan sebagainya 

kemudia kalau di klik barulah munculin detail nya

jenis_formasi, nama_jabatan, nama_pendidikan (dalam bentuk angka misal ada 5 pendidikan yang relevan tulisannya 5 dan value asli nya pendidikannya apa aja), jumlah, penghasilan_min - penghasilan_max, lokasi_formasi, jobdesc, (array object : persyaratan)

buat tampilannya yang bagus dan jangan terlalu ai banget tampilannya, buat yang bagus sekali untuk tampilannya kamu di perbolehkan pakai library apa saja ko untuk keperluan project ini

kalau sudah semua kamu bisa update readme.md nya dengan project saat ini

dan update/tambahkan file md ini C:\Users\haibara\Documents\Project\formasi-cpns-project\src\assets\data-scraping\data-md\memory.md tentang apa yang kamu kerjakan dan kamu buat di task ini untuk dokumentasi apa yang kamu kerjakan