function Ch(x:number, y:number, z:number) {
    return x & y ^ ~x & z;
}

function Maj(x:number, y:number, z:number) {
    return x & y ^ x & z ^ y & z;
}

function sum0(x:number) {
    return (
           (x >>>  2 | x << 30)
         ^ (x >>> 13 | x << 19)
         ^ (x >>> 22 | x << 10) );
}

function sum1(x:number) {
    return (
          (x >>>  6 | x << 26)
        ^ (x >>> 11 | x << 21)
        ^ (x >>> 25 | x <<  7) );
}

function s0(x:number) {
    return (
          (x >>>  7 | x << 25)
        ^ (x >>> 18 | x << 14)
        ^ (x >>>  3) );
}

function s1(x:number) {
    return (  
          (x >>> 17 | x << 15)
        ^ (x >>> 19 | x << 13)
        ^ (x >>> 10) );
}

const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
];

const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
function hash(_75_:Uint8Array) {
    const _f1_ = new Uint32Array(_75_.buffer.byteLength >> 2); // rewriting buffer as BE 32-bit words
    const _ee_ = new DataView(_75_.buffer);
    const _35_ = new DataView(_f1_.buffer);
    for (let j = 0; j < _75_.byteLength; j+=4)
        _35_.setUint32(j, _ee_.getUint32(j), true);
    const _4f_ = new Uint32Array([...H]); // mutable intermediate hash values
    for (let i = 0, j = 0; j < _75_.length; j+=64, i+=16) {
        const M = _f1_.slice(i, i + 16);
        const W = new Uint32Array(64);
        for (let t = 0; t <= 63; t++) {
            const _16_ = M[t];
            const _f9_ = s1(W[t-2]!) + W[t-7]! + s0(W[t-15]!) + W[t-16]! >>> 0;
            W[t] = t <= 15 ? _16_! : _f9_;
        }
        let [a, b, c, d, e, f, g, h] = _4f_;
        for (let t = 0; t <= 63/*63*/; t++) {
            const T1 = h! + sum1(e!) + Ch(e!, f!, g!) + K[t]! + W[t]!;
            const T2 = sum0(a!) + Maj(a!, b!, c!);
            h = g, g = f, f = e, e = d! + T1 >>> 0, d = c, c = b, b = a, a = T1 + T2 >>> 0;
        }
        _4f_[0] = a! + _4f_[0]! >>> 0;
        _4f_[1] = b! + _4f_[1]! >>> 0;
        _4f_[2] = c! + _4f_[2]! >>> 0;
        _4f_[3] = d! + _4f_[3]! >>> 0;
        _4f_[4] = e! + _4f_[4]! >>> 0;
        _4f_[5] = f! + _4f_[5]! >>> 0;
        _4f_[6] = g! + _4f_[6]! >>> 0;
        _4f_[7] = h! + _4f_[7]! >>> 0;
    }
    const _c6_ = new DataView(_4f_.buffer);
    for (let j = 0; j < _4f_.byteLength; j+=4)
        _c6_.setUint32(j, _c6_.getUint32(j, true));
    return new Uint8Array(_4f_.buffer);
}

/**
 *  Generate a padded message for SHA256
 *  @param {number} _0c_ - The number of bits of the message outside of byte alignment. 0b1 would be 1, 0b01 would be 2, etc.
 */
function pad(M:Uint8Array, _0c_:number=0) {
    const _50_ = 0x200 - ((M.byteLength << 3) - (_0c_ == 0 ? 0 : 8 - _0c_) & 0x1ff); // bits remaining of padding this chunk
    const _a6_ = _50_ < 0x41 ? 0x200 : _50_; // bits to pad in this chunk or next
    const _5a_ = _a6_ + _50_; // combined bits to pad in this chunk and potential next
    const b = _50_ == _a6_ ? _50_ : _5a_; // if equal, apply padding in one chunk, otherwise in two. gives total padding bits
    const B = b >> 3;
    const P = new Uint8Array(M.byteLength + B);
    P.set(M);
    P[M.byteLength - (_0c_ == 0 ? 0 : 1)]! |= 0b10000000 >> _0c_;
    new DataView(P.buffer).setBigUint64(P.byteLength - 8, (BigInt(M.byteLength) << 3n) - BigInt(_0c_ == 0 ? 0 : 8 - _0c_ & 7));
    return P
}

function sha256(M:Uint8Array, unalignedBits:number=0) {
    return hash(pad(M, unalignedBits));
}

export { sha256 }