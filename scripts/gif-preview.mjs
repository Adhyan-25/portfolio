import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

function blocks(bytes) {
  if (!/^GIF8[79]a$/.test(bytes.subarray(0,6).toString('ascii')) || bytes.length < 14) throw Error('Not a GIF');
  let p=13+((bytes[10]&128)?3*(2**((bytes[10]&7)+1)):0);
  const chunks=[{start:0,end:p}], delays=[];
  let looping=false,frames=0;
  const skipBlocks=offset=>{
    while(offset<bytes.length){const size=bytes[offset++]; if(size===0)return offset; offset+=size;}
    throw Error('Truncated GIF blocks');
  };
  while(p<bytes.length){
    const start=p,kind=bytes[p++];
    if(kind===0x3b){chunks.push({start,end:p});return {chunks,delays,looping,frames};}
    if(kind===0x21){
      const label=bytes[p++];
      const loop=label===0xff&&['NETSCAPE2.0','ANIMEXTS1.0'].includes(bytes.subarray(p+1,p+12).toString('ascii'));
      if(label===0xf9&&bytes[p]===4)delays.push(p+2);
      looping ||= loop;
      p=skipBlocks(p);
      if(!loop)chunks.push({start,end:p});
      continue;
    }
    if(kind===0x2c){
      const flags=bytes[p+8];p+=9+((flags&128)?3*(2**((flags&7)+1)):0);
      p=skipBlocks(p+1);frames++;chunks.push({start,end:p});continue;
    }
    throw Error('Unexpected GIF block');
  }
  throw Error('Missing GIF trailer');
}

export function inspectGif(bytes){
  const {delays,looping,frames}=blocks(bytes);
  return {frames,looping,durationMs:delays.reduce((total,offset)=>total+bytes.readUInt16LE(offset)*10,0),timedFrames:delays.length};
}

export function inlineGif(input,maxCentiseconds=470){
  const bytes=Buffer.from(input);
  const {chunks,delays,frames}=blocks(bytes);
  if(delays.length!==frames||frames<2)throw Error('Expected explicit timings for each animation frame');
  const source=delays.map(offset=>bytes.readUInt16LE(offset));
  const total=source.reduce((a,b)=>a+b,0);
  if(total<=0||frames*2>maxCentiseconds)throw Error('Cannot fit reasonable frame delays');
  if(total>maxCentiseconds){
    let sum=0,prev=0;
    for(let i=0;i<delays.length;i++){
      sum+=source[i];const next=Math.round(sum*maxCentiseconds/total);
      if(next-prev<2)throw Error('Resulting frame is too short');
      bytes.writeUInt16LE(next-prev,delays[i]);prev=next;
    }
  }
  const result=Buffer.concat(chunks.map(({start,end})=>bytes.subarray(start,end)));
  const info=inspectGif(result);
  if(info.looping||info.durationMs>maxCentiseconds*10)throw Error('Inline GIF failed validation');
  return result;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [input,out]=process.argv.slice(2);
  if(!input||!out||input===out)throw Error('Usage: node scripts/gif-preview.mjs source.gif output.gif');
  const clip=inlineGif(readFileSync(input));
  writeFileSync(out,clip);
  console.log(JSON.stringify({bytes:clip.length,...inspectGif(clip)}));
}
