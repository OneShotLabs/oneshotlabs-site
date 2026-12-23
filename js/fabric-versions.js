/* The Fabric, version by version. This list is the single source for the dial,
   the comparison in “Publish” and the archive captions.

   To add a version: film the outgoing one (scripts/film-fabric-version.mjs), give
   it `film: true`, then append the new one at the end with `live: true`.
   Never remove or renumber an entry. `model` is filled in only where the work
   itself records it. See FABRIC-MODEL-UPDATE.md. */
window.OSL_FABRIC_VERSIONS=[
 {id:'01',date:'2026-08-19',title:'The scrolling prompt',model:'Claude Sonnet',ground:'#0c1834',
  note:'Instructions made visible. A commercial real estate analysis became the first way to show the work.',
  prompt:`$ oneshot deploy \\
  --inputs sizing-model.xlsx,rent-roll.csv,t12.csv,debt-sched.csv \\
  --guide multifamily-sizing-guide.yml --review-tier senior-credit \\
  --constraints dscr>=1.25,ltv<=0.75,debt-yield>=0.08 \\
  --underwrite noi,cap-rate,exit-value,irr,equity-multiple \\
  --stress rates:+150bps,vacancy:+300bps,exit-cap:+50bps \\
  --risk-flags concentration,rollover,capex-deferred \\
  --format ic-memo --tone executive --output pdf,pptx`},
 {id:'02',date:'2026-09-01',title:'The architectural model',film:true,tone:'light',ground:'#fffef9',phone:'74%',
  note:'The process acquired layers. Inputs, tools and judgment became parts of one visible structure.'},
 {id:'03',date:'2026-09-06',title:'The neural network',film:true,tone:'light',ground:'#fcfcf8',phone:'46%',
  note:'Models and applications connected to one another, with human judgment at the center.'},
 {id:'04',date:'2026-09-14',title:'The first fabric',model:'ChatGPT Astra 6',film:true,ground:'#1b2f55',phone:'78%',
  note:'Connections became a continuous surface. The system began to feel like a material.'},
 {id:'05',date:'2026-09-16',title:'The material study',film:true,ground:'#0d1f42',phone:'62%',
  note:'Light, transparency and gravity gave the surface depth and a more immersive presence.'},
 {id:'06',date:'2026-10-02',title:'The living fabric',film:true,ground:'#1c2f51',phone:'40%',
  note:'The drape became a real object in three dimensions. It moved, and it could be turned by hand.'},
 {id:'07',date:'2026-10-27',title:'The Fabric, illuminated',model:'Opus 5.5',film:true,ground:'#1a2c4e',phone:'40%',
  note:'Suspended silk, light guided by the visitor, and a view that turns with a drag.'},
 {id:'08',date:'2026-11-09',title:'The Fabric, rewoven',model:'Fable 5.2',film:true,ground:'#1a2c4e',phone:'40%',
  note:'Rebuilt thread by thread: a weave that resolves up close, light carried in the yarn, and stars that settle into silk.'},
 {id:'09',date:'2026-12-13',title:'A thread of light',model:'Astra 6.3',film:true,ground:'#081226',phone:'40%',
  note:'A single gold thread catches the light in a fold of silk and carries the eye through the page.'},
 {id:'10',date:'2026-12-22',title:'Between the threads',model:'Claude Opus 5.6',live:true,ground:'#0c1834',phone:'40%',
  note:'The camera can now travel from the whole drape to the fibers inside a single yarn, and visitors choose how close to go.'}
];
