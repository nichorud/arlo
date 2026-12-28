// matmul kernel: O[r][c] += sum_k X[r][k]*W[c][k]; W packed in panels of 8 columns: P[panel][k][8]
// mm(x,w,o,rows,K,panels,xs,os): xs, os = byte strides
const T=[];const row=n=>{const a=[...Array(n).keys()];return `
 (func (export "mm${n}") (param $x i32) (param $w i32) (param $o i32) (param $k i32) (param $xs i32) ${a.map(r=>`(local $p${r} i32) (local $a${r} v128) (local $b${r} v128)`).join(' ')} (local $u v128) (local $v v128) (local $s v128) (local $os i32)
 ${a.map(r=>r?`(local.set $p${r} (i32.add (local.get $p${r-1}) (local.get $xs)))`:'(local.set $p0 (local.get $x))').join('\n')}
 (loop $l
  (local.set $u (v128.load (local.get $w))) (local.set $v (v128.load offset=16 (local.get $w)))
  ${a.map(r=>`(local.set $s (v128.load32_splat (local.get $p${r}))) (local.set $a${r} (f32x4.add (local.get $a${r}) (f32x4.mul (local.get $s) (local.get $u)))) (local.set $b${r} (f32x4.add (local.get $b${r}) (f32x4.mul (local.get $s) (local.get $v)))) (local.set $p${r} (i32.add (local.get $p${r}) (i32.const 4)))`).join('\n  ')}
  (local.set $w (i32.add (local.get $w) (i32.const 32)))
  (br_if $l (local.tee $k (i32.sub (local.get $k) (i32.const 1)))))
 ${a.map(r=>`(v128.store offset=${r*32} (local.get $o) (local.get $a${r})) (v128.store offset=${r*32+16} (local.get $o) (local.get $b${r}))`).join('\n')})`};
const all=`(module (memory (import "e" "m") 1) ${row(4)} ${row(1)}
 (func (export "mm") (param $x i32) (param $w i32) (param $o i32) (param $rows i32) (param $k i32) (param $pn i32) (param $xs i32) (param $os i32) (param $t i32)
  (local $r i32) (local $p i32) (local $wp i32) (local $op i32) (local $xp i32) (local $q i32)
  (loop $P
   (local.set $wp (i32.add (local.get $w) (i32.mul (local.get $p) (i32.shl (local.get $k) (i32.const 5)))))
   (local.set $xp (local.get $x)) (local.set $op (i32.add (local.get $o) (i32.shl (local.get $p) (i32.const 5)))) (local.set $r (local.get $rows))
   (block $e (loop $R
    (br_if $e (i32.lt_s (local.get $r) (i32.const 4)))
    (call 0 (local.get $xp) (local.get $wp) (local.get $t) (local.get $k) (local.get $xs))
    ${[0,1,2,3].map(r=>`(v128.store (local.get $op) (v128.load offset=${r*32} (local.get $t))) (v128.store offset=16 (local.get $op) (v128.load offset=${r*32+16} (local.get $t))) (local.set $op (i32.add (local.get $op) (local.get $os)))`).join('\n')}
    (local.set $xp (i32.add (local.get $xp) (i32.shl (local.get $xs) (i32.const 2)))) (local.set $r (i32.sub (local.get $r) (i32.const 4))) (br $R)))
   (block $f (loop $S
    (br_if $f (i32.eqz (local.get $r)))
    (call 1 (local.get $xp) (local.get $wp) (local.get $op) (local.get $k) (local.get $xs))
    (local.set $op (i32.add (local.get $op) (local.get $os))) (local.set $xp (i32.add (local.get $xp) (local.get $xs))) (local.set $r (i32.sub (local.get $r) (i32.const 1))) (br $S)))
   (br_if $P (i32.lt_s (local.tee $p (i32.add (local.get $p) (i32.const 1))) (local.get $pn))))))`;
require('wabt')().then(w=>{const m=w.parseWat('k.wat',all,{simd:true});const b=Buffer.from(m.toBinary({}).buffer);require('fs').writeFileSync('k.b64',b.toString('base64'));console.log(b.length);
 const mem=new WebAssembly.Memory({initial:200}),I=new WebAssembly.Instance(new WebAssembly.Module(b),{e:{m:mem}}).exports,F=new Float32Array(mem.buffer);
 const R=257,K=384,C=1536,x=1024,wo=x+R*K,o=wo+C*K;for(let i=0;i<R*K+C*K;i++)F[x+i]=Math.sin(i*1.7);
 let t=Date.now();for(let k=0;k<20;k++)I.mm(x*4,wo*4,o*4,R,K,C/8,K*4,C*4,64);t=(Date.now()-t)/20;console.log('GMAC/s',R*K*C/t/1e6);
 let e=0;for(const[r,c]of[[0,0],[5,9],[256,1535],[255,8],[100,777]]){let s=0;for(let k=0;k<K;k++)s+=F[x+r*K+k]*F[wo+(c>>3)*K*8+k*8+c%8];e=Math.max(e,Math.abs(s-F[o+r*C+c]))}console.log('err',e)});
