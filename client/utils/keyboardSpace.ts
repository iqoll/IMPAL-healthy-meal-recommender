interface KeyboardSpaceInput {
  keyboardHeight: number; // Tinggi keyboard tanpa tombol navigasi (0 saat tertutup)
  navigationBar: number;  // Tinggi tombol navigasi di bawah layar
  fullHeight: number;     // Tinggi layar sebelum keyboard terbuka
  currentHeight: number;  // Tinggi layar sekarang
}

// Ruang kosong yang harus disisakan di bawah layar agar isinya tidak tertutup keyboard.
// Sebagian HP sudah mengecilkan layarnya sendiri, jadi bagian itu tidak dihitung lagi.
export function keyboardSpace({ keyboardHeight, navigationBar, fullHeight, currentHeight }: KeyboardSpaceInput) {
  if (keyboardHeight <= 0) return 0;
  const alreadyShrunk = Math.max(0, fullHeight - currentHeight);
  return Math.max(0, keyboardHeight + navigationBar - alreadyShrunk);
}
