const fs = require('fs');
const path = require('path');

// ── Read content files ────────────────────────────────────────────────────

function readJSON(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (e) {
    return null;
  }
}

function readMarkdownFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter(f => f.endsWith('.md'))
    .map(f => {
      const raw = fs.readFileSync(path.join(dir, f), 'utf8');
      const match = raw.match(/^---\n([\s\S]*?)\n---/);
      if (!match) return null;
      const fields = {};
      match[1].split('\n').forEach(line => {
        const [key, ...rest] = line.split(':');
        if (key && rest.length) fields[key.trim()] = rest.join(':').trim().replace(/^["']|["']$/g, '');
      });
      // handle multiline description
      const descMatch = raw.match(/description:\s*["']?([\s\S]*?)["']?\n(?:\w|---)/);
      if (descMatch) fields.description = descMatch[1].trim();
      return fields;
    })
    .filter(Boolean)
    .sort((a, b) => (parseInt(a.order) || 99) - (parseInt(b.order) || 99));
}

const galleryItems  = readMarkdownFiles('content/gallery');
const serviceItems  = readMarkdownFiles('content/services');
const contactData   = readJSON('content/settings/contact.json') || {
  phone: '(701) 730-0184',
  phone_raw: '7017300184',
  service_area: 'San Antonio, TX & Surrounding Areas',
  experience: '10+'
};
const reviewsData   = readJSON('content/settings/reviews.json') || { reviews: [] };
const reviews       = reviewsData.reviews || [];

// ── Fallback content when CMS is empty ───────────────────────────────────

const defaultGallery = [];

const defaultServices = [
  { title:'Washer Repair', image:'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80', description:"Not draining, won't spin, or making noise? Ali diagnoses and fixes all washer issues quickly so laundry day gets back on track." },
  { title:'Dryer Repair', image:'https://images.unsplash.com/photo-1604335399105-a0c585fd81a1?w=600&q=80', description:"Dryer not heating, taking too long, or not starting? Ali will have it running efficiently again — often the same day." },
  { title:'Refrigerator Repair', image:'https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?w=600&q=80', description:'From not cooling to strange sounds or leaking — Ali handles all refrigerator repairs to keep your food safe and fresh.' },
  { title:'Dishwasher Repair', image:'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&q=80', description:"Not cleaning properly, not draining, or leaving spots? Ali will restore your dishwasher to full performance." },
  { title:'Installation', image:'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600&q=80', description:'Just bought a new appliance? Ali handles professional installation for washers, dryers, dishwashers, and more.' },
  { title:'In-Home Service', image:'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&q=80', description:'Ali comes to you anywhere in the San Antonio area. No hauling required — he brings everything needed to your door.' },
];

const defaultReviews = [
  { author:'Daniel Perez', text:"Ali did an excellent job! He was incredibly efficient and offered very reasonable pricing. I highly recommend his services to anyone looking for quality work at a fair price.", date:'9 months ago', badge:'' },
  { author:'Ivonne Dartayet', text:"My daughter recommended this company to me, and I truly believe it was the best choice I could have made. The service was efficient and professional. I will definitely be using his services anytime I need help with any appliance.", date:'11 months ago', badge:'' },
  { author:'Ana Laura Dartayet', text:"The technician was professional and arrived on time. He provided a clear explanation of the issue with my refrigerator and patiently answered all of my questions. I highly recommend this company.", date:'11 months ago', badge:'' },
  { author:'Amanda Diaz', text:"Ali was very helpful, kind and assertive. He went above and beyond to help me and my family. Definitely would request him again as a repair man. Great service.", date:'1 year ago', badge:'' },
  { author:'MathMotor', text:"I would highly recommend Jaafar Appliances for service. Ali has worked on several appliances for us. He is very experienced, honest, and fairly priced for the great work that he does!", date:'2 years ago', badge:'Local Guide' },
  { author:'Yasser Jassim', text:"Professional, affordable and quick service. Ali got here on time and found the issue with my refrigerator and fixed it the same day. Highly recommended.", date:'2 years ago', badge:'' },
  { author:'Kiki Johnson', text:"Great service! Fair rates! Very timely and the technician knew his stuff! I will absolutely use this company again!", date:'1 year ago', badge:'Local Guide' },
  { author:'Mohanad Hameed', text:"He was very friendly and knowledgeable. He didn't try to scam me or take advantage. He's a very great guy — I highly recommend him for anything that would be needing repairs.", date:'1 year ago', badge:'' },
  { author:'William Rohn', text:"Great service again! Fast, friendly, great diagnosis and repair!", date:'11 months ago', badge:'Local Guide' },
];

const gallery  = galleryItems.length  ? galleryItems  : defaultGallery;
const services = serviceItems.length  ? serviceItems  : defaultServices;
const allReviews = reviews.length     ? reviews       : defaultReviews;

// ── HTML generators ───────────────────────────────────────────────────────

function galleryHTML() {
  // Assign random size classes in a repeating pattern so the grid feels organic
  const patterns = ['tall', 'normal', 'normal', 'normal', 'tall', 'wide', 'normal', 'tall', 'normal', 'normal', 'wide', 'normal', 'tall', 'normal', 'normal'];
  return gallery.map((item, i) => {
    const size = patterns[i % patterns.length];
    return `
      <div class="gal-item gal-${size}" data-gallery-index="${i}" role="button" tabindex="0" aria-label="Open ${item.title}">
        <div class="gal-img-wrap">
          <img class="gal-img" src="${item.image}" alt="${item.title}"/>
          <div class="gal-shine"></div>
        </div>
      </div>`;
  }).join('\n');
}

function servicesHTML() {
  return services.map((s, i) => `
    <div class="service-card">
      <img class="service-photo" src="${s.image}" alt="${s.title}"/>
      <div class="service-card-body">
        <span class="service-num">0${i+1}</span>
        <h3>${s.title}</h3>
        <p>${s.description}</p>
      </div>
    </div>`).join('\n');
}

function reviewsHTML() {
  const googleReviewsUrl = 'https://www.google.com/search?q=Jaafar+Appliances+San+Antonio+reviews';
  return allReviews.map(r => `
    <a class="review-card" href="${googleReviewsUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;cursor:pointer;">
      <div class="review-stars">★★★★★</div>
      <p class="review-text">${r.text}</p>
      <div class="review-author">${r.author}</div>
      <div class="review-date">${r.date}${r.badge ? ' · ' + r.badge : ''}</div>
      <div class="review-platform">Google Review</div>
    </a>
  `).join('\n');
}

// ── Full HTML template ────────────────────────────────────────────────────

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>Jaafar Appliances — Expert In-Home Repair · San Antonio, TX</title>
<link rel="preconnect" href="https://fonts.googleapis.com"/>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=DM+Sans:wght@300;400;500&display=swap" rel="stylesheet"/>
<style>
:root{--black:#080808;--deep:#0d0d0d;--card:#111111;--border:rgba(255,255,255,0.07);--gold:#c9a84c;--gold-light:#e8c97a;--gold-glow:rgba(201,168,76,0.15);--white:#f5f0e8;--muted:rgba(245,240,232,0.5);}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
html{scroll-behavior:smooth;overflow-x:hidden;}
body{background:var(--black);color:var(--white);font-family:'DM Sans',sans-serif;font-weight:300;overflow-x:hidden;cursor:none;}
#cursor{position:fixed;width:10px;height:10px;background:var(--gold);border-radius:50%;pointer-events:none;z-index:9999;transform:translate(-50%,-50%);mix-blend-mode:difference;}
#cursor-ring{position:fixed;width:36px;height:36px;border:1.5px solid rgba(201,168,76,0.5);border-radius:50%;pointer-events:none;z-index:9998;transform:translate(-50%,-50%);transition:width .3s,height .3s;}
body::before{content:'';position:fixed;inset:0;z-index:0;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.03'/%3E%3C/svg%3E");background-size:200px;pointer-events:none;opacity:.5;}
nav{position:fixed;top:0;left:0;right:0;z-index:100;display:flex;align-items:center;justify-content:space-between;padding:1.4rem 3rem;border-bottom:1px solid transparent;transition:background .4s,border-color .4s,padding .4s;}
nav.scrolled{background:rgba(8,8,8,0.93);backdrop-filter:blur(20px);border-color:var(--border);padding:1rem 3rem;}
.nav-logo{font-family:'Bebas Neue',sans-serif;font-size:1.6rem;letter-spacing:.1em;color:var(--white);text-decoration:none;}
.nav-logo span{color:var(--gold);}
.nav-links{display:flex;gap:2.4rem;list-style:none;}
.nav-links a{color:var(--muted);text-decoration:none;font-size:.82rem;letter-spacing:.12em;text-transform:uppercase;position:relative;transition:color .3s;}
.nav-links a::after{content:'';position:absolute;bottom:-3px;left:0;width:0;height:1px;background:var(--gold);transition:width .35s;}
.nav-links a:hover{color:var(--white);}
.nav-links a:hover::after{width:100%;}
.nav-cta{background:var(--gold);color:var(--black);padding:.55rem 1.4rem;font-size:.8rem;letter-spacing:.1em;text-transform:uppercase;font-weight:500;text-decoration:none;transition:background .3s,transform .2s;clip-path:polygon(6px 0%,100% 0%,calc(100% - 6px) 100%,0% 100%);}
.nav-cta:hover{background:var(--gold-light);transform:translateY(-1px);}
#hero{min-height:100vh;display:flex;align-items:center;position:relative;overflow:hidden;padding:0 3rem;}
.hero-bg{position:absolute;inset:0;background:radial-gradient(ellipse 80% 60% at 70% 50%,rgba(201,168,76,0.06) 0%,transparent 70%),radial-gradient(ellipse 40% 40% at 20% 80%,rgba(58,143,212,0.04) 0%,transparent 60%);}
.hero-grid{position:absolute;inset:0;background-image:linear-gradient(to right,rgba(255,255,255,0.02) 1px,transparent 1px),linear-gradient(to bottom,rgba(255,255,255,0.02) 1px,transparent 1px);background-size:80px 80px;mask-image:radial-gradient(ellipse 80% 80% at 50% 50%,black 20%,transparent 80%);}
.hero-content{position:relative;z-index:2;max-width:900px;}
.hero-eyebrow{display:inline-flex;align-items:center;gap:.8rem;font-size:.72rem;letter-spacing:.25em;text-transform:uppercase;color:var(--gold);margin-bottom:2rem;opacity:0;transform:translateY(20px);animation:fadeUp .8s .3s forwards;}
.hero-eyebrow::before{content:'';display:block;width:32px;height:1px;background:var(--gold);}
h1{font-family:'Bebas Neue',sans-serif;font-size:clamp(4.5rem,10vw,9rem);line-height:.92;letter-spacing:.02em;opacity:0;transform:translateY(40px);animation:fadeUp .9s .5s forwards;}
h1 .g{color:var(--gold);display:block;}
h1 .o{-webkit-text-stroke:1px rgba(245,240,232,0.2);color:transparent;display:block;}
.hero-sub{margin-top:2rem;font-size:1.05rem;color:var(--muted);max-width:480px;line-height:1.7;opacity:0;transform:translateY(20px);animation:fadeUp .8s .8s forwards;}
.hero-actions{margin-top:3rem;display:flex;gap:1.2rem;align-items:center;opacity:0;transform:translateY(20px);animation:fadeUp .8s 1s forwards;}
.btn-primary{background:var(--gold);color:var(--black);padding:.9rem 2.4rem;font-size:.85rem;letter-spacing:.1em;text-transform:uppercase;font-weight:500;text-decoration:none;display:inline-flex;align-items:center;gap:.6rem;transition:background .3s,transform .2s,box-shadow .3s;clip-path:polygon(10px 0%,100% 0%,calc(100% - 10px) 100%,0% 100%);}
.btn-primary:hover{background:var(--gold-light);box-shadow:0 0 40px rgba(201,168,76,0.3);transform:translateY(-2px);}
.btn-ghost{color:var(--white);text-decoration:none;font-size:.82rem;letter-spacing:.1em;text-transform:uppercase;display:inline-flex;align-items:center;gap:.6rem;border-bottom:1px solid var(--border);padding-bottom:2px;transition:color .3s,border-color .3s;}
.btn-ghost:hover{color:var(--gold);border-color:var(--gold);}
.hero-stats{position:absolute;right:3rem;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:2rem;z-index:2;opacity:0;animation:fadeIn 1s 1.2s forwards;}
.stat-num{font-family:'Bebas Neue',sans-serif;font-size:3.2rem;line-height:1;color:var(--gold);}
.stat-label{font-size:.68rem;letter-spacing:.15em;text-transform:uppercase;color:var(--muted);margin-top:.3rem;}
.stat-divider{width:1px;height:40px;background:var(--border);margin:0 auto;}
.scroll-hint{position:absolute;bottom:2rem;left:50%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:.6rem;font-size:.65rem;letter-spacing:.2em;text-transform:uppercase;color:var(--muted);z-index:2;opacity:0;animation:fadeIn 1s 1.5s forwards;}
.scroll-line{width:1px;height:50px;background:linear-gradient(to bottom,var(--gold),transparent);animation:scrollPulse 1.8s ease-in-out infinite;}
.marquee-wrap{overflow:hidden;border-top:1px solid var(--border);border-bottom:1px solid var(--border);padding:1.2rem 0;background:rgba(201,168,76,0.03);}
.marquee-track{display:flex;gap:3rem;width:max-content;animation:marquee 28s linear infinite;}
.marquee-item{font-family:'Bebas Neue',sans-serif;font-size:1.1rem;letter-spacing:.15em;color:var(--muted);white-space:nowrap;display:flex;align-items:center;gap:3rem;}
.marquee-item::after{content:'·';color:var(--gold);font-size:1.4rem;}
#main-tabs{position:relative;z-index:1;}
.tab-nav{position:sticky;top:62px;z-index:50;background:rgba(8,8,8,0.95);backdrop-filter:blur(20px);border-bottom:1px solid var(--border);display:flex;overflow-x:auto;}
.tab-nav::-webkit-scrollbar{display:none;}
.tab-btn{flex:1;min-width:120px;padding:1.3rem 1.5rem;font-size:.75rem;letter-spacing:.18em;text-transform:uppercase;color:var(--muted);background:none;border:none;border-bottom:2px solid transparent;cursor:none;transition:color .3s,border-color .3s;white-space:nowrap;font-family:'DM Sans',sans-serif;}
.tab-btn:hover{color:var(--white);}
.tab-btn.active{color:var(--gold);border-bottom-color:var(--gold);}
.tab-panel{display:none;}
.tab-panel.active{display:block;}
.t-section{padding:7rem 3rem;}
.t-section.dark{background:var(--deep);}
.section-label{font-size:.68rem;letter-spacing:.3em;text-transform:uppercase;color:var(--gold);margin-bottom:1.2rem;display:flex;align-items:center;gap:.8rem;}
.section-label::before{content:'';display:block;width:24px;height:1px;background:var(--gold);}
h2{font-family:'Bebas Neue',sans-serif;font-size:clamp(2.8rem,5vw,4.5rem);line-height:1;letter-spacing:.02em;}
.services-header{max-width:600px;margin-bottom:5rem;}
.services-header p{margin-top:1.5rem;color:var(--muted);line-height:1.75;}
.services-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:2rem;}
.service-card{background:var(--card);padding:0;position:relative;overflow:hidden;transition:transform .4s cubic-bezier(.22,1,.36,1);border:1px solid var(--border);}
.service-card::before{content:'';position:absolute;inset:0;background:linear-gradient(135deg,var(--gold-glow),transparent 60%);opacity:0;transition:opacity .4s;z-index:1;}
.service-card::after{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,transparent,var(--gold),transparent);transform:scaleX(0);transition:transform .4s;z-index:2;}
.service-card:hover::before{opacity:1;}
.service-card:hover::after{transform:scaleX(1);}
.service-card:hover{transform:translateY(-6px);box-shadow:0 20px 60px rgba(0,0,0,0.4);}
.service-photo{width:100%;height:220px;object-fit:cover;object-position:center center;display:block;filter:grayscale(30%);transition:filter .5s,transform .5s;}
.service-card:hover .service-photo{filter:grayscale(0%);transform:scale(1.04);}
.service-card-body{padding:1.8rem 2rem 2.2rem;position:relative;z-index:1;}
.service-num{position:absolute;top:1rem;right:1.5rem;font-family:'Bebas Neue',sans-serif;font-size:3.5rem;color:rgba(255,255,255,0.04);line-height:1;}
.service-card h3{font-family:'Cormorant Garamond',serif;font-size:1.4rem;font-weight:600;margin-bottom:.8rem;}
.service-card p{color:var(--muted);font-size:.88rem;line-height:1.7;}
.why-grid{display:grid;grid-template-columns:1fr 1fr;gap:5rem;align-items:center;}
.why-visual{position:relative;height:480px;}
.why-box{position:absolute;border:1px solid var(--border);}
.why-box-1{top:0;left:0;right:15%;bottom:15%;background:linear-gradient(135deg,var(--card),var(--deep));}
.why-box-2{top:20%;left:20%;right:-5%;bottom:-5%;background:var(--card);border-color:rgba(201,168,76,0.2);}
.why-center{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);z-index:10;text-align:center;background:var(--black);border:1px solid var(--gold);padding:2.5rem 3rem;animation:glow-pulse 3s ease-in-out infinite;}
.why-center-num{font-family:'Bebas Neue',sans-serif;font-size:4.5rem;color:var(--gold);line-height:1;}
.why-stars{color:var(--gold);font-size:1.1rem;margin:.4rem 0;}
.why-center-label{font-size:.72rem;letter-spacing:.2em;text-transform:uppercase;color:var(--muted);}
.why-content h2{margin-bottom:1.5rem;}
.why-content>p{color:var(--muted);line-height:1.8;margin-bottom:2rem;}
.why-list{display:flex;flex-direction:column;gap:1.2rem;}
.why-item{display:flex;gap:1.2rem;align-items:flex-start;padding:1.2rem 1.5rem;border:1px solid var(--border);background:var(--card);transition:border-color .3s,transform .3s;}
.why-item:hover{border-color:rgba(201,168,76,0.4);transform:translateX(4px);}
.why-item-icon{width:32px;height:32px;border:1px solid rgba(201,168,76,0.3);display:flex;align-items:center;justify-content:center;flex-shrink:0;color:var(--gold);font-family:'Bebas Neue',sans-serif;font-size:1rem;}
.why-item-text h4{font-family:'Cormorant Garamond',serif;font-size:1.1rem;font-weight:600;margin-bottom:.3rem;}
.why-item-text p{font-size:.85rem;color:var(--muted);}
.appliances-layout{display:grid;grid-template-columns:1fr 1fr;gap:5rem;align-items:start;margin-top:4rem;}
.appliances-col h3{font-family:'Cormorant Garamond',serif;font-size:1.8rem;font-weight:600;margin-bottom:2rem;padding-bottom:1rem;border-bottom:1px solid var(--border);}
.appliance-list{display:flex;flex-direction:column;gap:.6rem;}
.appliance-row{display:flex;align-items:center;gap:1.2rem;padding:1rem 1.4rem;border:1px solid var(--border);background:var(--card);transition:border-color .3s,transform .3s,background .3s;}
.appliance-row:hover{border-color:rgba(201,168,76,0.4);transform:translateX(5px);background:rgba(201,168,76,0.04);}
.appliance-row-num{font-family:'Bebas Neue',sans-serif;font-size:1.1rem;color:rgba(201,168,76,0.35);min-width:28px;}
.appliance-row-name{font-size:.88rem;letter-spacing:.08em;text-transform:uppercase;color:var(--white);}
.appliance-row-desc{margin-left:auto;font-size:.75rem;color:var(--muted);text-align:right;max-width:180px;line-height:1.4;}
.brands-section{margin-top:5rem;}
.brands-intro{color:var(--muted);line-height:1.8;margin-top:1rem;margin-bottom:3rem;max-width:700px;}
.brands-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:1.5px;border:1.5px solid var(--border);}
.brand-card{background:var(--card);padding:1.8rem 1.5rem;position:relative;overflow:hidden;transition:background .3s,transform .3s;}
.brand-card::after{content:'';position:absolute;bottom:0;left:0;right:0;height:2px;background:var(--gold);transform:scaleX(0);transition:transform .4s;}
.brand-card:hover{background:rgba(201,168,76,0.05);transform:translateY(-3px);}
.brand-card:hover::after{transform:scaleX(1);}
.brand-card-name{font-family:'Bebas Neue',sans-serif;font-size:1.5rem;letter-spacing:.08em;color:var(--white);margin-bottom:.4rem;}
.brand-card-origin{font-size:.68rem;letter-spacing:.15em;text-transform:uppercase;color:var,--gold;}
.brand-card-desc{font-size:.78rem;color:var(--muted);line-height:1.6;margin-top:.6rem;}
.brands-footer{margin-top:2rem;padding:1.5rem 2rem;border:1px solid rgba(201,168,76,0.2);background:rgba(201,168,76,0.04);display:flex;align-items:center;gap:1.5rem;}
.brands-footer-icon{font-family:'Bebas Neue',sans-serif;font-size:2rem;color:var(--gold);}
.brands-footer p{color:var(--muted);font-size:.88rem;line-height:1.7;}
.gallery-header{max-width:600px;margin-bottom:4rem;}
.gallery-header p{margin-top:1.2rem;color:var(--muted);line-height:1.75;}
.gal-grid{display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:210px;gap:6px;}
.gal-item{overflow:hidden;display:flex;flex-direction:column;background:var(--card);border:1px solid var(--border);}
.gal-normal{grid-row:span 1;}
.gal-tall{grid-row:span 2;}
.gal-wide{grid-column:span 2;grid-row:span 1;}
.gal-img-wrap{position:relative;overflow:hidden;flex:1;min-height:0;}
.gal-img{width:100%;height:100%;object-fit:cover;object-position:center;display:block;filter:grayscale(10%);transition:transform .6s cubic-bezier(.22,1,.36,1),filter .5s;}
.gal-shine{position:absolute;inset:0;background:linear-gradient(135deg,rgba(201,168,76,.12) 0%,transparent 55%);opacity:.35;transition:opacity .4s;}
.gal-item:hover .gal-img{transform:scale(1.06);filter:grayscale(0%);}
.gal-item:hover .gal-shine{opacity:1;}
.reviews-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:1.5px;margin-top:4rem;border:1.5px solid var(--border);}
.review-card{background:var(--card);padding:2.5rem;position:relative;overflow:hidden;transition:background .3s;}
.review-card::before{content:'"';font-family:'Cormorant Garamond',serif;font-size:8rem;line-height:.7;color:rgba(201,168,76,0.07);position:absolute;top:1rem;right:1.5rem;pointer-events:none;}
.review-card:hover{background:rgba(201,168,76,0.04);}
.review-stars{color:var(--gold);font-size:1rem;margin-bottom:1.2rem;letter-spacing:.2em;}
.review-text{font-family:'Cormorant Garamond',serif;font-size:1.1rem;font-style:italic;line-height:1.6;color:var(--white);margin-bottom:1.5rem;}
.review-author{font-size:.82rem;font-weight:500;color:var(--white);}
.review-date{margin-top:.3rem;font-size:.68rem;color:var(--muted);letter-spacing:.08em;}
.review-platform{margin-top:.4rem;font-size:.68rem;color:var(--gold);letter-spacing:.1em;text-transform:uppercase;}
.contact-grid{display:grid;grid-template-columns:1fr 1fr;gap:5rem;align-items:start;}
.contact-item{display:flex;gap:1.2rem;align-items:center;padding:1.4rem 1.8rem;border:1px solid var(--border);background:var(--card);text-decoration:none;color:var(--white);transition:all .3s;margin-bottom:1rem;}
.contact-item:hover{border-color:var(--gold);transform:translateX(4px);background:var(--gold-glow);}
.contact-item-icon{width:36px;height:36px;border:1px solid rgba(201,168,76,0.3);display:flex;align-items:center;justify-content:center;flex-shrink:0;}
.contact-item-icon svg{width:18px;height:18px;stroke:var(--gold);fill:none;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;}
.contact-item-label{font-size:.68rem;letter-spacing:.15em;text-transform:uppercase;color:var(--gold);}
.contact-item-value{font-size:.95rem;margin-top:.2rem;}
.call-cta{background:var(--gold);color:var(--black);display:flex;align-items:center;gap:1.2rem;padding:2rem 2.5rem;text-decoration:none;transition:background .3s,box-shadow .3s,transform .2s;margin-top:2rem;clip-path:polygon(12px 0%,100% 0%,calc(100% - 12px) 100%,0% 100%);}
.call-cta:hover{background:var(--gold-light);box-shadow:0 0 50px rgba(201,168,76,0.3);transform:translateY(-2px);}
.call-cta-label{font-size:.7rem;letter-spacing:.2em;text-transform:uppercase;color:rgba(8,8,8,0.7);}
.call-cta-num{font-family:'Bebas Neue',sans-serif;font-size:2.2rem;color:var(--black);letter-spacing:.05em;line-height:1;margin-top:.2rem;}
.call-icon svg{width:40px;height:40px;stroke:var(--black);fill:none;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;}
footer{border-top:1px solid var(--border);padding:3rem;display:flex;align-items:center;justify-content:space-between;background:var(--black);}
.footer-logo{font-family:'Bebas Neue',sans-serif;font-size:1.4rem;letter-spacing:.1em;color:var(--white);}
.footer-logo span{color:var(--gold);}
.footer-copy{font-size:.75rem;color:var(--muted);}
.footer-links{display:flex;gap:2rem;list-style:none;}
.footer-links a{font-size:.75rem;color:var(--muted);text-decoration:none;letter-spacing:.08em;transition:color .3s;}
.footer-links a:hover{color:var(--gold);}
@keyframes fadeUp{to{opacity:1;transform:translateY(0);}}
@keyframes fadeIn{to{opacity:1;}}
@keyframes marquee{from{transform:translateX(0);}to{transform:translateX(-50%);}}
@keyframes scrollPulse{0%,100%{opacity:1;}50%{opacity:.3;}}
@keyframes glow-pulse{0%,100%{box-shadow:0 0 30px rgba(201,168,76,0.12);}50%{box-shadow:0 0 60px rgba(201,168,76,0.3);}}
.reveal{opacity:0;transform:translateY(40px);transition:opacity .8s cubic-bezier(.22,1,.36,1),transform .8s cubic-bezier(.22,1,.36,1);}
.reveal.visible{opacity:1;transform:translateY(0);}
.reveal-left{opacity:0;transform:translateX(-40px);transition:opacity .8s cubic-bezier(.22,1,.36,1),transform .8s cubic-bezier(.22,1,.36,1);}
.reveal-left.visible{opacity:1;transform:translateX(0);}
.reveal-right{opacity:0;transform:translateX(40px);transition:opacity .8s cubic-bezier(.22,1,.36,1),transform .8s cubic-bezier(.22,1,.36,1);}
.reveal-right.visible{opacity:1;transform:translateX(0);}
.stagger>*{opacity:0;transform:translateY(30px);transition:opacity .6s,transform .6s;}
.stagger.visible>*:nth-child(1){opacity:1;transform:none;transition-delay:.05s;}
.stagger.visible>*:nth-child(2){opacity:1;transform:none;transition-delay:.15s;}
.stagger.visible>*:nth-child(3){opacity:1;transform:none;transition-delay:.25s;}
.stagger.visible>*:nth-child(4){opacity:1;transform:none;transition-delay:.35s;}
.stagger.visible>*:nth-child(5){opacity:1;transform:none;transition-delay:.45s;}
.stagger.visible>*:nth-child(6){opacity:1;transform:none;transition-delay:.55s;}
.lightbox{position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.94);display:flex;align-items:center;justify-content:center;opacity:0;visibility:hidden;transition:opacity .25s,visibility .25s;}
.lightbox.open{opacity:1;visibility:visible;}
.lightbox-image{max-width:calc(100vw - 180px);max-height:82vh;object-fit:contain;box-shadow:0 20px 80px rgba(0,0,0,.65);}
.lightbox-close,.lightbox-prev,.lightbox-next{position:absolute;border:1px solid rgba(201,168,76,.45);background:rgba(8,8,8,.85);color:var(--gold-light);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .2s,color .2s,border-color .2s;}
.lightbox-close:hover,.lightbox-prev:hover,.lightbox-next:hover{background:var(--gold);color:var(--black);border-color:var(--gold);}
.lightbox-close{top:24px;right:24px;width:46px;height:46px;font-size:1.5rem;border-radius:50%;}
.lightbox-prev,.lightbox-next{top:50%;width:54px;height:54px;border-radius:50%;font-size:1.8rem;transform:translateY(-50%);}
.lightbox-prev{left:28px;}.lightbox-next{right:28px;}
.lightbox-count{position:absolute;left:50%;bottom:24px;transform:translateX(-50%);font-size:.72rem;letter-spacing:.18em;text-transform:uppercase;color:rgba(245,240,232,.72);}
@media(max-width:900px){
  nav,nav.scrolled{padding:.9rem 1.25rem;}
  .nav-links{display:none;}
  .nav-cta{padding:.55rem 1rem;font-size:.7rem;}
  #hero{min-height:100svh;height:auto;flex-direction:column;align-items:stretch;justify-content:center;padding:7rem 1.5rem 5rem;}
  .hero-content{max-width:100%;}
  .hero-eyebrow{font-size:.62rem;letter-spacing:.18em;margin-bottom:1.2rem;}
  h1{font-size:clamp(4rem,12vw,6.5rem);}
  .hero-sub{font-size:1rem;margin-top:1.4rem;}
  .hero-stats{position:relative;right:auto;top:auto;transform:none;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.5rem;margin-top:2rem;opacity:1;}
  .stat{text-align:center;}
  .stat-num{font-size:2.5rem;}
  .stat-label{font-size:.58rem;letter-spacing:.1em;}
  .stat-divider{display:none;}
  .scroll-hint{bottom:1rem;font-size:.55rem;}
  .tab-nav{top:58px;}
  .tab-btn{flex:0 0 auto;min-width:100px;padding:1rem .9rem;font-size:.68rem;letter-spacing:.12em;cursor:pointer;}
  .t-section{padding:4.5rem 1.5rem;}
  .services-header{margin-bottom:3rem;}
  .services-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem;}
  .service-card-body{padding:1.3rem 1.25rem 1.6rem;}
  .service-photo{height:190px;}
  .why-grid,.appliances-layout,.contact-grid{grid-template-columns:1fr;gap:2.5rem;}
  .why-visual{display:none;}
  .appliances-layout{margin-top:2.5rem;}
  .appliances-col h3{margin-bottom:1.25rem;}
  .brands-section{margin-top:3rem;}
  .brands-grid{grid-template-columns:repeat(2,minmax(0,1fr));}
  .gal-grid{grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:190px;gap:5px;}
  .gal-wide{grid-column:span 1;}
  .gal-tall{grid-row:span 1;}
  .reviews-grid{grid-template-columns:repeat(2,minmax(0,1fr));}
  .about-grid{grid-template-columns:1fr!important;gap:2rem!important;}
  .values-grid{grid-template-columns:1fr!important;}
  footer{padding:2rem 1.5rem;gap:1.5rem;}
}
@media(max-width:600px){
  html,body{width:100%;overflow-x:hidden;}
  body{cursor:auto;}
  #cursor,#cursor-ring{display:none;}
  nav,nav.scrolled{padding:.8rem 1rem;}
  .nav-logo{font-size:1.35rem;}
  .nav-cta{padding:.5rem .85rem;font-size:.65rem;letter-spacing:.07em;}
  #hero{min-height:100svh;padding:6rem 1.15rem 4.5rem;}
  .hero-eyebrow{font-size:.55rem;letter-spacing:.13em;gap:.5rem;}
  .hero-eyebrow::before{width:18px;}
  h1{font-size:clamp(3.5rem,15vw,5.2rem);}
  .hero-sub{max-width:34rem;font-size:.94rem;line-height:1.65;margin-top:1.2rem;}
  .hero-actions{margin-top:1.8rem;gap:1rem;flex-wrap:wrap;}
  .btn-primary{padding:.8rem 1.2rem;font-size:.72rem;letter-spacing:.07em;}
  .btn-ghost{font-size:.7rem;}
  .hero-stats{margin-top:1.5rem;gap:.25rem;}
  .stat-num{font-size:2rem;}
  .stat-label{font-size:.5rem;letter-spacing:.07em;}
  .marquee-wrap{padding:.8rem 0;}
  .marquee-track{gap:1.5rem;}
  .marquee-item{font-size:.9rem;gap:1.5rem;}
  .tab-nav{top:54px;}
  .tab-btn{min-width:88px;padding:.9rem .7rem;font-size:.6rem;letter-spacing:.08em;}
  .t-section{padding:3.5rem 1.15rem;}
  h2{font-size:clamp(2.4rem,11vw,3.4rem);}
  .section-label{font-size:.58rem;letter-spacing:.2em;}
  .services-header{margin-bottom:2rem;}
  .services-header p,.why-content>p,.brands-intro{font-size:.9rem;}
  .services-grid{grid-template-columns:1fr;gap:1rem;}
  .service-photo{height:210px;}
  .service-card-body{padding:1.25rem 1.3rem 1.5rem;}
  .service-card h3{font-size:1.3rem;}
  .service-card p{font-size:.84rem;}
  .why-list{gap:.8rem;}
  .why-item{padding:1rem;gap:.8rem;}
  .why-item-text p{font-size:.8rem;line-height:1.5;}
  .appliances-layout{gap:2.25rem;margin-top:2rem;}
  .appliances-col h3{font-size:1.55rem;padding-bottom:.8rem;margin-bottom:1rem;}
  .appliance-list{gap:.5rem;}
  .appliance-row{padding:.85rem .75rem;gap:.55rem;align-items:flex-start;}
  .appliance-row-num{min-width:22px;font-size:1rem;}
  .appliance-row-name{font-size:.7rem;letter-spacing:.04em;line-height:1.4;}
  .appliance-row-desc{font-size:.65rem;max-width:46%;line-height:1.4;}
  .brands-section{margin-top:2.5rem;}
  .brands-intro{margin-bottom:1.75rem;}
  .brands-grid{grid-template-columns:repeat(2,minmax(0,1fr));}
  .brand-card{padding:1.2rem .9rem;}
  .brand-card-name{font-size:1.2rem;}
  .brand-card-desc{font-size:.72rem;}
  .brands-footer{padding:1rem;gap:.8rem;align-items:flex-start;}
  .brands-footer p{font-size:.78rem;}
  .gallery-header{margin-bottom:2rem;}
  .gallery-header p{font-size:.9rem;}
  .gal-grid{grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:145px;gap:4px;}
  .gal-item{min-width:0;}
  .gal-img{filter:none;}
  .reviews-grid{grid-template-columns:1fr;margin-top:2rem;}
  .review-card{padding:1.6rem;}
  .review-text{font-size:1rem;}
  .about-grid{gap:1.5rem!important;}
  .values-grid>div{padding:2rem 1.5rem!important;}
  .contact-grid{gap:2rem;}
  .contact-item{padding:1rem;gap:.8rem;}
  .contact-item-value{font-size:.84rem;}
  .call-cta{padding:1.3rem 1rem;gap:.8rem;margin-top:1.5rem;}
  .call-icon svg{width:30px;height:30px;}
  .call-cta-label{font-size:.58rem;letter-spacing:.12em;}
  .call-cta-num{font-size:clamp(1.55rem,7vw,2rem);}
  footer{padding:2rem 1.15rem;flex-direction:column;text-align:center;gap:1rem;}
  .footer-links{gap:1.25rem;flex-wrap:wrap;justify-content:center;}
  .footer-copy{font-size:.68rem;line-height:1.5;}
  .lightbox-image{max-width:calc(100vw - 24px);max-height:72svh;}
  .lightbox-close{top:12px;right:12px;width:42px;height:42px;}
  .lightbox-prev,.lightbox-next{bottom:14px;width:44px;height:44px;}
}
</style>
</head>
<body>
<div id="cursor"></div>
<div id="cursor-ring"></div>

