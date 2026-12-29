'use client';

import {useEffect,useMemo,useRef,useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {ArrowRight,Building2,CalendarDays,ChevronRight,FlaskConical,Info,Layers,MapPin,Search,ShieldCheck,Upload,X} from 'lucide-react';
import index from '@/data/home-index.json';
import details from '@/data/home-details.json';
import {normalizeSearch} from '@/lib/geo';

type Package = (typeof index.packages)[number];
const packageTests: Record<string,string[]> = details.packageTests;
const categoryIcons: Record<string,string> = details.categoryIcons;
const testsById = new Map(index.tests.map(t=>[t.id,t]));
const popularIds=['complete-blood-count-cbc','thyroid-profile','lipid-profile','hba1c','vitamin-d','ecg'];
const popular = popularIds.map(id=>testsById.get(id)).filter((t):t is NonNullable<typeof t>=>Boolean(t));
const packageGroups=[
  {id:'all',label:'All packages'},
  {id:'general',label:'General Health'},
  {id:'men',label:"Men’s Health"},
  {id:'women',label:"Women’s Health"},
  {id:'senior',label:'Senior Citizens'},
  {id:'diabetes',label:'Diabetes'},
  {id:'heart',label:'Cardiac / Heart'},
  {id:'vitamin',label:'Vitamins'},
  {id:'organs',label:'Liver / Kidney / Bone'},
  {id:'other',label:'Other packages'}
] as const;
type PackageGroup=(typeof packageGroups)[number]['id'];
function groupOf(slug:string):PackageGroup {
  if(slug.startsWith('mens-'))return 'men';
  if(slug.startsWith('womens-'))return 'women';
  if(slug.includes('senior'))return 'senior';
  if(slug.includes('diabetes'))return 'diabetes';
  if(slug.includes('heart')||slug.includes('cardiac'))return 'heart';
  if(slug.includes('vitamin'))return 'vitamin';
  if(/liver|kidney|bone/.test(slug))return 'organs';
  if(/health-checkup|parameter/.test(slug)&&!(/employee|pregnancy|prenatal/.test(slug)))return 'general';
  return 'other';
}
function includedTests(pkg:Package){
  return (packageTests[pkg.id]||[]).map(id=>testsById.get(id)?.name).filter((n):n is string=>Boolean(n));
}
function PackagePreview({pkg,onClose}:{pkg:Package,onClose:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const el=dialog.current;if(!el)return;
    const previous=document.activeElement as HTMLElement|null;
    const overflow=document.body.style.overflow;
    el.showModal();document.body.style.overflow='hidden';
    return()=>{if(el.open)el.close();document.body.style.overflow=overflow;previous?.focus()};
  },[]);
  const inclusions=includedTests(pkg);
  return <dialog ref={dialog} className="lm-original-dialog" aria-labelledby="package-preview-title"
    onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===e.currentTarget)onClose()}}>
    <div className="lm-original-dialog-head"><div><p className="lm-eyebrow">Sample health package</p><h2 id="package-preview-title">{pkg.name}</h2></div><button type="button" className="lm-icon-btn" aria-label="Close package details" onClick={onClose}><X size={22}/></button></div>
    <div className="lm-original-dialog-body"><p className="lm-muted">{pkg.description}</p><h3>{inclusions.length} included tests</h3><ul>{inclusions.map(name=><li key={name}><FlaskConical size={15}/>{name}</li>)}</ul></div>
    <div className="lm-original-dialog-actions"><button className="lm-secondary" onClick={onClose}>Close</button><Link className="lm-primary" href={'/packages/'+pkg.slug} onClick={onClose}>Compare labs <ArrowRight size={16}/></Link></div>
  </dialog>;
}

