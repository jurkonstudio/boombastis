import * as c from "../supabase/functions/downloader/core.ts";
const ok=(n,v)=>{console.log(v?"PASS":"FAIL",n); if(!v) process.exitCode=1};
const P=c.parseUrl;
ok("tw", JSON.stringify(P("https://x.com/jack/status/20?s=20")) === JSON.stringify({platform:"twitter",id:"20".padStart(2),user:"jack"}) || P("https://x.com/jack/status/12345678?s=20")?.id==="12345678");
ok("tw mobile", P("https://mobile.twitter.com/NASA/status/1234567890/photo/1")?.user==="NASA");
ok("ig reel", P("https://www.instagram.com/reel/Cxyz123abcd/?igsh=1")?.id==="Cxyz123abcd");
ok("ig user prefix", P("https://instagram.com/someone/p/Cxyz123abcd/")?.id==="Cxyz123abcd");
ok("ig profile rejected", P("https://instagram.com/someone")===null);
ok("yt watch", P("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=3")?.id==="dQw4w9WgXcQ");
ok("yt short", P("https://youtu.be/dQw4w9WgXcQ?si=x")?.id==="dQw4w9WgXcQ");
ok("yt shorts", P("https://m.youtube.com/shorts/dQw4w9WgXcQ")?.id==="dQw4w9WgXcQ");
ok("evil host", P("https://evil.com/x.com/jack/status/12345678")===null && P("https://x.com.evil.com/a/status/12345678")===null);
ok("file scheme", P("file:///etc/passwd")===null);
// twitter mock
const tw={code:200,tweet:{text:"hello  world",author:{name:"Jack",screen_name:"jack",avatar_url:"https://pbs.twimg.com/profile_images/1/a.jpg"},media:{all:[
 {type:"photo",url:"https://pbs.twimg.com/media/AAA.jpg",width:1200,height:800},
 {type:"video",url:"https://video.twimg.com/ext_tw_video/1/pu/vid/avc1/1280x720/x.mp4",thumbnail_url:"https://pbs.twimg.com/ext_tw_video_thumb/1/a.jpg",width:1280,height:720,variants:[
  {content_type:"application/x-mpegURL",url:"https://video.twimg.com/a.m3u8"},
  {content_type:"video/mp4",bitrate:832000,url:"https://video.twimg.com/ext_tw_video/1/pu/vid/avc1/640x360/y.mp4"},
  {content_type:"video/mp4",bitrate:2176000,url:"https://video.twimg.com/ext_tw_video/1/pu/vid/avc1/1280x720/x.mp4"}]}]}}};
const f=async(u)=>{ if(u.includes("fxtwitter")) return new Response(JSON.stringify(tw),{status:200});
  if(u.includes("instagram.com")) return new Response('<script>{\\"video_url\\":\\"https:\\\\/\\\\/scontent.cdninstagram.com\\\\/v\\\\/t50\\\\/a.mp4?x=1\\\\u0026y=2\\",\\"display_url\\":\\"https:\\\\/\\\\/scontent.cdninstagram.com\\\\/v\\\\/t51\\\\/b.jpg?q=1\\\\u0026r=2\\"}</script>',{status:200});
  if(u.includes("oembed")) return new Response(JSON.stringify({title:"Song",author_name:"Chan"}),{status:200});
  return new Response("{}",{status:404})};
const r=await c.resolve(c.parseUrl("https://x.com/jack/status/12345678"),{},f);
console.log(JSON.stringify(r.items.map(i=>[i.label,i.url.slice(-22)]))); ok("tw items",r.items.length===3&&r.items[0].url.endsWith("?name=orig")&&r.items[1].label.includes("720p"));
const ig=await c.resolve(c.parseUrl("https://instagram.com/reel/Cxyz123abcd/"),{},f); console.log(JSON.stringify(ig)); ok("ig embed",ig.items[0].url==="https://scontent.cdninstagram.com/v/t50/a.mp4?x=1&y=2");
const fcob=async(u,o)=>{ if(u.includes("oembed")) return f(u); const b=JSON.parse(o.body); return new Response(JSON.stringify(b.downloadMode==="audio"?{status:"tunnel",url:"https://c.example/t/aud"}:{status:"tunnel",url:"https://c.example/t/"+b.videoQuality}),{status:200}); };
const yt=await c.resolve(c.parseUrl("https://youtu.be/dQw4w9WgXcQ"),{cobaltUrl:"https://c.example/"},fcob); ok("yt",yt.items.length===4&&yt.title==="Song");
try{await c.resolve(c.parseUrl("https://youtu.be/dQw4w9WgXcQ"),{},f);ok("yt nocfg",false)}catch(e){ok("yt not_configured",e.code==="not_configured")}
const tk=await c.signToken("k","https://video.twimg.com/a.mp4","n.mp4"); ok("token",(await c.verifyToken("k",tk))?.u==="https://video.twimg.com/a.mp4");
ok("bad key",(await c.verifyToken("z",tk))===null); ok("tamper",(await c.verifyToken("k",tk.replace(/^./,"A")))===null);
ok("expired",(await c.verifyToken("k",await c.signToken("k","https://a","n",10,Date.now()-60000)))===null);
ok("host",c.hostAllowed("https://video.twimg.com/a")&&!c.hostAllowed("https://twimg.com.evil.io/a")&&!c.hostAllowed("http://video.twimg.com/a")&&!c.hostAllowed("https://169.254.169.254/"));