<nav id="navbar">
  <a href="#" class="nav-logo">Jaafar<span>.</span></a>
  <ul class="nav-links">
    <li><a href="#" onclick="switchTab('services',event)">Services</a></li>
    <li><a href="#" onclick="switchTab('work',event)">Our Work</a></li>
    <li><a href="#" onclick="switchTab('about',event)">About</a></li>
    <li><a href="#" onclick="switchTab('contact',event)">Contact</a></li>
  </ul>
  <a href="tel:${contactData.phone_raw}" class="nav-cta">Call Now</a>
</nav>

<section id="hero">
  <div class="hero-bg"></div>
  <div class="hero-grid"></div>
  <div class="hero-content">
    <div class="hero-eyebrow">San Antonio, Texas · Serving All Brands</div>
    <h1>Expert<br><span class="g">Appliance</span><span class="o">Repair</span></h1>
    <p class="hero-sub">fast, honest, and at a fair price. Satisfaction guaranteed on every job.</p>
    <div class="hero-actions">
      <a href="tel:${contactData.phone_raw}" class="btn-primary">Call ${contactData.phone}</a>
      <a href="#" onclick="switchTab('services',event)" class="btn-ghost">See Services</a>
    </div>
  </div>
  <div class="hero-stats">
    <div class="stat"><div class="stat-num">5.0</div><div style="color:var(--gold);letter-spacing:.15em;">★★★★★</div><div class="stat-label">Google Rating</div></div>
    <div class="stat-divider"></div>
    <div class="stat"><div class="stat-num">14+</div><div class="stat-label">Reviews</div></div>
    <div class="stat-divider"></div>
    <div class="stat"><div class="stat-num">${contactData.experience}</div><div class="stat-label">Yrs Experience</div></div>
  </div>
  <div class="scroll-hint"><span>Explore</span><div class="scroll-line"></div></div>
