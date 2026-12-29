'use client';
import LabMartLoader from '@/components/LabMartLoader';
import {useEffect,useRef,useState} from 'react';
import {useRouter} from 'next/navigation';
import {Camera,FileUp,ScanLine,ShieldCheck,ArrowRight,Check,AlertCircle} from 'lucide-react';
import {findTestsInText} from '@/lib/ocrMatch';
import {getCatalog} from '@/lib/catalog';
import index from '@/data/home-index.json';
import {setSelectedTests} from '@/lib/workspace';
import TestSelection from '@/components/TestSelection';
const MAX=8*1024*1024;
const ocrPaths=()=>({workerPath:new URL('/ocr/worker.min.js',window.location.origin).href,corePath:new URL('/ocr/',window.location.origin).href,langPath:new URL('/ocr/',window.location.origin).href,workerBlobURL:false,gzip:true});
async function imageBlob(file:File):Promise<Blob>{
 const bitmap=await createImageBitmap(file);try{const scale=Math.min(1,1800/Math.max(bitmap.width,bitmap.height));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Image processing unavailable.');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);return await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Unable to prepare image.')),'image/jpeg',.85));}finally{bitmap.close();}
}
async function extractPdf(file:File,onProgress:(s:string)=>void){
 const pdfjs=await import('pdfjs-dist');
 pdfjs.GlobalWorkerOptions.workerSrc=new URL('pdfjs-dist/build/pdf.worker.min.mjs',import.meta.url).toString();
 const task=pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),enableXfa:false});
 const pdf=await task.promise;
 let result='';try{
 if(pdf.numPages>5)throw new Error('Please upload a PDF of up to 5 pages.');
 for(let n=1;n<=pdf.numPages;n++){
  onProgress('Reading PDF page '+n+' of '+pdf.numPages);
  const page=await pdf.getPage(n),content=await page.getTextContent();
  let text=content.items.map(item=>'str' in item?item.str:'').join(' ');
  if(text.trim().length<20){
   const view=page.getViewport({scale:1});const viewport=page.getViewport({scale:Math.min(2,1800/Math.max(view.width,view.height))});
   const canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
   const context=canvas.getContext('2d')!;
   await page.render({canvas,canvasContext:context,viewport}).promise;
   const tesseract=(await import('tesseract.js')).default;
   text=(await tesseract.recognize(canvas,'eng',{...ocrPaths(),logger:m=>{if(m.status==='recognizing text')onProgress('Scanning page '+n+': '+Math.round(m.progress*100)+'%')}})).data.text;
  }
  result+=text+'\n';page.cleanup();
 }
 return result;
 }finally{await task.destroy();}
}
export default function ScanPage(){
 const router=useRouter(),input=useRef<HTMLInputElement>(null),camera=useRef<HTMLInputElement>(null);
 const [tests,setTests]=useState<any[]>(index.tests),[file,setFile]=useState<File|null>(null),[ids,setIds]=useState<string[]>([]),[text,setText]=useState(''),[unavailable,setUnavailable]=useState<string[]>([]),[busy,setBusy]=useState(false),[progress,setProgress]=useState(''),[error,setError]=useState(''),[consent,setConsent]=useState(false),[reviewed,setReviewed]=useState(false),[finished,setFinished]=useState(false);
 useEffect(()=>{getCatalog().then(d=>setTests(d.tests)).catch(()=>setError('Catalog unavailable. Reload the page.'));},[]);
 function recognize(value:string,inventory=tests){const found=findTestsInText(value,inventory);setText(value);setIds(found.matches.slice(0,12).map((t:any)=>t.id));setUnavailable(found.unavailable);if(found.matches.length>12)setError('More than 12 tests were detected. Review the first 12 and compare the remaining tests in a separate selection.');setReviewed(false);setFinished(true);}
 async function run(chosen:File){setError('');setFinished(false);setIds([]);setText('');setConsent(false);setReviewed(false);
  if(!chosen||chosen.size>MAX||!['image/jpeg','image/png','image/webp','application/pdf'].includes(chosen.type)){setError('Choose a JPG, PNG, WebP, or PDF under 8 MB.');return;}
  setFile(chosen);setBusy(true);setProgress('Preparing scan…');
  try{let value:string;
   if(chosen.type==='application/pdf')value=await extractPdf(chosen,setProgress);
   else{const blob=await imageBlob(chosen);const tesseract=(await import('tesseract.js')).default;const result=await tesseract.recognize(blob,'eng',{...ocrPaths(),logger:m=>{if(m.status==='recognizing text')setProgress('Reading text · '+Math.round(m.progress*100)+'%')}});value=result.data.text;}
   const inventory=tests.length?tests:(await getCatalog()).tests;setTests(inventory);recognize(value,inventory);
  }catch(e:any){setError(e.message||'Unable to scan. Enter test names manually below.');setFinished(true);}finally{setBusy(false);}
 }
 async function handwriting(){if(!file||!consent||file.type==='application/pdf')return;setBusy(true);setError('');setProgress('Reading handwriting…');
  try{const image=await imageBlob(file);const form=new FormData();form.append('image',image,'prescription.jpg');form.append('consent','yes');const r=await fetch('/api/read-handwriting',{method:'POST',body:form});const d=await r.json();if(!r.ok)throw new Error(d.message||'Handwriting service unavailable.');recognize(d.text||'');}catch(e:any){setError(e.message);}finally{setBusy(false);}
 }
 
 return <main className="lm-page lm-compact"><div className="lm-page-head"><div><p className="lm-eyebrow">Prescription scanner</p><h1>Scan your test list</h1><p>Extract test names, review them, then compare prices together.</p></div><span className="lm-icon-tile"><ScanLine size={25}/></span></div>
 <section className="lm-card lm-upload"><div className="lm-scan-art"><ScanLine size={48}/></div><h2>Upload or take a photo</h2><p>JPG, PNG, WebP or PDF · up to 8 MB · PDF up to 5 pages</p><div className="lm-two-actions"><button className="lm-primary" disabled={busy||!tests.length} onClick={()=>input.current?.click()}><FileUp size={18}/> Choose file</button><button className="lm-secondary" disabled={busy||!tests.length} onClick={()=>camera.current?.click()}><Camera size={18}/> Take photo</button></div><input ref={input} type="file" accept="image/jpeg,image/png,image/webp,application/pdf" hidden onChange={e=>{const f=e.target.files?.[0];if(f)run(f);e.target.value=''}}/><input ref={camera} type="file" accept="image/*" capture="environment" hidden onChange={e=>{const f=e.target.files?.[0];if(f)run(f);e.target.value=''}}/>
 <div className="lm-note"><ShieldCheck size={17}/> Standard OCR processes the image locally in your browser. OCR assets are loaded from LabMart; the prescription is not uploaded.</div>
 {file&&<p className="lm-muted">{file.name}</p>}{busy&&<div className="lm-scan-progress" role="status">{progress}<span/></div>}{error&&<div className="lm-alert" role="alert">{error}</div>}</section>
 {finished&&<section className="lm-card"><h2>Review extracted tests</h2><p className="lm-muted">OCR can misread handwriting or include unrelated words. Confirm the actual tests with the prescription; no medical interpretation is performed.</p><details className="lm-breakdown"><summary>Review or correct extracted text</summary><textarea className="lm-input" rows={4} value={text} onChange={e=>setText(e.target.value)}/><button className="lm-secondary lm-wide" onClick={()=>recognize(text)}>Match corrected text</button></details>{unavailable.length>0&&<div className="lm-alert">Possibly not in our catalog: {unavailable.join(', ')}. Verify manually.</div>}
 {file?.type!=='application/pdf'&&<details className="lm-breakdown"><summary>Optional handwriting assistance</summary><p className="lm-muted">Uses Gemini only if configured. Crop or remove names, identifiers and other personal details before sharing; the image is sent to Google only after you opt in.</p><label className="lm-consent"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/> I agree to send this image for handwriting extraction.</label><button className="lm-secondary lm-wide" disabled={!consent||busy} onClick={handwriting}>Read handwriting with Gemini</button></details>}</section>}
 <section className="lm-card"><h2>{finished?'Confirm or edit test list':'Or enter tests manually'}</h2><TestSelection tests={tests} ids={ids} onChange={value=>{setIds(value);setReviewed(false)}}/><label className="lm-consent"><input type="checkbox" checked={reviewed} onChange={e=>setReviewed(e.target.checked)}/> I checked the selected test names against my intended tests.</label><button className="lm-primary lm-wide" disabled={!ids.length||!reviewed||busy} onClick={()=>{setSelectedTests(ids);router.push('/compare')}}>Compare {ids.length||''} {ids.length===1?'test':'tests'} <ArrowRight size={18}/></button></section>
 </main>
}
