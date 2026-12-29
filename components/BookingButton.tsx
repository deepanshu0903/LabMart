'use client';
import {useRouter} from 'next/navigation';
import {setBookingIntent} from '@/lib/workspace';
export default function BookingButton({branch,ids,className='lm-primary',label='Book Now'}:{branch:string;ids:string[];className?:string;label?:string}){
 const router=useRouter();
 return <button type="button" className={className} onClick={()=>{setBookingIntent(branch,ids);router.push('/book')}}>{label}</button>
}