</section>

<div class="marquee-wrap"><div class="marquee-track">
  <span class="marquee-item">Washer Repair</span><span class="marquee-item">Dryer Repair</span><span class="marquee-item">Refrigerator Repair</span><span class="marquee-item">Dishwasher Repair</span><span class="marquee-item">Professional Installation</span><span class="marquee-item">All Brands</span><span class="marquee-item">San Antonio TX</span><span class="marquee-item">5.0 Stars</span>
  <span class="marquee-item">Washer Repair</span><span class="marquee-item">Dryer Repair</span><span class="marquee-item">Refrigerator Repair</span><span class="marquee-item">Dishwasher Repair</span><span class="marquee-item">Professional Installation</span><span class="marquee-item">All Brands</span><span class="marquee-item">San Antonio TX</span><span class="marquee-item">5.0 Stars</span>
</div></div>

<div id="main-tabs">
  <div class="tab-nav">
    <button class="tab-btn active" onclick="switchTab('services',event)" data-tab="services">Services</button>
    <button class="tab-btn" onclick="switchTab('appliances',event)" data-tab="appliances">Appliances</button>
    <button class="tab-btn" onclick="switchTab('work',event)" data-tab="work">Our Work</button>
    <button class="tab-btn" onclick="switchTab('about',event)" data-tab="about">About</button>
    <button class="tab-btn" onclick="switchTab('reviews',event)" data-tab="reviews">Reviews</button>
    <button class="tab-btn" onclick="switchTab('contact',event)" data-tab="contact">Contact</button>
  </div>

  <div class="tab-panel active" id="tab-services">
    <div class="t-section dark">
      <div class="services-header reveal">
        <div class="section-label">What Ali Does</div>
        <h2>Expert Solutions<br>For Every Appliance</h2>
        <p>Ali comes directly to your home to give you a quote and if you accept, he will do it same day if parts avaliable or need to come back a different day.— no hauling, no waiting. He diagnoses and fixes the problem on the spot, with a clear price before any work starts.</p>
      </div>
      <div class="services-grid stagger">${servicesHTML()}</div>
    </div>
    <div class="t-section">
      <div class="why-grid">
        <div class="why-visual reveal-left">
          <div class="why-box why-box-1"></div>
          <div class="why-box why-box-2"></div>
          <div class="why-center"><div class="why-center-num">5.0</div><div class="why-stars">★★★★★</div><div class="why-center-label">Google Reviews</div></div>
        </div>
        <div class="why-content reveal-right">
          <div class="section-label">Why Choose Ali</div>
          <h2>The Right Fix.<br>The First Time.</h2>
          <p>Ali has built a reputation in San Antonio for honest, fast, and effective appliance repair. He doesn't cut corners — the job is done right so you're not calling back for the same issue.</p>
          <div class="why-list stagger">
            <div class="why-item"><div class="why-item-icon">01</div><div class="why-item-text"><h4>Fast, Efficient Service</h4><p>Ali respects your time. Most repairs are completed in a single visit.</p></div></div>
            <div class="why-item"><div class="why-item-icon">02</div><div class="why-item-text"><h4>Satisfaction Guaranteed</h4><p>Ali doesn't leave until the job is done right and you're happy.</p></div></div>
            <div class="why-item"><div class="why-item-icon">03</div><div class="why-item-text"><h4>All Brands &amp; Models</h4><p>From Samsung to Whirlpool — Ali services every major appliance brand.</p></div></div>
            <div class="why-item"><div class="why-item-icon">04</div><div class="why-item-text"><h4>Transparent Pricing</h4><p>No surprise fees. You'll know the cost before any work begins.</p></div></div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="tab-panel" id="tab-appliances">
    <div class="t-section dark">
      <div class="reveal">
        <div class="section-label">What Ali Fixes</div>
        <h2>Appliances &amp; Brands</h2>
      </div>

      <div class="appliances-layout">
        <div class="appliances-col reveal-left">
          <h3>Appliances Ali Services</h3>
          <div class="appliance-list stagger">
            <div class="appliance-row"><span class="appliance-row-num">01</span><span class="appliance-row-name">Washer</span><span class="appliance-row-desc">Top-load &amp; front-load, all cycles</span></div>
            <div class="appliance-row"><span class="appliance-row-num">02</span><span class="appliance-row-name">Dryer</span><span class="appliance-row-desc">Gas &amp; electric, all venting types</span></div>
            <div class="appliance-row"><span class="appliance-row-num">03</span><span class="appliance-row-name">Refrigerator</span><span class="appliance-row-desc">French door, side-by-side, top &amp; bottom freezer</span></div>
            <div class="appliance-row"><span class="appliance-row-num">04</span><span class="appliance-row-name">Dishwasher</span><span class="appliance-row-desc">Built-in &amp; portable units</span></div>
            <div class="appliance-row"><span class="appliance-row-num">05</span><span class="appliance-row-name">Oven &amp; Range</span><span class="appliance-row-desc">Gas, electric &amp; dual-fuel</span></div>
            <div class="appliance-row"><span class="appliance-row-num">06</span><span class="appliance-row-name">Freezer</span><span class="appliance-row-desc">Chest &amp; upright freezers</span></div>
            <div class="appliance-row"><span class="appliance-row-num">07</span><span class="appliance-row-name">Microwave</span><span class="appliance-row-desc">Over-range &amp; countertop</span></div>
            <div class="appliance-row"><span class="appliance-row-num">08</span><span class="appliance-row-name">Ice Maker</span><span class="appliance-row-desc">Built-in &amp; standalone units</span></div>
          </div>
        </div>

        <div class="appliances-col reveal-right">
          <h3>Types of Service</h3>
          <div class="appliance-list stagger">
            <div class="appliance-row" style="border-color:rgba(201,168,76,.65);background:rgba(201,168,76,.09);"><span class="appliance-row-num">!</span><span class="appliance-row-name">Samsung TV Notice</span><span class="appliance-row-desc">Ali does not repair Samsung TVs</span></div>
            <div class="appliance-row"><span class="appliance-row-num">—</span><span class="appliance-row-name">Diagnostic &amp; Repair</span><span class="appliance-row-desc">Find the problem, fix it same visit</span></div>
            <div class="appliance-row"><span class="appliance-row-num">—</span><span class="appliance-row-name">Parts Replacement</span><span class="appliance-row-desc">Motors, pumps, heating elements &amp; more</span></div>
            <div class="appliance-row"><span class="appliance-row-num">—</span><span class="appliance-row-name">New Appliance Installation</span><span class="appliance-row-desc">Hookups, leveling, test runs</span></div>
            <div class="appliance-row"><span class="appliance-row-num">—</span><span class="appliance-row-name">Preventive Maintenance</span><span class="appliance-row-desc">Cleaning, inspections, tune-ups</span></div>
            <div class="appliance-row"><span class="appliance-row-num">—</span><span class="appliance-row-name">Emergency Repair</span><span class="appliance-row-desc">Same-day response when available</span></div>
            <div class="appliance-row"><span class="appliance-row-num">—</span><span class="appliance-row-name">In-Home Only</span><span class="appliance-row-desc">Ali comes to you — no hauling required</span></div>
          </div>
        </div>
      </div>

      <div class="brands-section reveal">
        <div class="section-label">Brands Ali Works With</div>
        <h2>Every Major Manufacturer</h2>
        <p class="brands-intro">Ali has hands-on experience with all the leading appliance manufacturers — from budget-friendly everyday brands to premium European and Korean manufacturers. If it's in your home, Ali can fix it.</p>
        <div class="brands-grid stagger">
          <div class="brand-card">
            <div class="brand-card-name">Samsung</div>
            <div class="brand-card-origin">South Korea</div>
            <div class="brand-card-desc">Washers, dryers, refrigerators, dishwashers &amp; ranges</div>
          </div>
          <div class="brand-card">
            <div class="brand-card-name">LG</div>
            <div class="brand-card-origin">South Korea</div>
            <div class="brand-card-desc">Full appliance lineup including ThinQ smart appliances</div>
          </div>
          <div class="brand-card">
            <div class="brand-card-name">Whirlpool</div>
            <div class="brand-card-origin">USA</div>
            <div class="brand-card-desc">America's most popular appliance brand — all models</div>
          </div>
          <div class="brand-card">
            <div class="brand-card-name">GE</div>
            <div class="brand-card-origin">USA</div>
            <div class="brand-card-desc">General Electric appliances including GE Profile series</div>
          </div>
          <div class="brand-card">
            <div class="brand-card-name">Maytag</div>
            <div class="brand-card-origin">USA</div>
            <div class="brand-card-desc">Heavy-duty washers, dryers &amp; dishwashers</div>
          </div>
          <div class="brand-card">
            <div class="brand-card-name">Bosch</div>
            <div class="brand-card-origin">Germany</div>
            <div class="brand-card-desc">Premium European dishwashers, washers &amp; refrigerators</div>
          </div>
          <div class="brand-card">
            <div class="brand-card-name">KitchenAid</div>
            <div class="brand-card-origin">USA</div>
            <div class="brand-card-desc">Refrigerators, dishwashers &amp; cooking appliances</div>
          </div>
          <div class="brand-card">
            <div class="brand-card-name">Frigidaire</div>
            <div class="brand-card-origin">USA</div>
            <div class="brand-card-desc">Refrigerators, freezers, washers &amp; ranges</div>
          </div>
          <div class="brand-card">
            <div class="brand-card-name">Electrolux</div>
            <div class="brand-card-origin">Sweden</div>
            <div class="brand-card-desc">Premium washers, dryers &amp; kitchen appliances</div>
          </div>
          <div class="brand-card">
            <div class="brand-card-name">Kenmore</div>
            <div class="brand-card-origin">USA</div>
            <div class="brand-card-desc">Full range of home appliances — all generations</div>
          </div>
          <div class="brand-card">
            <div class="brand-card-name">Speed Queen</div>
            <div class="brand-card-origin">USA</div>
            <div class="brand-card-desc">Commercial-grade washers &amp; dryers for home use</div>
          </div>
          <div class="brand-card">
            <div class="brand-card-name">Amana</div>
            <div class="brand-card-origin">USA</div>
            <div class="brand-card-desc">Reliable everyday refrigerators, washers &amp; ranges</div>
          </div>
        </div>
        <div class="brands-footer">
          <div class="brands-footer-icon">+</div>
          <p>Don't see your brand listed? Ali services all appliance manufacturers. If it's in your home, give him a call — chances are he's worked on it before.</p>
        </div>
      </div>
    </div>
  </div>

  <div class="tab-panel" id="tab-work">
    <div class="t-section dark">
      <div class="gallery-header reveal">
        <div class="section-label">Real Jobs</div>
        <h2>Work Done Right</h2>
        <p>A look at repairs and installations Ali has completed for customers in the San Antonio area. Hover over any photo to see what was done.</p>
      </div>
      <div class="gal-grid">${galleryHTML()}</div>
    </div>
  </div>

  <div class="tab-panel" id="tab-about">
    <div class="t-section dark">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:5rem;align-items:center;" class="about-grid">
        <div class="reveal-left">
          <div class="section-label">About Ali</div>
          <h2>Built On Trust.<br>Backed By Results.</h2>
          <p style="color:var(--muted);line-height:1.8;margin-top:1.5rem;margin-bottom:1.5rem;">Ali started Jaafar Appliances with a simple belief: every customer deserves honest, expert service delivered with respect. Based in San Antonio, Texas, he comes directly to your home to fix what's broken — efficiently, professionally, and at a fair price.</p>
          <p style="color:var(--muted);line-height:1.8;margin-bottom:1.5rem;">With over ${contactData.experience} years of hands-on experience and a background leading repair work at a retail appliances company, Ali brings real expertise to every job. He services all major brands and handles everything from a dryer that won't heat to a full appliance installation.</p>
          <p style="color:var(--muted);line-height:1.8;margin-bottom:2rem;">When you call, you get Ali — not a dispatcher, not a stranger. Someone who actually cares about getting it right.</p>
          <a href="tel:${contactData.phone_raw}" class="btn-primary" style="display:inline-flex;">Call Ali · ${contactData.phone}</a>
        </div>
        <div class="reveal-right" style="position:relative;">
          <div style="background:var(--black);border:1px solid var(--gold);padding:2.5rem;animation:glow-pulse 3s ease-in-out infinite;">
            <div style="font-family:'Bebas Neue',sans-serif;font-size:3.5rem;color:var(--gold);line-height:1;">${contactData.experience}</div>
            <div style="font-size:.7rem;letter-spacing:.2em;text-transform:uppercase;color:var(--muted);margin-top:.5rem;">Years Experience</div>
          </div>
        </div>
      </div>
    </div>
    <div class="t-section">
      <div style="text-align:center;max-width:700px;margin:0 auto;" class="reveal"><div class="section-label" style="justify-content:center;">What Drives Ali</div><h2>His Values</h2></div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:1.5px;margin-top:3rem;border:1.5px solid var(--border);" class="values-grid stagger">
        <div style="background:var(--card);padding:3rem 2.5rem;"><div style="font-family:'Bebas Neue',sans-serif;font-size:3.5rem;color:rgba(201,168,76,0.15);line-height:1;margin-bottom:1rem;">01</div><h3 style="font-family:'Cormorant Garamond',serif;font-size:1.5rem;font-weight:600;margin-bottom:1rem;">Honesty</h3><p style="color:var(--muted);font-size:.9rem;line-height:1.7;">Ali tells you exactly what's wrong and what it will cost — before he starts. No hidden fees, no upselling.</p></div>
        <div style="background:var(--card);padding:3rem 2.5rem;"><div style="font-family:'Bebas Neue',sans-serif;font-size:3.5rem;color:rgba(201,168,76,0.15);line-height:1;margin-bottom:1rem;">02</div><h3 style="font-family:'Cormorant Garamond',serif;font-size:1.5rem;font-weight:600;margin-bottom:1rem;">Quality</h3><p style="color:var(--muted);font-size:.9rem;line-height:1.7;">Ali doesn't patch problems temporarily. Every repair is done to last, using the right parts and the right technique.</p></div>
        <div style="background:var(--card);padding:3rem 2.5rem;"><div style="font-family:'Bebas Neue',sans-serif;font-size:3.5rem;color:rgba(201,168,76,0.15);line-height:1;margin-bottom:1rem;">03</div><h3 style="font-family:'Cormorant Garamond',serif;font-size:1.5rem;font-weight:600;margin-bottom:1rem;">Respect</h3><p style="color:var(--muted);font-size:.9rem;line-height:1.7;">Ali treats your home and your time with care. He shows up on schedule, works cleanly, and leaves your space how he found it.</p></div>
      </div>
    </div>
  </div>

  <div class="tab-panel" id="tab-reviews">
    <div class="t-section dark">
      <div class="reveal"><div class="section-label">What Customers Say</div><h2>5.0 Stars on Google</h2></div>
      <div class="reviews-grid stagger">${reviewsHTML()}</div>
      <div style="margin-top:4rem;text-align:center;" class="reveal">
        <p style="color:var(--muted);font-size:.9rem;margin-bottom:1.5rem;">See all reviews on Google</p>
        <a href="https://www.google.com/search?q=jaafar+appliances+repair+reviews" target="_blank" class="btn-primary" style="display:inline-flex;">View All Google Reviews</a>
      </div>
    </div>
  </div>

  <div class="tab-panel" id="tab-contact">
    <div class="t-section dark">
      <div class="contact-grid">
        <div class="reveal-left">
          <div class="section-label">Get In Touch</div>
          <h2>Ready To Fix It?</h2>
          <p style="color:var(--muted);line-height:1.8;margin-top:1.2rem;margin-bottom:2.5rem;">Give Ali a call and he'll come to you. Fast response, honest pricing, and satisfaction guaranteed on every job.</p>
          <a href="tel:${contactData.phone_raw}" class="call-cta">
            <div class="call-icon"><svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 11.5 19.79 19.79 0 0 1 1.61 2.87 2 2 0 0 1 3.6 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6 6l.91-.91a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg></div>
            <div><div class="call-cta-label">Call Ali directly</div><div class="call-cta-num">${contactData.phone}</div></div>
          </a>
          <div style="margin-top:2rem;">
            <div class="contact-item">
              <div class="contact-item-icon"><svg viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg></div>
              <div><div class="contact-item-label">Service Area</div><div class="contact-item-value">${contactData.service_area}</div></div>
            </div>
            <div class="contact-item">
              <div class="contact-item-icon"><svg viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></div>
              <div><div class="contact-item-label">Rating</div><div class="contact-item-value">5.0 Stars · 14+ Google Reviews</div></div>
            </div>
          </div>
        </div>
        <div class="reveal-right">
          <h3 style="font-family:'Cormorant Garamond',serif;font-size:1.6rem;font-weight:600;margin-bottom:.8rem;">What to Expect When You Call</h3>
          <p style="color:var(--muted);line-height:1.8;font-size:.95rem;">Ali will ask a few quick questions about your appliance and what's happening. He'll then head out to you — usually the same day.</p>
          <p style="color:var(--muted);line-height:1.8;font-size:.95rem;margin-top:1.2rem;">He'll diagnose the problem, give you a clear price, and get to work once you approve. No surprises, no pressure.</p>
          <div style="margin-top:2.5rem;border:1px solid var(--border);padding:2rem;background:var(--card);">
            <div class="section-label">Response Time</div>
            <div style="font-family:'Bebas Neue',sans-serif;font-size:3rem;color:var(--gold);line-height:1;">Same Day</div>
            <p style="color:var(--muted);font-size:.85rem;margin-top:.5rem;line-height:1.6;">In most cases Ali can come out the same day you call.</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

