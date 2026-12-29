"use client";
import { useEffect,useState } from 'react';
import { getAccount,accountAction } from '@/lib/account';
import type { User } from '@/types';
export function useAuth(){
 const [user,setUser]=useState<User|null>(null),[loading,setLoading]=useState(true);
 useEffect(()=>{getAccount().then(setUser).catch(()=>setUser(null)).finally(()=>setLoading(false));},[]);
 return {user,loading,signOut:async()=>{await accountAction('logout');setUser(null);}};
}
