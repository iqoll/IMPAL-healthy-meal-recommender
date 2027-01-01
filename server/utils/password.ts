// utils/password.ts
// Aturan password (sama dengan client/utils/validation.ts):
//   - 8 sampai 64 karakter, tanpa spasi
//   - wajib ada huruf kecil, huruf besar, dan angka
//   - simbol apa pun boleh (mis. # @ ! _ - .), tetapi tidak wajib
// Pesan error hanya menyebut syarat yang belum terpenuhi.

export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 64;

const WAJIB: { regex: RegExp; nama: string }[] = [
  { regex: /[a-z]/, nama: 'huruf kecil' },
  { regex: /[A-Z]/, nama: 'huruf besar' },
  { regex: /\d/, nama: 'angka' },
];

const gabung = (daftar: string[]) =>
  daftar.length <= 1 ? daftar.join('') : `${daftar.slice(0, -1).join(', ')}${daftar.length > 2 ? ',' : ''} dan ${daftar[daftar.length - 1]}`;

/** Pesan kenapa password ditolak; string kosong = password memenuhi aturan */
export function pesanPassword(password: string): string {
  if (/\s/.test(password)) return 'Password tidak boleh mengandung spasi.';
  // bcrypt hanya memakai 72 byte pertama, jadi karakter non-ASCII yang panjang juga dibatasi
  if ([...password].length > PASSWORD_MAX || Buffer.byteLength(password, 'utf8') > 72) {
    return `Password maksimal ${PASSWORD_MAX} karakter.`;
  }
  const bagian: string[] = [];
  if ([...password].length < PASSWORD_MIN) bagian.push(`minimal ${PASSWORD_MIN} karakter`);
  const kurang = WAJIB.filter((a) => !a.regex.test(password)).map((a) => a.nama);
  if (kurang.length) bagian.push(`mengandung ${gabung(kurang)}`);
  return bagian.length ? `Password harus ${bagian.join(', serta ')}.` : '';
}
