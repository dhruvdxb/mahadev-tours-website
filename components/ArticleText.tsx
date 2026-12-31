import {Fragment} from "react";

// Only supported formatting becomes React elements. Literal HTML stays text.
function inline(text:string){
 return text.split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*|\[[^\]\n]+\]\(https:\/\/[^\s)]+\))/g).map((part,i)=>{
  if(i%2===0)return part;
  if(part.startsWith("**"))return <strong key={i}>{part.slice(2,-2)}</strong>;
  if(part.startsWith("*"))return <em key={i}>{part.slice(1,-1)}</em>;
  const split=part.indexOf("](");
  const href=part.slice(split+2,-1);
  try {
    const u=new URL(href);
    if(u.protocol==="https:"&&!u.username&&!u.password)return <a key={i} href={u.href} target="_blank" rel="noopener noreferrer">{part.slice(1,split)}</a>;
  } catch {}
  return part;
 });
}
export default function ArticleText({body}:{body:string}){
 const lines=body.split(/\r?\n/).map(l=>l.trim());
 const blocks=[];
 for(let n=0;n<lines.length;n++){
   const text=lines[n];
   if(!text)continue;
   if(text.startsWith("- ")){
     const items=[text.slice(2)];
     while(lines[n+1]?.startsWith("- "))items.push(lines[++n].slice(2));
     blocks.push(<ul key={n}>{items.map((t,i)=><li key={i}>{inline(t)}</li>)}</ul>);
   }else blocks.push(<Fragment key={n}>{text.startsWith("### ")?<h3>{inline(text.slice(4))}</h3>:
     /^#{1,2} /.test(text)?<h2>{inline(text.replace(/^#{1,2} /,""))}</h2>:
     text.startsWith("> ")?<blockquote>{inline(text.slice(2))}</blockquote>:<p>{inline(text)}</p>}</Fragment>);
 }
 return <div className="article-text">{blocks}</div>;
}
