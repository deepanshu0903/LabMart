import {Phone,ExternalLink} from 'lucide-react';
import {resolveContact} from '@/lib/directory-details';
export default function DirectoryContact({contact,compact=false}:{contact:ReturnType<typeof resolveContact>;compact?:boolean}){
 return <div className={'lm-directory-contact'+(compact?' lm-directory-contact-compact':'')}>
  {contact.phone?<><a href={contact.phone.href} className="lm-contact-link"><Phone size={16}/><span>Call to confirm · {contact.phone.display}</span></a><small>{contact.scope}</small></>:contact.website?<a href={contact.website} target="_blank" rel="noopener noreferrer" className="lm-contact-link"><ExternalLink size={15}/> Check provider website for price & contact</a>:<small>Contact number not published. Confirm with the provider before visiting.</small>}
  {!compact&&contact.source&&<a href={contact.source} target="_blank" rel="noopener noreferrer" className="lm-price-source">Contact source</a>}
 </div>
}