<div id="lightbox" class="lightbox" role="dialog" aria-modal="true" aria-label="Gallery image viewer">
  <button class="lightbox-close" type="button" aria-label="Close gallery">&times;</button>
  <button class="lightbox-prev" type="button" aria-label="Previous image">&#8249;</button>
  <img class="lightbox-image" src="" alt="Full-size gallery image"/>
  <button class="lightbox-next" type="button" aria-label="Next image">&#8250;</button>
  <div class="lightbox-count"></div>
</div>

<footer>
  <div class="footer-logo">Jaafar<span>.</span> Appliances</div>
  <div class="footer-copy">© 2025–2026 Jaafar Appliances · San Antonio, TX</div>
  <ul class="footer-links">
    <li><a href="#" onclick="switchTab('services',event)">Services</a></li>
    <li><a href="#" onclick="switchTab('work',event)">Our Work</a></li>
    <li><a href="#" onclick="switchTab('contact',event)">Contact</a></li>
  </ul>
</footer>

<!-- Netlify Identity: catches password-reset & invite links on the main site -->
<script src="https://identity.netlify.com/v1/netlify-identity-widget.js"></script>
<script>
  // If someone lands on the homepage with a Netlify Identity token in the URL
  // (e.g. after clicking a password-reset or invite email link), send them
  // straight to the admin panel where the token can be consumed properly.
  if (window.location.hash && window.location.hash.includes('invite_token')) {
    window.location.href = '/admin/#' + window.location.hash.substring(1);
  }
  if (window.location.hash && window.location.hash.includes('recovery_token')) {
    window.location.href = '/admin/#' + window.location.hash.substring(1);
  }
  if (window.location.hash && window.location.hash.includes('confirmation_token')) {
    window.location.href = '/admin/#' + window.location.hash.substring(1);
  }
