import Link from 'next/link';
import {ArrowLeft} from 'lucide-react';
export default function AuthLayout({children}:{children:React.ReactNode}){
 return <main className="lm-auth-shell"><Link href="/" className="lm-logo" aria-label="LabMart home"><span className="lm-brand-lab">Lab</span><span className="lm-brand-mart">Mart</span></Link><div className="lm-auth-panel">{children}<Link className="lm-back mt-4" href="/"><ArrowLeft size={17}/> Back to LabMart</Link></div></main>
}