export default function LabMartHomePage(){
  const router=useRouter();
  const [showSearch,setShowSearch]=useState(false);
  const [query,setQuery]=useState('');
  const [group,setGroup]=useState<PackageGroup>('general');
  const [packageQuery,setPackageQuery]=useState('');
  const [visiblePackages,setVisiblePackages]=useState(6);
  const [preview,setPreview]=useState<Package|null>(null);
  const [paused,setPaused]=useState(false);
  const searchInput=useRef<HTMLInputElement>(null);
  const searchButton=useRef<HTMLButtonElement>(null);
  const q=normalizeSearch(query.trim());
  const matches=useMemo(()=>q?index.tests.filter(t=>normalizeSearch(t.name).includes(q)).sort((a,b)=>Number(normalizeSearch(b.name).startsWith(q))-Number(normalizeSearch(a.name).startsWith(q))||a.name.localeCompare(b.name)).slice(0,10):[],[q]);
  const packages=useMemo(()=>index.packages.filter(p=>(group==='all'||groupOf(p.slug)===group)&&normalizeSearch(p.name).includes(normalizeSearch(packageQuery))),[group,packageQuery]);
  function openSearch(){
    setShowSearch(true);
  }
  useEffect(()=>{if(showSearch)searchInput.current?.focus()},[showSearch]);
  function closeSearch(){setShowSearch(false);setQuery('');searchButton.current?.focus({preventScroll:true})}
  function search(e:React.FormEvent){e.preventDefault();router.push('/search?q='+encodeURIComponent(query.trim()))}

  return <main className="lm-original-home">
    <header className="lm-original-hero">
      {/* Retain the original laboratory-themed hero decoration, without a JS animation bundle. */}
      <div className="lm-original-hero-art" aria-hidden="true">
        <div className="lm-molecule"><svg width="116" height="116" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M50 10 L85 30 L85 70 L50 90 L15 70 L15 30 Z"/><circle cx="50" cy="50" r="15"/></svg></div>
        <div className="lm-lab-flask"><svg width="108" height="108" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2"><path d="M30 20 L70 20 L60 80 L40 80 Z"/><line x1="25" y1="20" x2="75" y2="20"/><circle cx="50" cy="50" r="8" fill="currentColor"/><circle cx="45" cy="65" r="5" fill="currentColor"/></svg></div>
      </div>
      <div className="lm-original-wrap lm-original-hero-inner">
        <p className="lm-original-location"><MapPin size={16}/> Hyderabad · Diagnostic comparison</p>
        <h1>Find diagnostic tests <span>near you</span></h1>
        <p className="lm-original-intro">Compare diagnostic tests and health packages at listed diagnostic centers near you.</p>
        <div className="lm-original-actions">
          <button ref={searchButton} className="lm-home-action" aria-expanded={showSearch} aria-controls="home-test-search" onClick={()=>showSearch?closeSearch():openSearch()}>
            <span className="lm-home-icon bg-blue-100 text-blue-600"><Search size={25}/></span><h3>Search tests</h3><p>Find nearby labs and prices</p>
          </button>
          <Link href="/scan" className="lm-home-action">
            <span className="lm-home-icon bg-indigo-100 text-indigo-600"><Upload size={25}/></span><h3>Scan prescription</h3><p>Photo or PDF · review tests</p>
          </Link>
        </div>
        <Link href="/compare" className="lm-home-compare"><Layers size={19}/> Compare multiple tests <ArrowRight size={19}/></Link>
        <div className="lm-original-quick-links"><Link href="/centers"><Building2 size={16}/> Find a center</Link><Link href="/bookings"><CalendarDays size={16}/> My appointments</Link></div>
      </div>
    </header>

    {showSearch&&<section id="home-test-search" className="lm-original-search" aria-label="Search for diagnostic tests">
      <div className="lm-original-search-inner">
        <div className="lm-original-search-head"><h2>Search for diagnostic tests</h2><button className="lm-icon-btn" onClick={closeSearch} aria-label="Close search"><X size={22}/></button></div>
        <form className="lm-input-wrap lm-original-search-input" onSubmit={search}><Search size={20}/><input ref={searchInput} value={query} onChange={e=>setQuery(e.target.value)} aria-label="Search diagnostic tests" placeholder="Search CBC, thyroid, MRI…" autoComplete="off"/><button className="lm-primary" type="submit">Search</button></form>
        {q?<div className="lm-original-suggestions" aria-live="polite">
          <p>{matches.length?'Suggested matches':'No matching tests'}</p>
          {matches.map(t=><Link key={t.id} href={'/tests/'+t.slug} prefetch={false}><span className="lm-small-tile"><FlaskConical size={18}/></span><span>{t.name}</span><ChevronRight size={18}/></Link>)}
          <Link className="lm-original-all-results" href={'/search?q='+encodeURIComponent(query.trim())} prefetch={false}>See all search results <ArrowRight size={18}/></Link>
        </div>:<div className="lm-original-popular"><strong>Popular tests</strong>{popular.map(t=><Link href={'/tests/'+t.slug} key={t.id} prefetch={false}>{t.id==='complete-blood-count-cbc'?'CBC':t.name}</Link>)}</div>}
      </div>
    </section>}

    <section className="lm-original-supported" aria-label="Supported diagnostic centers">
      <div className="lm-original-wrap">
        <div className="lm-original-supported-head"><h2>Supported diagnostic centers</h2><button type="button" onClick={()=>setPaused(v=>!v)} aria-pressed={paused} className="lm-original-pause">{paused?'Resume':'Pause'}</button></div>
        <div className="labmart-marquee overflow-hidden" data-paused={paused} tabIndex={0} aria-label="Supported center names. Focus or hover to pause.">
          <div className="labmart-marquee-track">
            {[0,1].map(copy=><div className="labmart-marquee-set" key={copy} aria-hidden={copy===1}>{index.centers.map(c=><Link tabIndex={copy===1?-1:0} href={'/centers/'+c.slug} prefetch={false} key={c.id}>{c.name}</Link>)}</div>)}
          </div>
        </div>
      </div>
    </section>

    <section className="lm-original-section lm-original-wrap" aria-labelledby="categories-title">
      <div className="lm-original-section-head"><h2 id="categories-title">Browse test categories</h2><p>Choose a category to explore tests and compare nearby lab rates.</p></div>
      <div className="lm-original-category-grid">{index.categories.map(cat=><Link key={cat.id} href={'/categories/'+cat.slug} prefetch={false} className="lm-original-category"><span className="lm-original-category-icon" aria-hidden="true">{categoryIcons[cat.slug]||'🔬'}</span><strong>{cat.name}</strong></Link>)}</div>
    </section>

    <section className="lm-original-familiar" aria-labelledby="popular-title">
      <div className="lm-original-wrap">
        <div className="lm-original-inline-head"><h2 id="popular-title">Popular tests</h2><Link href="/search" className="lm-text-button">All tests <ArrowRight size={16}/></Link></div>
        <div className="lm-original-popular-grid">{popular.map(t=><Link href={'/tests/'+t.slug} prefetch={false} key={t.id}><FlaskConical size={19}/><strong>{t.name}</strong><ChevronRight size={17}/></Link>)}</div>
      </div>
    </section>

    <section className="lm-original-centers lm-original-section" aria-labelledby="centers-title">
      <div className="lm-original-wrap">
        <div className="lm-original-section-head"><h2 id="centers-title">Diagnostic test centers</h2><p>Explore listed diagnostic centers, their local branches and available test information.</p></div>
        <div className="lm-original-center-grid">{index.centers.map(c=><Link key={c.id} href={'/centers/'+c.slug} prefetch={false} className="lm-original-center-card"><span className="lm-original-center-mark">{c.name.charAt(0)}</span><strong>{c.name}</strong></Link>)}</div>
        <div className="lm-original-section-action"><Link href="/centers" className="lm-primary">Explore diagnostic centers <ArrowRight size={17}/></Link></div>
      </div>
    </section>

    <section className="lm-original-packages lm-original-section" id="packages" aria-labelledby="packages-title">
      <div className="lm-original-wrap">
        <div className="lm-original-section-head"><h2 id="packages-title">Diagnostic health packages</h2><p>Browse sample test bundles. Confirm provider packages and prices with the diagnostic center.</p></div>
        <div className="lm-original-package-controls">
          <div className="lm-original-package-tabs" aria-label="Filter health packages">{packageGroups.map(g=><button key={g.id} aria-pressed={group===g.id} onClick={()=>{setGroup(g.id);setPackageQuery('');setVisiblePackages(6)}}>{g.label}</button>)}</div>
          <label className="lm-input-wrap lm-original-package-search"><Search size={19}/><input value={packageQuery} aria-label="Search packages" placeholder="Search health packages" onChange={e=>{setPackageQuery(e.target.value);setGroup('all');setVisiblePackages(6)}}/></label>
        </div>
        <div className="lm-original-package-grid">{packages.slice(0,visiblePackages).map(pkg=>{
          const tests=includedTests(pkg);
          return <article className="lm-original-package-card" key={pkg.id}>
            <div className="lm-original-package-title"><h3>{pkg.name}</h3><button className="lm-icon-btn" aria-label={'View all tests in '+pkg.name} onClick={()=>setPreview(pkg)}><Info size={21}/></button></div>
            <p>{pkg.description}</p><div className="lm-original-inclusions"><strong>{tests.length} included tests</strong><div>{tests.slice(0,6).map(name=><span key={name}>{name}</span>)}{tests.length>6&&<button onClick={()=>setPreview(pkg)}>+{tests.length-6} more</button>}</div></div>
            <div className="lm-original-package-bottom"><button className="lm-text-button" onClick={()=>setPreview(pkg)}>View inclusions</button><Link className="lm-primary" href={'/packages/'+pkg.slug} prefetch={false}>Compare labs <ArrowRight size={16}/></Link></div>
          </article>
        })}</div>
        {!packages.length&&<p className="lm-original-empty">No matching packages. Try another search.</p>}
        {packages.length>visiblePackages&&<div className="lm-original-section-action"><button className="lm-secondary" onClick={()=>setVisiblePackages(v=>v+6)}>Show more packages <ChevronRight size={17}/></button></div>}
      </div>
    </section>

    <section className="lm-original-wrap lm-original-disclaimer"><ShieldCheck size={22}/><div><strong>Before visiting a diagnostic center</strong><p>Published rates are references unless a branch has confirmed them. Check current prices and availability with the center before visiting.</p></div></section>
    <footer className="lm-original-footer"><div className="lm-original-wrap lm-original-footer-grid"><div><Link href="/" className="lm-logo lm-logo-on-dark" aria-label="LabMart home"><span className="lm-brand-lab">Lab</span><span className="lm-brand-mart">Mart</span></Link><p>Compare tests, explore diagnostic centers and request appointments in Hyderabad.</p></div><div><h2>Services</h2><Link href="/search">Search tests</Link><Link href="/#packages">Health packages</Link><Link href="/scan">Scan prescription</Link></div><div><h2>Account</h2><Link href="/profile">My account</Link><Link href="/bookings">My appointments</Link><Link href="/partner">Partner with LabMart</Link></div></div></footer>
    {preview&&<PackagePreview pkg={preview} onClose={()=>setPreview(null)}/>}
  </main>
}
