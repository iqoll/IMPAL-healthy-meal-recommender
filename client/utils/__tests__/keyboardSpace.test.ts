import { keyboardSpace } from '../keyboardSpace';

// Ukuran Samsung A55: layar 832, keyboard 310 + tombol navigasi 48
const A55 = { keyboardHeight: 310, navigationBar: 48, fullHeight: 832 };

describe('keyboardSpace', () => {
  it('tidak menyisakan ruang saat keyboard tertutup', () => {
    expect(keyboardSpace({ ...A55, keyboardHeight: 0, currentHeight: 832 })).toBe(0);
  });

  it('menyisakan setinggi keyboard + tombol navigasi jika layar tidak mengecil sendiri', () => {
    expect(keyboardSpace({ ...A55, currentHeight: 832 })).toBe(358);
  });

  it('tidak menghitung dua kali jika layar sudah mengecil sendiri', () => {
    expect(keyboardSpace({ ...A55, currentHeight: 832 - 358 })).toBe(0);
    expect(keyboardSpace({ ...A55, navigationBar: 0, currentHeight: 832 - 358 })).toBe(0);
  });

  it('hanya menambah kekurangannya jika layar mengecil sebagian', () => {
    expect(keyboardSpace({ ...A55, currentHeight: 832 - 310 })).toBe(48);
  });
});
