import {formatPrice,type DisplayPrice} from '@/lib/directory-details';
export default function DirectoryPrice({price,compact=false}:{price:DisplayPrice;compact?:boolean}){
 const other=price.kind==='other-provider-reference';
 return <div className={'lm-price-display'+(compact?' lm-price-compact':'')}>
  {other&&<span className="lm-price-missing">Branch price not published</span>}
  <strong className={price.amount==null?'lm-price-unknown':other?'lm-price-benchmark':''}>{price.amount==null?price.label:formatPrice(price.amount)}</strong>
  {price.amount!=null&&<span className="lm-price-label">{price.label}</span>}
  {price.variant&&<span className="lm-price-context">{price.variant}</span>}
  {price.source&&<a href={price.source} target="_blank" rel="noopener noreferrer" className="lm-price-source">{price.publisher||'Price source'}{price.checkedOn?' · Checked '+price.checkedOn.slice(0,10):''}</a>}
  {!compact&&price.note&&<span className="lm-price-context">{price.note}</span>}
 </div>
}