</script>
<script>
const cursor=document.getElementById('cursor'),ring=document.getElementById('cursor-ring');
let mx=0,my=0,rx=0,ry=0;
document.addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY;});
(function a(){cursor.style.left=mx+'px';cursor.style.top=my+'px';rx+=(mx-rx)*.12;ry+=(my-ry)*.12;ring.style.left=rx+'px';ring.style.top=ry+'px';requestAnimationFrame(a);})();
document.querySelectorAll('a,button,.service-card,.appliance-row,.brand-card,.gal-item,.why-item,.review-card,.contact-item').forEach(el=>{
  el.addEventListener('mouseenter',()=>{cursor.style.width='16px';cursor.style.height='16px';ring.style.width='52px';ring.style.height='52px';});
  el.addEventListener('mouseleave',()=>{cursor.style.width='10px';cursor.style.height='10px';ring.style.width='36px';ring.style.height='36px';});
});
window.addEventListener('scroll',()=>{document.getElementById('navbar').classList.toggle('scrolled',window.scrollY>60);});
const observer=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target);}});},{threshold:0.1});
function switchTab(name,e){
  if(e)e.preventDefault();
  document.querySelectorAll('.tab-btn').forEach(b=>b.classList.toggle('active',b.dataset.tab===name));
  document.querySelectorAll('.tab-panel').forEach(p=>p.classList.toggle('active',p.id==='tab-'+name));
  const tabNav=document.querySelector('.tab-nav');
  const navOffset=document.getElementById('navbar').offsetHeight;
  window.scrollTo({top:Math.max(0,tabNav.getBoundingClientRect().top+window.scrollY-navOffset),behavior:'smooth'});
  setTimeout(()=>{document.querySelectorAll('#tab-'+name+' .reveal,#tab-'+name+' .reveal-left,#tab-'+name+' .reveal-right,#tab-'+name+' .stagger').forEach(el=>{el.classList.remove('visible');observer.observe(el);});},50);
}
window.switchTab=switchTab;
document.querySelectorAll('.reveal,.reveal-left,.reveal-right,.stagger').forEach(el=>observer.observe(el));
</script>
<script>
const lightbox=document.getElementById('lightbox');
const lightboxImage=lightbox.querySelector('.lightbox-image');
const lightboxCount=lightbox.querySelector('.lightbox-count');
let galleryIndex=0;
const galleryImages=[...document.querySelectorAll('.gal-img')].map(img=>({src:img.src,alt:img.alt}));
function showGalleryImage(index){
  if(!galleryImages.length)return;
  galleryIndex=(index+galleryImages.length)%galleryImages.length;
  lightboxImage.src=galleryImages[galleryIndex].src;
  lightboxImage.alt=galleryImages[galleryIndex].alt;
  lightboxCount.textContent=(galleryIndex+1)+' / '+galleryImages.length;
}
function openLightbox(index){showGalleryImage(index);lightbox.classList.add('open');document.body.style.overflow='hidden';document.body.style.cursor='default';cursor.style.display='none';ring.style.display='none';}
function closeLightbox(){lightbox.classList.remove('open');document.body.style.overflow='';document.body.style.cursor='none';cursor.style.display='block';ring.style.display='block';}
document.querySelectorAll('[data-gallery-index]').forEach(item=>{
  item.addEventListener('click',()=>openLightbox(Number(item.dataset.galleryIndex)));
  item.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openLightbox(Number(item.dataset.galleryIndex));}});
});
lightbox.querySelector('.lightbox-close').addEventListener('click',closeLightbox);
lightbox.querySelector('.lightbox-prev').addEventListener('click',()=>showGalleryImage(galleryIndex-1));
lightbox.querySelector('.lightbox-next').addEventListener('click',()=>showGalleryImage(galleryIndex+1));
lightbox.addEventListener('click',e=>{if(e.target===lightbox)closeLightbox();});
document.addEventListener('keydown',e=>{if(!lightbox.classList.contains('open'))return;if(e.key==='Escape')closeLightbox();if(e.key==='ArrowLeft')showGalleryImage(galleryIndex-1);if(e.key==='ArrowRight')showGalleryImage(galleryIndex+1);});
let touchStartX=0;
lightbox.addEventListener('touchstart',e=>{touchStartX=e.changedTouches[0].clientX;},{passive:true});
lightbox.addEventListener('touchend',e=>{const distance=e.changedTouches[0].clientX-touchStartX;if(Math.abs(distance)>50){showGalleryImage(galleryIndex+(distance<0?1:-1));}},{passive:true});
</script>
</body>
</html>`;

// ── Write output ──────────────────────────────────────────────────────────
if (!fs.existsSync('public')) fs.mkdirSync('public', { recursive: true });
fs.writeFileSync('public/index.html', html);
console.log('✅ Site built successfully → public/index.html');

// ── Copy admin panel into public so Netlify serves it at /admin ───────────
function copyDirSync(src, dest) {
  if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
  fs.readdirSync(src).forEach(file => {
    const srcPath  = path.join(src,  file);
    const destPath = path.join(dest, file);
    if (fs.statSync(srcPath).isDirectory()) {
      copyDirSync(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  });
}

copyDirSync('admin', 'public/admin');
console.log('✅ Admin panel copied → public/admin/');