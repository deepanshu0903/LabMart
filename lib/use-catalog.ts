'use client';
import {useSyncExternalStore,useEffect,useState,useCallback} from 'react';
import {getCatalog,peekCatalog,subscribeCatalog} from './catalog';
/** Warm navigation reads cached public data immediately; refresh happens in the background. */
export function useCatalog(){
 const data=useSyncExternalStore(subscribeCatalog,peekCatalog,()=>undefined);
 const [error,setError]=useState('');
 const retry=useCallback(()=>{setError('');return getCatalog().catch(()=>{setError('Unable to load the diagnostic directory. Please try again.');});},[]);
 useEffect(()=>{let live=true;getCatalog().catch(()=>{if(live)setError('Unable to load the diagnostic directory. Please try again.')});return()=>{live=false}},[]);
 return {data,error,loading:!data&&!error,retry};
}
