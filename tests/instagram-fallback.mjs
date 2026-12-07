import { igFallback, parseEmbed, parseOg } from "../supabase/functions/downloader/instagram.ts";
const ok=(n,v)=>{console.log(v?"PASS":"FAIL",n); if(!v) process.exitCode=1};
const R=(body,status=200,url="")=>{const r=new Response(body,{status}); Object.defineProperty(r,"url",{value:url}); return r;};

// 1) modern embed with contextJSON (carousel: video + photo)
const ctx={gql_data:{shortcode_media:{owner:{username:"newjeans_official"},edge_media_to_caption:{edges:[{node:{text:"hello  world"}}]},
 edge_sidecar_to_children:{edges:[{node:{is_video:true,video_url:"https://scontent.cdninstagram.com/v/a.mp4?x=1&y=2",display_url:"https://scontent.cdninstagram.com/v/t1.jpg"}},{node:{display_url:"https://scontent-x.fbcdn.net/v/p2.jpg"}}]}}}};
const html1='<script>handle({"contextJSON":'+JSON.stringify(JSON.stringify(ctx))+'})</script>';
const a=parseEmbed(html1); ok("embed carousel", a&&a.items.length===2&&a.items[0].type==="video"&&a.items[1].type==="image"&&a.author==="@newjeans_official"&&a.title==="hello world");
// 2) loose regex (old format)
const html2='<script>{\\"video_url\\":\\"https:\\\\/\\\\/scontent.cdninstagram.com\\\\/v\\\\/t50\\\\/a.mp4?x=1\\\\u0026y=2\\"}</script>';
const b=parseEmbed(html2); ok("embed regex", b&&b.items[0].url==="https://scontent.cdninstagram.com/v/t50/a.mp4?x=1&y=2");
// 3) OG
const html3='<meta property="og:video" content="https://scontent.cdninstagram.com/v/x.mp4?a=1&amp;b=2" /><meta property="og:image" content="https://scontent.cdninstagram.com/v/i.jpg"><meta property="og:title" content="Kim on Instagram: &quot;hi&quot;">';
const c=parseOg(html3); ok("og", c&&c.items[0].url==="https://scontent.cdninstagram.com/v/x.mp4?a=1&b=2"&&c.author==="Kim");
// 4) evil host rejected
ok("evil host", parseOg('<meta property="og:video" content="https://evil.com/x.mp4">')===null);
// 5) flow: embed 403 -> og works
let calls=[];
const f1=async(u)=>{calls.push(u); if(u.includes("/embed/")) return R("blocked",403); if(u.endsWith("/p/ABCDE12/")) return R(html3,200,u); return R("{}",404)};
const r1=await igFallback("ABCDE12",f1); ok("flow og", r1.items.length===1&&r1.seen.join()==="e403,m403");
// 6) all blocked
const f2=async(u)=>R("login",200,"https://www.instagram.com/accounts/login/?next=x");
const r2=await igFallback("ABCDE12",f2); ok("blocked", r2.items.length===0&&r2.seen.includes("elogin")); console.log(r2.seen.join());
// 7) 404
const f3=async()=>R("nf",404); const r3=await igFallback("ABCDE12",f3); ok("404 seen", r3.seen.some(s=>s.endsWith("404")));
// 8) network error
const f4=async()=>{throw new Error("x")}; const r4=await igFallback("ABCDE12",f4); ok("neterr", r4.items.length===0&&r4.seen.includes("eerr"));
// 9) graphql
const f5=async(u,o)=>{ if(o&&o.method==="POST") return R(JSON.stringify({data:{xdt_shortcode_media:{owner:{username:"u"},video_versions:[{url:"https://scontent.cdninstagram.com/v/g.mp4"}],image_versions2:{candidates:[{url:"https://scontent.cdninstagram.com/v/g.jpg"}]}}}}),200); return R("x",403)};
const r5=await igFallback("ABCDE12",f5); ok("graphql", r5.items.length===1&&r5.items[0].url.endsWith("g.mp4"));
// 10) photo post: OG preview is cropped -> media redirect gives the full image
const ogImg='<meta property="og:image" content="https://scontent.cdninstagram.com/v/c0.135.1080.1080a/crop.jpg"><meta property="og:title" content="Kim on Instagram: hi">';
const f6=async(u,o)=>{ if(u.includes("/embed/")) return R("x",403); if(u.includes("/media/?size=l")){const r=new Response(null,{status:302,headers:{location:"https://scontent.cdninstagram.com/v/full.jpg"}}); return r;} return R(ogImg,200,u)};
const r6=await igFallback("ABCDE12",f6); ok("full image", r6.items[0].url.endsWith("full.jpg")&&r6.via==="ou"&&r6.author==="Kim");
// 11) media redirect fails -> graphql -> else keep OG
const f7=async(u,o)=>{ if(u.includes("/embed/")) return R("x",403); if(u.includes("/media/")) return R("x",404); if(o&&o.method==="POST") return R("{}",500); return R(ogImg,200,u)};
const r7=await igFallback("ABCDE12",f7); ok("keep og", r7.via==="o"&&r7.items[0].url.endsWith("crop.jpg"));
